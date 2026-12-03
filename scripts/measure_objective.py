#!/usr/bin/env python3
"""Reproducible objective speaker-separation (SpeechBrain ECAPA-TDNN), F0 pitch, and latency evaluator.

Requirements:
    pip install torch torchaudio speechbrain numpy
    ffmpeg on PATH

Usage:
    python3 scripts/measure_objective.py --orig <orig.wav> --dub <timeline.wav> --meta <meta.json> --turns <turns.json>
"""
import argparse, json, math, statistics, subprocess
import numpy as np
import torch
from speechbrain.inference.speaker import EncoderClassifier

SR = 16000


def load_pcm16k(path):
    raw = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]
    )
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def cos_sim(a, b):
    na, nb = float(np.linalg.norm(a)), float(np.linalg.norm(b))
    return float(np.dot(a, b) / (na * nb)) if na > 0 and nb > 0 else 0.0


def f0_median_hz(samples):
    ds = samples[::4]
    sr = SR // 4
    win, hop = int(sr * 0.04), int(sr * 0.02)
    lo, hi = sr // 380, sr // 60
    vals = []
    for i in range(0, len(ds) - win, hop):
        fr = ds[i : i + win]
        fr = fr - fr.mean()
        e0 = float(np.dot(fr, fr))
        if e0 / win < (300 / 32768.0) ** 2:
            continue
        ac = np.correlate(fr, fr, mode="full")[win - 1 :] / e0
        k = lo + int(np.argmax(ac[lo:hi]))
        if ac[k] >= 0.45:
            vals.append(sr / k)
    return round(float(statistics.median(vals)), 1) if len(vals) >= 3 else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--orig", required=True)
    ap.add_argument("--dub", required=True)
    ap.add_argument("--meta", required=True)
    ap.add_argument("--turns", required=True)
    args = ap.parse_args()

    clf = EncoderClassifier.from_hparams(source="speechbrain/spkrec-ecapa-voxceleb", run_opts={"device": "cpu"})
    orig = load_pcm16k(args.orig)
    dub = load_pcm16k(args.dub)
    meta = json.load(open(args.meta))
    raw_turns = json.load(open(args.turns))
    turns = raw_turns["turns"] if isinstance(raw_turns, dict) and "turns" in raw_turns else raw_turns
    people = sorted({t["who"] for t in turns if t.get("who")})

    def embed(x):
        if len(x) < int(SR * 0.5):
            return None
        with torch.no_grad():
            e = clf.encode_batch(torch.tensor(x).unsqueeze(0)).squeeze().cpu().numpy()
        return e

    ref = {}
    for p in people:
        embs = [embed(orig[int(t["s"] * SR) : int(t["e"] * SR)]) for t in turns if t["who"] == p and t["e"] - t["s"] >= 1.2]
        embs = [e for e in embs if e is not None]
        if embs:
            ref[p] = np.mean(embs, axis=0)

    chunks = [c for c in meta.get("chunks", []) if c.get("active", True)]
    first_turn_s = turns[0]["s"] if turns else 0.0
    ttfa = round(chunks[0]["arrivedMs"] / 1000.0 - first_turn_s, 2) if chunks else None
    last_end = max((c["startMs"] + c["ms"] for c in chunks), default=0) / 1000.0
    overrun = round(max(0.0, last_end - len(orig) / SR), 2)

    # Best global lag alignment (0..10s)
    best_l, best_hit = 0.0, -1
    for k in range(101):
        L = k / 10.0
        hit = sum(1 for c in chunks if any(t["s"] - 0.15 <= c["arrivedMs"] / 1000.0 - L <= t["e"] + 0.15 for t in turns))
        if hit > best_hit:
            best_l, best_hit = L, hit

    own_vals, wrong, by_p = [], 0, {p: [] for p in people}
    for t in turns:
        if t["e"] - t["s"] < 1.2:
            continue
        a, b = int(max(0, t["s"] + best_l) * SR), int(min(len(dub) / SR, t["e"] + best_l) * SR)
        e = embed(dub[a:b])
        if e is None or t["who"] not in ref:
            continue
        own = cos_sim(e, ref[t["who"]])
        others = [cos_sim(e, ref[p]) for p in people if p != t["who"] and p in ref]
        own_vals.append(own)
        by_p[t["who"]].append(e)
        if others and max(others) > own:
            wrong += 1

    between = cos_sim(np.mean(by_p[people[0]], axis=0), np.mean(by_p[people[1]], axis=0)) if len(people) >= 2 and all(by_p[p] for p in people[:2]) else None
    print(json.dumps({
        "ttfaSec": ttfa,
        "tailOverrunSec": overrun,
        "ownCos": round(float(np.mean(own_vals)), 4) if own_vals else None,
        "dubBetweenCos": round(between, 4) if between is not None else None,
        "wrongShare": round(wrong / max(1, len(own_vals)), 3) if len(people) >= 2 else 0.0,
        "segments": len(own_vals),
    }, indent=2))


if __name__ == "__main__":
    main()
