# Live Multi-Speaker Dubbing Benchmark (CC-BY / Public Domain Audio)

A verifiable, self-conducted, audio-bundled benchmark comparing real-time speech-to-speech translation systems on **two-speaker conversations** (4 language pairs, 16 minutes) plus a **single-speaker control clip** (NASA Public Domain, 90 seconds).

All four systems (**CROON Natural voice**, **Gemini 4 Live Translate**, **GPT Realtime Translate**, and **Qwen 3.8 LiveTranslate**) were streamed the exact same real-time audio on **2026-12-03** with zero retries. Blind listenability scores come from **3 shuffled passes of automated multimodal AI scoring** (60 independent evaluations total; not a human MOS panel), paired with deterministic objective metrics (SpeechBrain ECAPA-TDNN, latency, tail overrun). Because every source clip is **CC-BY 3.0** or **Public Domain**, you can listen to all original and dubbed tracks directly in [`audio/excerpts/`](./audio/excerpts/) and [`audio/full/`](./audio/full/) or interactively at [croon.tv/en/benchmark](https://croon.tv/en/benchmark).

## Key Takeaway (Read Both Tables Together)

1. **On a single speaker (`solo-en-ja`, NASA 90s)**, end-to-end S2S models work well and are noticeably faster: **Gemini 4 Live Translate** scored highest on full-clip blind listenability (**3.56/5** vs CROON **3.33/5**) and lowest median latency (**1.65s** vs CROON **7.45s**).
2. **On two-speaker conversations (4 clips, 16 min)**, single-speaker S2S models collapse both speakers into one voice (Gemini 4 Live Translate `who = 1.00/5`, ECAPA between-speaker similarity `0.899` steady / `0.872` full) or accumulate heavy lag (Qwen 3.8 LiveTranslate mean tail overrun **48.05s**, up to 117s on a 4-minute clip). **CROON (Natural voice)** ranked **#1 overall** (**3.97 +/- 0.11** full / **4.10** steady-state) and **#1 on 3 of 4 two-speaker clips** (`tech-en-ja`, `talk-ja-en`, `podcast-ko-ja`), while keeping speaker separation tight (ECAPA wrong-speaker share **2.2% steady / 4.3% full**, `betweenCos` **0.201 steady / 0.229 full**). On the fourth clip (`interview-es-en`), **Qwen 3.8 LiveTranslate** edged out CROON on blind listenability (**3.96 vs 3.92**), though Qwen incurred severe turn-start lag (`218.59s` p50) and partial steady-state ECAPA drop (N=3).

## 1. Two-Speaker Conversations (4 Clips, 16 Minutes Total)

Both **Full clip (0s-240s, including warm-up)** and **Steady-state (after initial voice lock)** are shown. Blind scores are means across **3 shuffled passes of automated multimodal AI scoring** (48 blind evaluations on the 4 duo clips; not a human panel; raw JSON in [`data/blind_judge/`](./data/blind_judge/)).

| Metric | CROON (Natural) | Gemini 4 Live Translate | GPT Realtime Translate | Qwen 3.8 LiveTranslate |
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
| **[Objective] ECAPA speaker separation `betweenCos`, steady / full (lower is better)** | **0.201 / 0.229** | 0.899 / 0.872 | 0.658 / 0.685 | 0.539 / 0.497 |
| **[Objective] ECAPA wrong-speaker share, steady / full (lower is better)** | **2.2% / 4.3%** | 59.4% / 61.1% | 49.5% / 49.1% | 10.3% / 11.1% |

*Note on CROON infrastructure cost (for engineering reproducibility): CROON's own modular server pipeline measured roughly `~$0.67/hr` of active speech runtime on 2026-12-03. Third-party API hourly pricing varies by plan and tier and is omitted from this comparison table.*

### Per-Clip Full-Clip Blind Listenability (1-5)

| Clip | Pair | CROON (Natural) | Gemini 4 Live Translate | GPT Realtime Translate | Qwen 3.8 LiveTranslate |
|---|---|---:|---:|---:|---:|
| `tech-en-ja` | EN -> JA (F+M) | **4.12** | 2.33 | 3.17 | 2.08 |
| `talk-ja-en` | JA -> EN (F+F) | **3.83** | 2.29 | 1.67 | 2.67 |
| `podcast-ko-ja` | KO -> JA (F+M) | **4.00** | 2.08 | 3.25 | 3.71 |
| `interview-es-en` | ES -> EN (M+M) | 3.92 | 2.46 | 2.83 | **3.96** (p50 218.59s) |
| **4-clip mean** | **16 min total** | **3.97** | 2.29 | 2.73 | 3.10 |

## 2. Single-Speaker Control Baseline (`solo-en-ja`, NASA Public Domain, 90s)

Included so readers can see how single-speaker S2S models perform on their intended workload before evaluating two-speaker conversations:

| Metric | CROON (Natural) | Gemini 4 Live Translate | GPT Realtime Translate | Qwen 3.8 LiveTranslate |
|---|---:|---:|---:|---:|
| **Blind listenability, full / steady (1-5)** | 3.33 / **3.67** | **3.56** / 3.33 | 2.22 / 2.17 | 2.89 / 2.83 |
| **Voice similarity, full / steady (1-5)** | **3.54 / 4.00** | 3.00 / 3.00 | 1.05 / 1.10 | 2.18 / 2.33 |
| **[Objective] First audio TTFA (sec)** | 2.44s | 1.98s | **1.13s** | 3.03s |
| **[Objective] Turn-start to voice p50 (sec)** | 7.45s | **1.65s** | 8.35s | 73.37s |
| **[Objective] Tail overrun (sec)** | 5.31s | **4.42s** | 5.93s | 7.00s |

## 3. Where CROON Itself Failed (Honest Limitations)

We deliberately kept full-clip scores (including warm-up) and bundled audio excerpts of CROON's own failures:

1. **Slower start-of-turn latency than Gemini 4 Live Translate**: Across all 5 clips, Gemini 4 Live Translate began speaking translated audio faster (`1.56s` p50 on duo clips vs CROON `4.22s`, and `1.65s` vs `7.45s` on the 90s single-speaker clip).
2. **Clip-level loss on `interview-es-en` (`ES -> EN`)**: Qwen 3.8 LiveTranslate edged out CROON on full-clip blind listenability (`3.96` vs `3.92`), although Qwen had severe turn-start lag (`218.59s` p50) and partial steady-state ECAPA drop (N=3).
3. **First ~5 seconds of speech per speaker (warm-up placeholder voice)**: Before enough clean speech accumulates for each new speaker, CROON's initial placeholder voice occasionally chose the wrong gender before switching to the matched voice (accounting for 4 of CROON's 5 total wrong-speaker utterances):
   - Listen: [`audio/excerpts/croon_failure_warmup_es_en_25-45s.mp3`](./audio/excerpts/croon_failure_warmup_es_en_25-45s.mp3) (male speaker Fernando briefly voiced as female at 29-39s before locking in)
   - Listen: [`audio/excerpts/croon_failure_warmup_ja_en_20-40s.mp3`](./audio/excerpts/croon_failure_warmup_ja_en_20-40s.mp3) (female speaker Hoshiyumi briefly voiced as male at 23-34s before switching)
   - On `solo-en-ja`, this warm-up switch at ~18s caused CROON to score lower than Gemini 4 Live Translate on full-clip listenability (`3.33` vs `3.56`).
