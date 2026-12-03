# Live Multi-Speaker Video Dubbing Benchmark (2026-12)

Single-pass audio benchmark comparing four real-time video dubbing systems on **4 public two-speaker YouTube videos** (31 minutes total, 59 30-second evaluation windows, 273 to 280 spoken lines across 4 language pairs):

- **CROON** (iOS real-time video dubbing app; measured 2026-11-29 in production settings)
- **Gemini 4 Live Translate** (released 2026-12-02; measured 2026-12-03)
- **GPT Realtime Translate** (measured 2026-11-29)
- **Qwen 3.8 LiveTranslate** (measured 2026-11-29)
- *(Reference: Gemini 3.5 Live, measured 2026-11-29, included in `results.csv`)*

Summary charts and FAQ are hosted at [croon.tv/en/benchmark](https://croon.tv/en/benchmark). *(Note: copyrighted source YouTube clips and dubbed audio files are not redistributed in this repository; public YouTube video IDs and exact timestamps are listed below.)*

*Disclosure: This benchmark was run and published by the developer of [CROON](https://croon.tv/en/). All source YouTube video IDs, time ranges, scoring rubric, raw scores, and CROON's own observed failure modes are documented below so the evaluation scope and limitations are transparent.*

## Why we ran this benchmark

Most live-translation demos test one clean voice speaking into a microphone. Real YouTube videos, podcasts, interviews, and livestreams usually have **two or more people interrupting each other** over background sound.

When a single-voice speech-to-speech model dubs a two-speaker conversation, two failure modes show up quickly:

1. **Speaker collapse**: both speakers get read in the same voice (or randomly flip gender mid-dialogue), so listeners lose track of who is talking.
2. **Latency drift**: translation output gradually falls behind the video until dubbed audio runs 1 to 2+ minutes past the end of the clip.

We wanted an apples-to-apples test on 4 full-length two-speaker conversations spanning 4 different language pairs and speaker-gender combinations.

## Test clips (31 minutes total)

| Clip key | Source YouTube video | Language pair | Evaluated range | Duration | Speakers |
|---|---|---|---|---:|---|
| `film` | The Break-Up (`xj7sYdMEKec`) | English -> Japanese | `0:04` to `4:21` | 257 s | Female + Male |
| `talk` | YOU x Kayoko Okubo (`zJ8Jfx_GzbY`) | Japanese -> English | `0:30` to `9:30` | 540 s | Female + Female |
| `variety` | Lee Young-ji x Jin (`wlmKkCKu7H4`) | Korean -> Japanese | `4:30` to `13:30` | 540 s | Female + Male |
| `sports` | Casillas x Pique (`1zX4BJDAJsc`) | Spanish -> English | `1:00` to `10:00` | 540 s | Male + Male |

## Overall results (4-clip average / total)

All systems received the exact same single-pass audio stream. Dubbed output was mixed over the original audio at `-18 dB` and evaluated blind across 59 30-second windows and 273 to 280 speaker utterances (1 to 5 scale, higher is better except speaker mix-ups).

| Metric | CROON | Gemini 4 Live Translate | GPT Realtime | Qwen 3.8 LiveTranslate | Ref: Gemini 3.5 |
|---|---:|---:|---:|---:|---:|
| **Listenability (1 to 5)** | **4.22** | 2.39 | 1.97 | 1.54 | 1.63 |
| **Voice similarity (1 to 5)** | **3.83** | 2.11 | 2.00 | 2.72 | 1.51 |
| **Translation accuracy (1 to 5)** | **4.69** | 4.39 | 4.09 | 4.55 | 3.93 |
| **Continuity / flow (1 to 5)** | **4.83** | 2.83 | 2.41 | 1.22 | 2.83 |
| **Wrong-speaker utterances (lower is better)** | **2 / 280** | 132 / 276 | 63 / 273 | 48 / 273 | 71 / 276 |

Full per-clip rows are in [`results.csv`](./results.csv).

## Per-clip highlights

- **`film` (`en -> ja`, 257 s, F+M)**: CROON scored `4.12` listenability (`0` wrong-speaker lines). Gemini 4 (`2.00`) read both male and female lines in one male voice for most of `50s to 225s` (`16` wrong-speaker lines). GPT Realtime (`1.38`) collapsed both speakers into one rushed female voice with severe distortion in emotional scenes. Qwen 3.8 (`1.50`) drifted to 2+ minutes behind the video by the end.
- **`talk` (`ja -> en`, 540 s, F+F)**: CROON scored `4.18` listenability (`1` wrong-speaker line). Gemini 4 (`2.24`, `49` wrong-speaker lines) read both women in a single female voice throughout, making banter hard to follow. Qwen 3.8 (`1.24`) accumulated 2m40s+ latency drift.
- **`variety` (`ko -> ja`, 540 s, F+M)**: CROON scored `4.06` listenability (`1` wrong-speaker line). Gemini 4 (`1.94`, `60` wrong-speaker lines) read both the female host and male guest in one female voice. GPT Realtime (`1.47`) flipped the female host to a male voice across more than half of the windows.
- **`sports` (`es -> en`, 540 s, M+M)**: CROON scored `4.47` listenability (`0` wrong-speaker lines). Gemini 4 (`3.18`) kept latency tight and translation clear (`4.32`), but used one identical male voice for both speakers plus mid-roll ad reads.

## Where CROON itself failed (honest limitations)

We documented every recurring failure mode observed in CROON's own outputs:

1. **Pronoun / register drift in `film` (`en -> ja`)**: In 6 of 19 lines for the female character during an argument, Japanese output slipped into masculine first-person register (`ore` / rough endings) when speaker-gender hints were omitted from translation context.
2. **Omitted-subject mix-ups in `talk` (`ja -> en`)**: Japanese frequently omits `I` and `you`; CROON occasionally inverted them in rapid banter and had a few literal mistranslations on idiomatic expressions.
3. **First ~40-second warm-up switch (`variety` & `sports`)**: While CROON is still collecting enough clean speech to lock in each speaker's voice, a speaker can briefly transition from an initial placeholder voice to their matched voice (for example `41s to 59s` in `variety` and `31s to 45s` in `sports`).
4. **Methodology caveats**:
   - Provisional single-pass measurement (one run per clip per system, no multi-seed averaging).
   - CROON, GPT Realtime, Qwen 3.8, and Gemini 3.5 were run on `2026-11-29`; Gemini 4 Live Translate was run on `2026-12-03` on the exact same 4 clips and rubric.
   - Scores were assigned blind by an automated multimodal audio judge (Gemini 4 Neon high) over `-18 dB` mixed 30-second windows, not a large human MOS panel. Because the source videos are third-party copyrighted YouTube clips, raw dubbed audio is not bundled here; adding anonymized human listening tests and reproducible evaluation scripts is planned as the next step.

## Files

- `results.csv`: Per-clip and aggregate scores for all 5 tested systems across all 4 clips.

## Links

- Benchmark summary page: [https://croon.tv/en/benchmark](https://croon.tv/en/benchmark)
- CROON overview: [https://croon.tv/en/](https://croon.tv/en/)
- App Store (iOS 26+): [https://apps.apple.com/app/id6799599735](https://apps.apple.com/app/id6799599735)
