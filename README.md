# Live Multi-Speaker Video Dubbing Benchmark (2026-12-03, CC-BY 3.0 / Public Domain)

A **self-conducted**, verifiable, audio-bundled benchmark comparing real-time speech-to-speech translation and live dubbing systems on **4 CC-BY 3.0 two-speaker conversations** (16 minutes total: `EN -> JA`, `JA -> EN`, `KO -> JA`, `ES -> EN`; 32 thirty-second windows, 82 total / 63 steady-state utterances) plus a **90-second single-speaker control clip** (NASA Public Domain, `EN -> JA`).

All four systems were streamed the exact same real-time audio on **2026-12-03** with zero retries:

- **CROON** (Natural voice model, modular pipeline with on-device speaker diarization; iOS / iPadOS 26+ app for iPhone, iPhone Duo, and iPad)
- **Gemini 4 Live Translate** (`gemini-4-live-translate`)
- **GPT Realtime Translate** (`gpt-realtime-translate` + `gpt-4o-transcribe`)
- **Qwen 3.8 LiveTranslate** (`qwen3.8-livetranslate-flash-realtime`)

Because every source clip is **CC-BY 3.0** or **Public Domain**, you can listen to all 25 unedited full MP3 tracks (plus 2 unedited CROON warm-up failure clips) interactively at [croon.tv/en/benchmark](https://croon.tv/en/benchmark) or inspect all audio files, scripts, and raw JSON logs at [github.com/croondottv/live-dubbing-benchmark](https://github.com/croondottv/live-dubbing-benchmark).

*Disclosure: This benchmark was self-conducted and published by the developer of [CROON](https://croon.tv/en/). All source URLs, audio tracks, deterministic scripts, 60 raw blind evaluation JSON files, and CROON's own losses and failure modes are documented below.*

## Key Takeaway (Read Both Tables Together)

1. **On a single speaker (`solo-en-ja`, NASA 90s)**, **Gemini 4 Live Translate** beat CROON on both full-clip blind listenability (**3.56 +/- 0.19** vs CROON `3.33 +/- 0.33`) and median turn-start latency (**1.65s** vs CROON `7.45s`). CROON led steady-state listenability (`3.67` vs `3.33`).
2. **On two-speaker conversations (4 clips, 16 minutes)**, **CROON** ranked **#1 on the 4-clip average** for blind listenability (**3.97 +/- 0.11** full / **4.10** steady) and **solo #1 on 3 of the 4 clips** (`tech-en-ja` 4.12, `talk-ja-en` 3.83, `podcast-ko-ja` 4.00), keeping ECAPA wrong-speaker share to **2.2% steady / 4.3% full** (`betweenCos` `0.201` steady / `0.229` full). On **`interview-es-en` (`ES -> EN`)**, **Qwen 3.8 LiveTranslate** edged out CROON on blind listenability (**3.96** full / **4.10** steady vs CROON `3.92` full / `4.05` steady), though Qwen incurred `218.59s` median turn-start latency and had missing steady-state ECAPA metrics on that clip (N=3 steady-state ECAPA clips for Qwen).

## Three-Layer Evaluation Protocol

- **Layer 1 (Deterministic Objective Metrics, no LLM judge)**: First-audio TTFA, turn-start p50 latency, tail overrun (drift past source end at 1x speed), SpeechBrain ECAPA-TDNN speaker separation (`betweenCos`, lower = cleaner separation) and wrong-speaker share (`wrongShare`, reported for both steady-state and full clip), plus target-language ASR recheck confidence (`97.4%` to `98.7%` across all 20 tracks).
- **Layer 2 (Direct Listening)**: 25 full-length unedited MP3 tracks + 25 aligned 26-30s excerpts (`-18 dB` original bed + dubbed output) + 2 unedited CROON warm-up failure excerpts.
- **Layer 3 (3-Pass Automated Multimodal AI Blind Judge)**: 3 shuffled anonymous passes per clip (60 independent blind evaluations across all 5 clips, 48 on the 4 duo clips; not a human MOS panel) with system names removed, measuring CROON on its **Natural voice model**.

## 1. Two-Speaker Conversations (4 Clips, 16 Minutes Total)

| Metric | CROON (Natural) | Gemini 4 Live Translate | GPT Realtime Translate | Qwen 3.8 LiveTranslate |
|---|---:|---:|---:|---:|
| **Blind listenability, full clip (1-5, +/- SD)** | **3.97 +/- 0.11** | 2.29 +/- 0.07 | 2.73 +/- 0.17 | 3.10 +/- 0.15 |
| **Blind listenability, steady-state (1-5)** | **4.10** | 2.32 | 2.73 | 3.12 |
| **Speaker distinguishability `who` (1-5)** | **4.47** | 1.00 | 2.71 | 4.27 |
| **Voice similarity, steady / full (1-5)** | **3.97 / 3.55** | 1.72 / 1.73 | 2.27 / 2.25 | 3.08 / 2.97 |
| **Translation accuracy (1-5)** | **4.72** | 4.39 | 4.26 | 4.55 |
| **Continuity / flow (1-5)** | **4.48** | 3.59 | 3.58 | 2.88 |
| **Blind wrong-speaker utterances, steady / full (of 63 / 82)** | **1.0** / 5.0 | 33.0 / 45.0 | 10.7 / 15.7 | 3.0 / **4.0** |
| **[Objective] First-audio TTFA (sec, lower = faster)** | 2.84s | **2.04s** | 2.92s | 3.80s |
| **[Objective] Turn-start latency p50 (sec, lower = faster)** | 4.22s | **1.56s** | 4.50s | 75.58s |
| **[Objective] Tail overrun / drift (sec, lower = better)** | 8.30s | **3.90s** | 5.02s | 48.06s |
| **[Objective] ECAPA `betweenCos`, steady / full (lower = better)** | **0.201 / 0.229** | 0.899 / 0.872 | 0.658 / 0.685 | 0.539* / 0.497 |
| **[Objective] ECAPA wrong-speaker share, steady / full (lower = better)** | **2.2% / 4.3%** | 59.4% / 61.1% | 49.5% / 49.1% | 10.3%* / 11.1% |
| **[Objective] Target-language ASR recheck confidence** | 98.1% | 98.3% | 97.4% | **98.7%** |

*\*Note: On `interview-es-en`, Qwen 3.8 LiveTranslate had `218.59s` median turn-start latency and missing steady-state ECAPA metrics (`null`), so Qwen's steady-state ECAPA averages cover N=3 of the 4 two-speaker clips.*

### Per-Clip Two-Speaker Breakdown (Full / Steady Blind Listenability & p50 Latency)

| Clip | Pair & Speakers | CROON (Natural) | Gemini 4 Live Translate | GPT Realtime Translate | Qwen 3.8 LiveTranslate |
|---|---|---|---|---|---|
| `tech-en-ja` | EN -> JA (F + M) | **4.12 / 4.24** (`3.52s` p50) | 2.33 / 2.38 (`1.23s` p50) | 3.17 / 3.19 (`4.92s` p50) | 2.08 / 1.95 (`45.94s` p50) |
| `talk-ja-en` | JA -> EN (F + F) | **3.83 / 4.10** (`3.09s` p50) | 2.29 / 2.29 (`1.67s` p50) | 1.67 / 1.62 (`4.40s` p50) | 2.67 / 2.62 (`32.39s` p50) |
| `podcast-ko-ja` | KO -> JA (F + M) | **4.00 / 4.00** (`3.52s` p50) | 2.08 / 2.10 (`2.29s` p50) | 3.25 / 3.29 (`5.16s` p50) | 3.71 / 3.81 (`5.40s` p50) |
| `interview-es-en` | ES -> EN (M + M) | 3.92 / 4.05 (`6.77s` p50) | 2.46 / 2.52 (`1.04s` p50) | 2.83 / 2.81 (`3.53s` p50) | **3.96 / 4.10** (`218.59s` p50) |

Full per-clip and summary rows (all 5 clips x 4 systems + 4-clip duo summary) are in [`results.csv`](./results.csv).

## 2. Single-Speaker Control Baseline (`solo-en-ja`, NASA Public Domain, 90s)

| Metric | CROON (Natural) | Gemini 4 Live Translate | GPT Realtime Translate | Qwen 3.8 LiveTranslate |
|---|---:|---:|---:|---:|
| **Blind listenability, full clip (1-5, +/- SD)** | 3.33 +/- 0.33 | **3.56 +/- 0.19** | 2.22 +/- 0.51 | 2.89 +/- 0.19 |
| **Blind listenability, steady-state (1-5)** | **3.67** | 3.33 | 2.17 | 2.83 |
| **Voice similarity, steady / full (1-5)** | **4.00 / 3.54** | 3.00 / 3.00 | 1.10 / 1.05 | 2.33 / 2.18 |
| **[Objective] First-audio TTFA (sec)** | 2.44s | 1.98s | **1.13s** | 3.03s |
| **[Objective] Turn-start latency p50 (sec)** | 7.45s | **1.65s** | 8.35s | 73.37s |
| **[Objective] Tail overrun (sec)** | 5.31s | **4.42s** | 5.93s | 7.00s |

## 3. Where CROON Itself Failed or Lost (Honest Limitations)

1. **Latency across all 5 clips**: **Gemini 4 Live Translate** beat CROON on TTFA (`2.04s` vs `2.84s`), turn-start p50 (`1.56s` vs `4.22s`), and tail overrun (`3.90s` vs `8.30s`) across the 4 duo clips, and on `talk-ja-en` Japanese-to-English expansion pushed CROON `19.52s` past the 240s clip end at strict 1x speed.
2. **Single-speaker control (`solo-en-ja`)**: **Gemini 4 Live Translate** beat CROON on both full-clip blind listenability (`3.56` vs `3.33`) and median turn-start latency (`1.65s` vs `7.45s`).
3. **ES -> EN blind listenability (`interview-es-en`)**: **Qwen 3.8 LiveTranslate** edged out CROON (`3.96` full / `4.10` steady vs CROON `3.92` full / `4.05` steady), though Qwen lagged `218.59s` (p50) behind playback and produced no steady-state ECAPA alignment on that clip.
4. **First ~5 seconds warm-up placeholder voice per speaker**: Before a new speaker accumulates ~5 seconds of speech for voice matching to lock in, CROON uses a temporary placeholder voice. Four of CROON's five total blind speaker mix-ups happened during those opening seconds (male speaker Fernando in `interview-es-en` at 29-39s and female speaker Hoshiyumi in `talk-ja-en` at 23-34s). Both unedited failure clips (`croon_failure_warmup_es_en_25-45s.mp3` and `croon_failure_warmup_ja_en_20-40s.mp3`) are published alongside the winners.
5. **Methodology caveats**: Self-conducted single streaming run per clip on `2026-12-03`; Layer 3 uses an automated multimodal AI judge (3 shuffled passes, not a human MOS panel) on CROON's Natural voice model, corroborated by Layer 1 deterministic ECAPA/latency metrics and Layer 2 unedited MP3 tracks.

## 4. Test Clips & Source Attribution (CC-BY 3.0 / Public Domain)

| Clip key | Pair & Speakers | Channel / Author | Title | Segment | License | Source URL |
|---|---|---|---|---|---|---|
| `tech-en-ja` | EN -> JA (F + M) | Chrome for Developers (Google) | Demystifyingish SVG paths \| HTTP 203 | `1:00-5:00` (240s) | CC-BY 3.0 | https://www.youtube.com/watch?v=9qen5CKjUe8 |
| `talk-ja-en` | JA -> EN (F + F) | Hoshiyumi Channel | Mirai History Interview with Nozomi Kito | `0:30-4:30` (240s) | CC-BY 3.0 | https://www.youtube.com/watch?v=0XuIyg2mi4E |
| `podcast-ko-ja` | KO -> JA (F + M) | Didi's Korean Culture Podcast | Natural Korean Conversation with Taewoong (Part 1) | `1:00-5:00` (240s) | CC-BY 3.0 | https://www.youtube.com/watch?v=Ux-TMWnmntM |
| `interview-es-en` | ES -> EN (M + M) | Fernando Pena | Emociones y relaciones entre personas (Interview with Dr. Juan Jose Moles) | `11:00-15:00` (240s) | CC-BY 3.0 | https://www.youtube.com/watch?v=iJ6oqlq95SU |
| `solo-en-ja` | EN -> JA (Solo F) | NASA Scientific Visualization Studio (Wikimedia Commons) | NASA Interview Opportunity: Celebrate our Dynamic Planet (Lesley Ott, 2023 Earth Day) | `0:24-1:54` (90s) | Public Domain (U.S. Government Work / NASA) | https://commons.wikimedia.org/wiki/File:NASA_Interview_Opportunity-_Celebrate_our_Dynamic_Planet_with_a_NASA_Expert_this_Earth_Day_(SVS14327_-_Lesley_Ott_2023EarthDay_Interview).webm |

## 5. About CROON & Privacy

CROON is a live video dubbing app for **iPhone, iPhone Duo, and iPad (iOS / iPadOS 26+)** built for viewers watching foreign YouTube, Safari, podcast, or livestream videos who want real-time speaker-separated voice dubbing in 82 languages (auto-detecting 60 spoken languages) in voices close to each speaker without leaving their usual app, not an offline video file exporter or creator upload studio.

CROON receives only playback audio while dubbing is turned on (never your screen video or passwords; the microphone is used only when you ask a voice question). Conversation history is stored encrypted and linked to your account (deletable in-app or by deleting your account); we use collected data to provide the service and improve service quality, and we do not use your audio or conversation content to train our own AI models.

## Files & Links

- [`results.csv`](./results.csv): Full 2026-12-03 per-clip (all 5 clips x 4 systems) and 4-clip duo summary metrics.
- Interactive audio player & report: [https://croon.tv/en/benchmark](https://croon.tv/en/benchmark)
- Full open benchmark repository (25 MP3s, 60 blind JSONs, scripts): [https://github.com/croondottv/live-dubbing-benchmark](https://github.com/croondottv/live-dubbing-benchmark)
- CROON overview: [https://croon.tv/en/](https://croon.tv/en/)
- App Store (iPhone, iPhone Duo, and iPad): [https://apps.apple.com/app/id6799599735](https://apps.apple.com/app/id6799599735)