4. **19.5s tail overrun on `talk-ja-en`**: At strict 1x playback speed without catch-up acceleration, Japanese-to-English word expansion pushed CROON's tail 19.5s past the 240s mark (vs Gemini 4 Live Translate at 3.4s).
5. **Minor translation and pronunciation slips**: Examples flagged by blind evaluators include opening word mishearing (`"Parts"` -> `"広場"` in `tech-en-ja`), Kanji reading (`"方眼紙"` misread twice in `tech-en-ja`), and overly casual sentence endings in `solo-en-ja`.

## 4. Test Clips & Bundled Audio (Attribution)

| Clip | Language Pair | Source & License | Excerpt (26-30s) | Full Clip |
|---|---|---|---|---|
| `tech-en-ja` | EN -> JA (F + M) | Chrome for Developers (Google) "Demystifyingish SVG paths \| HTTP 203" (YouTube, CC-BY 3.0) | [`orig`](./audio/excerpts/tech-en-ja_orig.mp3) / [`croon`](./audio/excerpts/tech-en-ja_croon.mp3) / [`gemini4`](./audio/excerpts/tech-en-ja_gemini4.mp3) / [`openai`](./audio/excerpts/tech-en-ja_openai.mp3) / [`qwen`](./audio/excerpts/tech-en-ja_qwen.mp3) | [`audio/full/`](./audio/full/) |
| `talk-ja-en` | JA -> EN (F + F) | Hoshiyumi Channel "Mirai History Interview with Nozomi Kito" (YouTube, CC-BY 3.0) | [`orig`](./audio/excerpts/talk-ja-en_orig.mp3) / [`croon`](./audio/excerpts/talk-ja-en_croon.mp3) / [`gemini4`](./audio/excerpts/talk-ja-en_gemini4.mp3) / [`openai`](./audio/excerpts/talk-ja-en_openai.mp3) / [`qwen`](./audio/excerpts/talk-ja-en_qwen.mp3) | [`audio/full/`](./audio/full/) |
| `podcast-ko-ja` | KO -> JA (F + M) | Didi's Korean Culture Podcast "Natural Korean Conversation with Taewoong (Part 1)" (YouTube, CC-BY 3.0) | [`orig`](./audio/excerpts/podcast-ko-ja_orig.mp3) / [`croon`](./audio/excerpts/podcast-ko-ja_croon.mp3) / [`gemini4`](./audio/excerpts/podcast-ko-ja_gemini4.mp3) / [`openai`](./audio/excerpts/podcast-ko-ja_openai.mp3) / [`qwen`](./audio/excerpts/podcast-ko-ja_qwen.mp3) | [`audio/full/`](./audio/full/) |
| `interview-es-en` | ES -> EN (M + M) | Fernando Pena "Emociones y relaciones entre personas (Interview with Dr. Juan Jose Moles)" (YouTube, CC-BY 3.0) | [`orig`](./audio/excerpts/interview-es-en_orig.mp3) / [`croon`](./audio/excerpts/interview-es-en_croon.mp3) / [`gemini4`](./audio/excerpts/interview-es-en_gemini4.mp3) / [`openai`](./audio/excerpts/interview-es-en_openai.mp3) / [`qwen`](./audio/excerpts/interview-es-en_qwen.mp3) | [`audio/full/`](./audio/full/) |
| `solo-en-ja` | EN -> JA (Solo F) | NASA Scientific Visualization Studio "Celebrate our Dynamic Planet (Lesley Ott)" (Wikimedia Commons, Public Domain) | [`orig`](./audio/excerpts/solo-en-ja_orig.mp3) / [`croon`](./audio/excerpts/solo-en-ja_croon.mp3) / [`gemini4`](./audio/excerpts/solo-en-ja_gemini4.mp3) / [`openai`](./audio/excerpts/solo-en-ja_openai.mp3) / [`qwen`](./audio/excerpts/solo-en-ja_qwen.mp3) | [`audio/full/`](./audio/full/) |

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

