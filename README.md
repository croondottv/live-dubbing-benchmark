# Live Multi-Speaker Dubbing Benchmark (CC-BY / Public Domain Audio)

A verifiable, audio-bundled benchmark comparing real-time speech-to-speech translation systems on **two-speaker conversations** (4 language pairs, 16 minutes) plus a **single-speaker control clip** (NASA Public Domain, 90 seconds).

All four systems (**CROON**, **Gemini 4 Live Translate**, **GPT Realtime Translate**, and **Qwen 3.8 LiveTranslate**) were streamed the exact same real-time audio on **2026-12-03** with zero retries. Because every source clip is **CC-BY 3.0** or **Public Domain**, you can listen to all original and dubbed tracks directly in [`audio/excerpts/`](./audio/excerpts/) and [`audio/full/`](./audio/full/) or interactively at [croon.tv/en/benchmark](https://croon.tv/en/benchmark).

## Key Takeaway (Read Both Tables Together)

1. **On a single speaker (`solo-en-ja`, NASA 90s)**, end-to-end S2S models work well and are noticeably faster: **Gemini 4 Live Translate** scored highest on full-clip blind listenability (**3.56/5**) and lowest median latency (**1.65s** vs CROON **7.45s**).
2. **On two-speaker conversations (4 clips, 16 min)**, single-speaker S2S models collapse both speakers into one voice (Gemini 4 `who = 1.00/5`, ECAPA between-speaker similarity `0.872`) or accumulate heavy lag (Qwen 3.8 mean tail overrun **48.05s**, up to 117s on a 4-minute clip). **CROON** ranked #1 on blind listenability in all 4 two-speaker clips (**3.97 +/- 0.11** full / **4.10** steady-state) while keeping speaker separation tight (ECAPA `betweenCos` **0.229** full / **0.201** steady-state).

## 1. Two-Speaker Conversations (4 Clips, 16 Minutes Total)

Both **Full clip (0s-240s, including warm-up)** and **Steady-state (after initial voice lock)** are shown. Blind scores are means across **3 shuffled passes** (48 blind evaluations on the 4 duo clips; raw JSON in [`data/blind_judge/`](./data/blind_judge/)).

| Metric | CROON | Gemini 4 | GPT Realtime | Qwen 3.8 |
|---|---:|---:|---:|---:|
| **Blind listenability, full clip (1-5, mean +/- SD)** | **3.97 +/- 0.11** | 2.29 +/- 0.07 | 2.73 +/- 0.17 | 3.10 +/- 0.15 |
| **Blind listenability, steady-state (1-5)** | **4.10** | 2.32 | 2.73 | 3.12 |
| **Speaker distinguishability `who` (1-5)** | **4.47** | 1.00 | 2.71 | 4.27 |
| **Voice similarity, full / steady (1-5)** | **3.55 / 3.97** | 1.73 / 1.72 | 2.25 / 2.27 | 2.97 / 3.08 |
| **Translation accuracy (1-5)** | **4.72** | 4.39 | 4.26 | 4.55 |
| **Continuity / flow (1-5)** | **4.48** | 3.59 | 3.58 | 2.88 |
| **Wrong-speaker utterances, full / steady (lower is better)** | 5.0 / **1.0** (of 82 / 63) | 45.0 / 33.0 | 15.7 / 10.7 | **4.0** / 3.0 |
| **[Objective] First audio TTFA (sec, lower is faster)** | 2.84s | **2.04s** | 2.92s | 3.80s |
| **[Objective] Turn-start to voice p50 (sec, lower is faster)** | 4.22s | **1.56s** | 4.50s | 75.58s |
| **[Objective] Tail overrun / drift (sec, lower is better)** | 8.30s | **3.90s** | 5.02s | 48.05s |
| **[Objective] ECAPA speaker separation `betweenCos` (lower is better)** | **0.229 / 0.201** | 0.872 / 0.899 | 0.685 / 0.658 | 0.497 / 0.539 |
| **[Objective] ECAPA wrong-speaker share, full / steady (lower is better)** | **4.3% / 2.2%** | 61.1% / 59.4% | 49.1% / 49.5% | 11.1% / 10.3% |
| **[Objective] Runtime cost per hour (server cost vs API list rates)** | **~$0.67/hr** | $2.28/hr ($2.21 list) | ~$2.04/hr | $1.64-$1.97/hr |

## 2. Single-Speaker Control Baseline (`solo-en-ja`, NASA Public Domain, 90s)

Included so readers can see how single-speaker S2S models perform on their intended workload before evaluating two-speaker conversations:

| Metric | CROON | Gemini 4 | GPT Realtime | Qwen 3.8 |
|---|---:|---:|---:|---:|
| **Blind listenability, full / steady (1-5)** | 3.33 / **3.67** | **3.56** / 3.33 | 2.22 / 2.17 | 2.89 / 2.83 |
| **Voice similarity, full / steady (1-5)** | **3.54 / 4.00** | 3.00 / 3.00 | 1.05 / 1.10 | 2.18 / 2.33 |
| **[Objective] First audio TTFA (sec)** | 2.44s | 1.98s | **1.13s** | 3.03s |
| **[Objective] Turn-start to voice p50 (sec)** | 7.45s | **1.65s** | 8.35s | 73.37s |
| **[Objective] Tail overrun (sec)** | 5.31s | **4.42s** | 5.93s | 7.00s |

## 3. Where CROON Itself Failed (Honest Limitations)

We deliberately kept full-clip scores (including warm-up) and bundled audio excerpts of CROON's own failures:

1. **Slower start-of-turn latency than Gemini 4**: Across all 5 clips, Gemini 4 Live Translate began speaking translated audio faster (`1.56s` p50 on duo clips vs CROON `4.22s`, and `1.65s` vs `7.45s` on the 90s single-speaker clip).
2. **First 20-40s warm-up voice switches**: Before enough clean speech accumulates for each speaker, CROON's initial placeholder voice occasionally chose the wrong gender before switching to the matched voice:
   - Listen: [`audio/excerpts/croon_failure_warmup_es_en_25-45s.mp3`](./audio/excerpts/croon_failure_warmup_es_en_25-45s.mp3) (male speaker Fernando briefly voiced as female at 29-39s before locking in)
   - Listen: [`audio/excerpts/croon_failure_warmup_ja_en_20-40s.mp3`](./audio/excerpts/croon_failure_warmup_ja_en_20-40s.mp3) (female speaker Hoshiyumi briefly voiced as male at 23-34s before switching)
   - On `solo-en-ja`, this warm-up switch at ~18s caused CROON to score lower than Gemini 4 on full-clip listenability (`3.33` vs `3.56`).
3. **19.5s tail overrun on `talk-ja-en`**: At strict 1x playback speed without catch-up acceleration, Japanese-to-English word expansion pushed CROON's tail 19.5s past the 240s mark (vs Gemini 4 at 3.4s).
4. **Minor translation and pronunciation slips**: Examples flagged by blind evaluators include opening word mishearing (`"Parts"` -> `"広場"` in `tech-en-ja`), Kanji reading (`"方眼紙"` misread twice in `tech-en-ja`), and overly casual sentence endings in `solo-en-ja`.

## 4. Test Clips & Bundled Audio

| Clip | Language Pair | Speakers | License | Excerpt (26-30s) | Full Clip |
|---|---|---|---|---|---|
| `tech-en-ja` | EN -> JA | F + M (Cassie, Jake) | CC-BY 3.0 | [`orig`](./audio/excerpts/tech-en-ja_orig.mp3) / [`croon`](./audio/excerpts/tech-en-ja_croon.mp3) / [`gemini4`](./audio/excerpts/tech-en-ja_gemini4.mp3) / [`openai`](./audio/excerpts/tech-en-ja_openai.mp3) / [`qwen`](./audio/excerpts/tech-en-ja_qwen.mp3) | [`audio/full/`](./audio/full/) |
| `talk-ja-en` | JA -> EN | F + F (Nozomi, Hoshiyumi) | CC-BY 3.0 | [`orig`](./audio/excerpts/talk-ja-en_orig.mp3) / [`croon`](./audio/excerpts/talk-ja-en_croon.mp3) / [`gemini4`](./audio/excerpts/talk-ja-en_gemini4.mp3) / [`openai`](./audio/excerpts/talk-ja-en_openai.mp3) / [`qwen`](./audio/excerpts/talk-ja-en_qwen.mp3) | [`audio/full/`](./audio/full/) |
| `podcast-ko-ja` | KO -> JA | F + M (Didi, Taewoong) | CC-BY 3.0 | [`orig`](./audio/excerpts/podcast-ko-ja_orig.mp3) / [`croon`](./audio/excerpts/podcast-ko-ja_croon.mp3) / [`gemini4`](./audio/excerpts/podcast-ko-ja_gemini4.mp3) / [`openai`](./audio/excerpts/podcast-ko-ja_openai.mp3) / [`qwen`](./audio/excerpts/podcast-ko-ja_qwen.mp3) | [`audio/full/`](./audio/full/) |
| `interview-es-en` | ES -> EN | M + M (JuanJose, Fernando) | CC-BY 3.0 | [`orig`](./audio/excerpts/interview-es-en_orig.mp3) / [`croon`](./audio/excerpts/interview-es-en_croon.mp3) / [`gemini4`](./audio/excerpts/interview-es-en_gemini4.mp3) / [`openai`](./audio/excerpts/interview-es-en_openai.mp3) / [`qwen`](./audio/excerpts/interview-es-en_qwen.mp3) | [`audio/full/`](./audio/full/) |
| `solo-en-ja` | EN -> JA | Solo F (NASA Lesley Ott) | Public Domain | [`orig`](./audio/excerpts/solo-en-ja_orig.mp3) / [`croon`](./audio/excerpts/solo-en-ja_croon.mp3) / [`gemini4`](./audio/excerpts/solo-en-ja_gemini4.mp3) / [`openai`](./audio/excerpts/solo-en-ja_openai.mp3) / [`qwen`](./audio/excerpts/solo-en-ja_qwen.mp3) | [`audio/full/`](./audio/full/) |

Full attribution details: [`sources/ATTRIBUTION.md`](./sources/ATTRIBUTION.md).

## 5. Reproduce This Benchmark

```bash
# 1. Fetch CC-BY / Public Domain source clips and extract identical segments
bash scripts/fetch_sources.sh work/sources

# 2. Stream any clip to Gemini 4 Live Translate, GPT Realtime, or Qwen 3.8 with your own API key
GEMINI_API_KEY=... node scripts/run_rivals.mjs \
  --provider gemini4 --audio work/sources/clips/tech-en-ja.wav --src en --target ja --out work/runs/tech-en-ja/gemini4

# 3. Run open-source SpeechBrain ECAPA + F0 + latency measurement
python3 scripts/measure_objective.py \
  --orig work/sources/clips/tech-en-ja.wav \
  --dub work/runs/tech-en-ja/gemini4/timeline.wav \
  --meta work/runs/tech-en-ja/gemini4/meta.json \
  --turns data/objective/tech-en-ja.json
```

All blind evaluation prompts (`prompts/blind_evaluation_prompt.txt`), anonymization maps, and all 60 raw JSON evaluations (`data/blind_judge/`) are included. See [`methodology.md`](./methodology.md) for full details.

## About CROON

CROON is a live video dubbing app for iPhone, iPhone Duo, and iPad (iOS 26+) built for viewers watching foreign YouTube, Safari (Udemy and foreign sites), podcast, or livestream videos who want real-time speaker-separated voice dubbing in 82 languages (auto-detecting 60 spoken languages) in voices close to each speaker without leaving their usual app. It is built for live viewing rather than offline video file export or creator post-production upload.

## Links

- Interactive audio comparison & benchmark report: [https://croon.tv/en/benchmark](https://croon.tv/en/benchmark)
- CROON for iPhone, iPhone Duo, and iPad (60 recognition languages, 82 dubbing languages): [https://croon.tv/en/](https://croon.tv/en/)
- App Store: [https://apps.apple.com/app/id6799599735](https://apps.apple.com/app/id6799599735)
