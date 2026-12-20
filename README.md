# Live Multi-Speaker Video Dubbing Benchmark (2026-12-15, CC-BY 3.0 / Public Domain)

**[CROON iOS App (App Store)](https://apps.apple.com/app/apple-store/id6799599735?pt=129253757&ct=github-bench&mt=8)** | **[Website (croon.tv)](https://croon.tv/en/)** | **[Methodology](./methodology.md)** | **[Results CSV](./results.csv)** | **[45-Clip Audio Demo (HF Space)](https://huggingface.co/spaces/Naoki0513/live-dubbing-benchmark-demo)** | **[Zenodo DOI](https://doi.org/10.5281/zenodo.25409069)** | **[Figshare Preprint DOI](https://doi.org/10.6084/m9.figshare.35439460)**

A self-conducted, auditable audio benchmark comparing 4 real-time YouTube video translator and AI dubbing systems on **8 CC-BY 3.0 two-speaker conversations** (32 minutes total, 492 meaningful utterances across `EN -> JA`, `JA -> EN`, `KO -> JA`, `ES -> EN`, `ZH -> JA`, `FR -> EN`, `DE -> EN`, `EN -> ES`) plus **1 single-speaker control** (90s NASA Public Domain, `EN -> JA`). All 90 original/dubbed MP3 tracks, blind scores, utterance alignments, and runnable scripts for the 3 rival APIs and ECAPA speaker analysis are included (CROON's production pipeline and the LLM alignment runner are not packaged as standalone scripts).

All 4 systems received the exact same real-time 16 kHz audio stream on **2026-12-15** (1 run per clip):

- **CROON** (iOS 1.1.13 production config, Premium model default `natural` voice, playback simulated with the iOS playback code)
- **Gemini 4 Live Translate** (`gemini-4-live-translate`)
- **GPT Realtime Translate** (`gpt-realtime-translate`)
- **Qwen 3.8 LiveTranslate** (`qwen3.8-livetranslate-flash-realtime`)

> **Changelog (2026-12-15):** Replaced the 2026-12-03 numbers (`Gemini 1.56s` vs `CROON 4.22s`). The Dec 3 script had a timing bias that counted Gemini's continuous audio from the previous utterance, while measuring CROON at Edge arrival rather than app playback time. All 4 systems were re-measured under the same playback-aligned metric and expanded from 4 to 8 two-speaker clips.

## Main Results: Two-Speaker Conversations (8 Clips, 32 Minutes)

| Metric | CROON | Gemini 4 | GPT Realtime | Qwen 3.8 |
|---|---:|---:|---:|---:|
| **Time until translation starts playing (median)** | 3.54s | **3.42s** | 3.84s | 34.11s |
| **Blind listenability overall (1-5)** | **4.20** | 2.83 | 3.55 | 3.53 |
| **Speaker mix-ups (ECAPA objective)** | **5.5%** | 49.1% | 39.7% | 12.4% |
| **Dropped utterances** | **0.2%** | 0.8% | 1.2% | 1.2% |
| **Translation accuracy (1-5)** | 4.68 | 4.59 | 4.52 | **4.70** |

*Blind listenability was scored by an audio-capable Gemini model (`gemini-4-hydrogen-medium`) with system names hidden (1 pass per clip across 64 thirty-second windows, not a human MOS panel). Note that the scorer is from the same vendor as Gemini 4. Utterance-to-phrase alignment for latency and dropped utterances was performed identically across all 4 systems by an LLM (Claude Sonnet) using [`prompts/alignment_rules.md`](./prompts/alignment_rules.md); all 36 alignment files are included in `data/20261215/clips/*/align_*.json`.*

<details>
<summary>Detailed latency, speaker separation, per-clip breakdown (8 two-speaker clips + 1 solo clip), and full blind subscores</summary>

### Additional Metrics (8 Two-Speaker Clips)

| Metric | CROON | Gemini 4 | GPT Realtime | Qwen 3.8 |
|---|---:|---:|---:|---:|
| Time until translation starts playing (p90) | 5.52s | **4.74s** | 6.39s | 81.69s |
| First voice from start of speech (mean) | 3.06s | **2.15s** | 3.76s | 3.92s |
| Dubbing remaining after video ends (mean) | **3.36s** | 3.60s | 3.63s | 66.4s |
| Latency drift (last third minus first third) | +0.03s | -0.42s | +0.30s | +49.0s |
| Speaker voice similarity cos (lower = better separation) | **0.36** | 0.95 | 0.76 | 0.48 |
| Target language share | 100% | 100% | 100% | 100% |

### Additional Blind Judge Subscores (8 Two-Speaker Clips, 1-5)

| Subscore | CROON | Gemini 4 | GPT Realtime | Qwen 3.8 |
|---|---:|---:|---:|---:|
| Speaker distinguishability (who is speaking) | **4.88** | 1.70 | 3.58 | 4.56 |
| Translation naturalness | 4.08 | 3.86 | 3.97 | **4.12** |
| Ability to follow along | **4.36** | 3.70 | 3.84 | 3.20 |
| Closeness to speaker's voice | 3.83 | 2.40 | 3.19 | **3.92** |
| Wrong-speaker / wrong-gender utterances (count) | **0** | 46 | 7 | 2 |

### Per-Clip Breakdown (Median Lag / ECAPA Mix-ups / Blind Overall)

| Clip | Pair & Speakers | CROON | Gemini 4 | GPT Realtime | Qwen 3.8 |
|---|---|---|---|---|---|
| `tech-en-ja` | EN -> JA (F + M) | **3.66s** / 3% / **4.25** | 3.72s / 50% / 3.00 | 3.72s / 27% / 3.62 | 56.1s / 6% / 3.00 |
| `talk-ja-en` | JA -> EN (F + F) | **3.54s** / 8% / **4.38** | 3.90s / 52% / 3.62 | 3.90s / 59% / 3.12 | 32.4s / 11% / 3.38 |
| `podcast-ko-ja` | KO -> JA (F + M) | 3.72s / 1% / **4.62** | **3.18s** / 54% / 2.25 | 4.08s / 25% / 4.25 | 17.8s / 11% / **4.62** |
| `interview-es-en` | ES -> EN (M + M) | 4.50s / 6% / 3.75 | **3.24s** / 63% / 3.50 | 5.28s / 50% / 2.25 | 7.44s / 6% / **4.12** |
| `podcast-zh-ja` | ZH -> JA (M + ?) | 4.26s / 8% / **4.25** | **3.72s** / 29% / 3.00 | 4.92s / 29% / 4.12 | 51.1s / 8% / 3.00 |
| `interview-fr-en` | FR -> EN (F + F) | **2.88s** / 9% / 4.12 | 3.57s / 49% / 3.00 | 3.42s / 43% / 2.62 | 55.0s / 29% / **4.25** |
| `interview-de-en` | DE -> EN (F + M) | **3.12s** / 1% / **4.12** | 3.24s / 46% / 2.25 | 3.36s / 36% / **4.12** | 44.0s / 9% / 3.25 |
| `podcast-en-es` | EN -> ES (F + M) | 3.48s / 8% / 4.12 | **3.18s** / 52% / 2.00 | 3.78s / 48% / **4.25** | 36.2s / 20% / 2.62 |

### Single-Speaker Control (`solo-en-ja`, NASA Public Domain, 90s)

- **Blind listenability (1-5)**: Qwen **4.33**, Gemini 4 **4.00**, CROON 3.67, GPT 3.00
- **Time until translation starts playing (median)**: CROON **3.39s**, GPT 3.63s, Gemini 4 4.23s, Qwen 7.62s
- **First voice**: GPT **1.07s**, Gemini 4 2.37s, Qwen 3.27s, CROON 3.97s
- **Dropped utterances**: 0% across all 4 systems

</details>

## Listen Directly (Unedited 30s Excerpts & Full Tracks)

All 45 unedited 30-second excerpts (`./audio/excerpts/`) and 45 full tracks (`./audio/full/`) from the 2026-12-15 run are bundled in this repository:

| Clip | Pair | Original | CROON | Gemini 4 | GPT Realtime | Qwen 3.8 |
|---|---|---|---|---|---|---|
| `tech-en-ja` | EN -> JA | [orig](./audio/excerpts/tech-en-ja_orig.mp3) | [croon](./audio/excerpts/tech-en-ja_croon.mp3) | [gemini4](./audio/excerpts/tech-en-ja_gemini4.mp3) | [gpt](./audio/excerpts/tech-en-ja_openai.mp3) | [qwen](./audio/excerpts/tech-en-ja_qwen.mp3) |
| `talk-ja-en` | JA -> EN | [orig](./audio/excerpts/talk-ja-en_orig.mp3) | [croon](./audio/excerpts/talk-ja-en_croon.mp3) | [gemini4](./audio/excerpts/talk-ja-en_gemini4.mp3) | [gpt](./audio/excerpts/talk-ja-en_openai.mp3) | [qwen](./audio/excerpts/talk-ja-en_qwen.mp3) |
| `podcast-ko-ja` | KO -> JA | [orig](./audio/excerpts/podcast-ko-ja_orig.mp3) | [croon](./audio/excerpts/podcast-ko-ja_croon.mp3) | [gemini4](./audio/excerpts/podcast-ko-ja_gemini4.mp3) | [gpt](./audio/excerpts/podcast-ko-ja_openai.mp3) | [qwen](./audio/excerpts/podcast-ko-ja_qwen.mp3) |
| `interview-es-en` | ES -> EN | [orig](./audio/excerpts/interview-es-en_orig.mp3) | [croon](./audio/excerpts/interview-es-en_croon.mp3) | [gemini4](./audio/excerpts/interview-es-en_gemini4.mp3) | [gpt](./audio/excerpts/interview-es-en_openai.mp3) | [qwen](./audio/excerpts/interview-es-en_qwen.mp3) |
| `podcast-zh-ja` | ZH -> JA | [orig](./audio/excerpts/podcast-zh-ja_orig.mp3) | [croon](./audio/excerpts/podcast-zh-ja_croon.mp3) | [gemini4](./audio/excerpts/podcast-zh-ja_gemini4.mp3) | [gpt](./audio/excerpts/podcast-zh-ja_openai.mp3) | [qwen](./audio/excerpts/podcast-zh-ja_qwen.mp3) |
| `interview-fr-en` | FR -> EN | [orig](./audio/excerpts/interview-fr-en_orig.mp3) | [croon](./audio/excerpts/interview-fr-en_croon.mp3) | [gemini4](./audio/excerpts/interview-fr-en_gemini4.mp3) | [gpt](./audio/excerpts/interview-fr-en_openai.mp3) | [qwen](./audio/excerpts/interview-fr-en_qwen.mp3) |
| `interview-de-en` | DE -> EN | [orig](./audio/excerpts/interview-de-en_orig.mp3) | [croon](./audio/excerpts/interview-de-en_croon.mp3) | [gemini4](./audio/excerpts/interview-de-en_gemini4.mp3) | [gpt](./audio/excerpts/interview-de-en_openai.mp3) | [qwen](./audio/excerpts/interview-de-en_qwen.mp3) |
| `podcast-en-es` | EN -> ES | [orig](./audio/excerpts/podcast-en-es_orig.mp3) | [croon](./audio/excerpts/podcast-en-es_croon.mp3) | [gemini4](./audio/excerpts/podcast-en-es_gemini4.mp3) | [gpt](./audio/excerpts/podcast-en-es_openai.mp3) | [qwen](./audio/excerpts/podcast-en-es_qwen.mp3) |
| `solo-en-ja` (control) | EN -> JA | [orig](./audio/excerpts/solo-en-ja_orig.mp3) | [croon](./audio/excerpts/solo-en-ja_croon.mp3) | [gemini4](./audio/excerpts/solo-en-ja_gemini4.mp3) | [gpt](./audio/excerpts/solo-en-ja_openai.mp3) | [qwen](./audio/excerpts/solo-en-ja_qwen.mp3) |

Full-length MP3 tracks are in [`./audio/full/`](./audio/full/). Raw summary and per-clip JSON files are in [`./data/20261215/`](./data/20261215/) and [`./results.csv`](./results.csv).

## Where CROON Lost

1. **Median latency**: Gemini 4 was slightly faster overall (`3.42s` vs `3.54s`). CROON was fastest on 4 of 8 two-speaker clips (`EN -> JA`, `JA -> EN`, `FR -> EN`, `DE -> EN`), while Gemini 4 was faster on the other 4.
2. **First voice and tail latency (p90)**: Gemini 4 led on first voice (`2.15s` vs `3.06s`; solo clip `2.37s` vs `3.97s`) and p90 latency (`4.74s` vs `5.52s`).
3. **Solo clip and two duo clips on listenability**: On the 90s solo NASA clip, Qwen (`4.33`) and Gemini 4 (`4.00`) beat CROON (`3.67`). On `ES -> EN` (`3.75` vs `4.12`) and `FR -> EN` (`4.12` vs `4.25`), Qwen scored higher on listenability, and CROON split 2 speakers into 3 on `FR -> EN`.
4. **Methodology caveats**: Self-conducted single run per clip on `2026-12-15`. Blind listenability was scored by an anonymized Gemini model (`gemini-4-hydrogen-medium`, same vendor as Gemini 4, 1 pass per clip, not human MOS). CROON's heard timeline was simulated using the iOS playback controller code; rival systems were aligned sequentially at 1x speed without simulating vendor-specific mobile players.

## Test Clips & Source Attribution (CC-BY 3.0 / Public Domain)

| Clip key | Pair & Speakers | Channel / Author | Segment | License | Source URL |
|---|---|---|---|---|---|
| `tech-en-ja` | EN -> JA (F + M) | Chrome for Developers (Google) | `1:00-5:00` (240s) | CC-BY 3.0 | https://www.youtube.com/watch?v=9qen5CKjUe8 |
| `talk-ja-en` | JA -> EN (F + F) | Hoshiyumi Channel | `0:30-4:30` (240s) | CC-BY 3.0 | https://www.youtube.com/watch?v=0XuIyg2mi4E |
| `podcast-ko-ja` | KO -> JA (F + M) | Didi's Korean Culture Podcast | `1:00-5:00` (240s) | CC-BY 3.0 | https://www.youtube.com/watch?v=Ux-TMWnmntM |
| `interview-es-en` | ES -> EN (M + M) | Fernando Pena | `11:00-15:00` (240s) | CC-BY 3.0 | https://www.youtube.com/watch?v=iJ6oqlq95SU |
| `podcast-zh-ja` | ZH -> JA (M + ?) | Design Universe | `12:00-16:00` (240s) | CC-BY 3.0 | https://www.youtube.com/watch?v=38vcP5f_Y00 |
| `interview-fr-en` | FR -> EN (F + F) | CARLA POUR TOI | `3:00-7:00` (240s) | CC-BY 3.0 | https://www.youtube.com/watch?v=Nt7jR4D1ZWc |
| `interview-de-en` | DE -> EN (F + M) | Michael Meyen | `5:00-9:00` (240s) | CC-BY 3.0 | https://www.youtube.com/watch?v=hGzPiwEikW4 |
| `podcast-en-es` | EN -> ES (F + M) | Neal Brennan | `9:00-13:00` (240s) | CC-BY 3.0 | https://www.youtube.com/watch?v=VGP27emzlyU |
| `solo-en-ja` | EN -> JA (Solo F) | NASA Scientific Visualization Studio | `0:24-1:54` (90s) | Public Domain | https://commons.wikimedia.org/wiki/File:NASA_Interview_Opportunity-_Celebrate_our_Dynamic_Planet_with_a_NASA_Expert_this_Earth_Day_(SVS14327_-_Lesley_Ott_2023EarthDay_Interview).webm |

## About CROON & Privacy

CROON is a real-time video dubbing app for **iPhone, iPhone Duo, and iPad (iOS / iPadOS 26+)** for watching foreign videos in YouTube, Safari, TikTok, Netflix, and other apps without leaving your player (no MP4 export; some videos cannot be dubbed). It includes an always-free **Free model** (on-device voices in 40 languages, with a daily cap on free cloud translation that automatically falls back to on-device translation) and a **Premium model** (default `natural` voice, auto-detects 60 spoken languages and dubs into **113 languages and dialects**, some in beta).

CROON receives only playback audio while dubbing is turned on (never screen video or passwords). Saved transcript history is stored encrypted and deletable in-app; collected data is used to provide the service and improve service quality, and is not used to train our own AI models.

- App Store (iPhone, iPhone Duo, and iPad): https://apps.apple.com/app/apple-store/id6799599735?pt=129253757&ct=github-bench&mt=8
- Website: https://croon.tv/en/

## Multilingual Notes

- Russian (Русский): [docs/ru/iphone-youtube-safari-live-dubbing.md](docs/ru/iphone-youtube-safari-live-dubbing.md) / [Web page](https://croondottv.github.io/live-dubbing-benchmark/ru/)
- Vietnamese (Tiếng Việt): [docs/vi/iphone-youtube-safari-live-dubbing.md](docs/vi/iphone-youtube-safari-live-dubbing.md) / [Web page](https://croondottv.github.io/live-dubbing-benchmark/vi/)