CROON is a live video dubbing app for iPhone, iPhone Duo, and iPad (iOS 26+) built for viewers watching foreign YouTube, Safari, podcast, or livestream videos who want real-time speaker-separated voice dubbing in 82 languages (auto-detecting 60 spoken languages) in voices close to each speaker without leaving their usual app. It dubs recorded videos, livestreams, and podcasts as they play (not an offline MP4 exporter or creator upload studio).

Privacy note: Screen sharing transmits only playback audio (no screen video, screenshots, notifications, or passwords; microphone is used only when asking AI questions). Conversation history is stored encrypted for sync and can be deleted in-app or by deleting your account. We use collected data to improve service quality and investigate issues, and we do not use your audio or conversation content to train our own AI models.

## Links

- Interactive audio comparison & benchmark report: [https://croon.tv/en/benchmark](https://croon.tv/en/benchmark)
- CROON for iPhone, iPhone Duo, and iPad (auto-detects 60 spoken languages, dubs into 82 languages): [https://croon.tv/en/](https://croon.tv/en/)
- App Store: [https://apps.apple.com/app/id6799599735](https://apps.apple.com/app/id6799599735)
- Support: `support@croon.tv`

*All product, model, and service names are trademarks of their respective owners. CROON is not affiliated with or endorsed by Google, OpenAI, Alibaba, Apple, YouTube, or any referenced creator or platform.*
