# Benchmark Methodology (2026-12-15)

## Research Question

Modern speech-to-speech (S2S) translation models such as **Gemini 4 Live Translate**, **GPT Realtime Translate**, and **Qwen 3.8 LiveTranslate** are primarily engineered for low-latency **one-on-one conversation** (a single speaker per audio stream). By contrast, watching real-world videos (dramas, podcasts, interviews, livestreams) requires translating **multi-speaker conversations** continuously without collapsing distinct speakers into one voice or drifting behind the video.

This benchmark asks a narrow, verifiable question:

> When the exact same real-time audio stream is fed to each live dubbing system, how do they behave on (a) 8 two-speaker conversations across 8 language pairs and speaker combinations, and (b) 1 single-speaker control clip?

We explicitly include the single-speaker control clip (`solo-en-ja`, NASA Public Domain) and objective latency metrics so that areas where end-to-end S2S models outperform CROON (median/p90 latency, first-voice latency, and single-speaker listenability) are clearly visible alongside multi-speaker performance.

## Systems Tested (Same Day: 2026-12-15)

All four systems received the exact same 16 kHz / 24 kHz mono real-time PCM stream on **2026-12-15** (one run per clip, zero manual editing or cherry-picking):

1. **CROON**: Production live dubbing pipeline as shipped in iOS 1.1.13 (iPhone, iPhone Duo, and iPad; auto-detects 60 spoken languages and dubs into 113 languages and dialects, some in beta), using the default **Natural** voice model in speaker-separated mode. Heard playback timing is simulated with the iOS playback controller code (`1.25x` fixed playback speed; `1.6x` for `EN -> ES` matching the app's reading-pace setting).
2. **Gemini 4 Live Translate** (`gemini-4-live-translate`): Gemini Live API (`v1beta` `BidiGenerateContent`), 16 kHz input / 24 kHz output, `echoTargetLanguage: false`, default instant voice replication, `contextWindowCompression` and `sessionResumption` enabled.
3. **GPT Realtime Translate** (`gpt-realtime-translate`): OpenAI Realtime Translations WebSocket, 24 kHz input/output, `gpt-4o-transcribe` input transcription, default output voice.
4. **Qwen 3.8 LiveTranslate** (`qwen3.8-livetranslate-flash-realtime`, International endpoint): 16 kHz input / 24 kHz output, `qwen3-asr-flash-realtime` input transcription, `enable_voice_clone: true` (`frequency: "always"`).

## Test Dataset (CC-BY 3.0 & Public Domain)

All 9 clips are first-party CC-BY 3.0 or Public Domain recordings so that both original and dubbed audio can be redistributed in this repository (`audio/excerpts/` and `audio/full/`). See [`sources/ATTRIBUTION.md`](./sources/ATTRIBUTION.md) and [`sources/clips.json`](./sources/clips.json) for exact URLs, authors, and timestamps.

- **8 two-speaker clips** (4 minutes each, 32 minutes total, 492 meaningful utterances): `tech-en-ja` (F+M), `talk-ja-en` (F+F), `podcast-ko-ja` (F+M), `interview-es-en` (M+M), `podcast-zh-ja` (M+?), `interview-fr-en` (F+F), `interview-de-en` (F+M), `podcast-en-es` (F+M).
- **1 single-speaker control clip** (90 seconds): `solo-en-ja` (NASA Public Domain, Female).

## Three-Layer Evaluation Protocol

### Layer 1: Playback-Aligned Timing, Drops, and Speaker Metrics (`data/20261215/` & `results.csv`)
All four systems are evaluated on the actual heard audio timeline (`timeline_heard.wav` for CROON via the iOS playback simulator; sequential 1x non-overlapping playback `timeline.wav` for rival APIs):

- **Time until translation starts playing (median & p90)**: Every dubbed track is re-transcribed and segmented into spoken phrases; each meaningful source utterance (excluding short fillers/backchannels, applied identically across all four systems) is semantically aligned to the phrase where its translation begins playing by an LLM (Claude Sonnet) following the shared rules in [`prompts/alignment_rules.md`](./prompts/alignment_rules.md). All 36 per-clip alignment files (`align_*.json`) are bundled under `data/20261215/clips/*/`. Latency is `heard_phrase_start - source_utterance_start`.
- **Dropped utterances**: Fraction of meaningful source utterances whose translation never played.
- **First voice & tail overrun**: First non-silent dubbed audio onset after source speech starts, and seconds of dubbed audio still playing after the source clip ends.
- **Latency drift**: Median lag in the final third minus median lag in the first third of each 4-minute clip.
- **Speaker separation & mix-ups (ECAPA-TDNN)**: Using `speechbrain/spkrec-ecapa-voxceleb` (`scripts/measure_objective.py`), we measure speaker mix-ups (`wrongShare`: fraction of utterances closer to the wrong speaker's reference embedding) and cosine similarity between the two dubbed speaker centroids (`betweenCos`, lower = better separation).
- **Target-language share**: Re-transcription check confirming 100% target-language output across all four systems.

### Layer 2: Direct Human Listening (`audio/excerpts/` & `audio/full/`)
Every clip includes the original track and all four dubbed mixes (`audio/excerpts/` for quick listening and `audio/full/` for complete 4-minute / 90-second tracks) so anyone can verify every score by ear.

### Layer 3: Blind Multimodal Audio Evaluation (`data/20261215/clips/*/blind/`)
- For each clip, the four dubbed outputs were anonymized into randomized IDs (`p1_cand_A..D`, shuffled per clip with seed `20261215`) and scored directly from audio by `gemini-4-hydrogen-medium` (1 pass per clip across 64 thirty-second windows for the 8 duo clips, plus the 90s solo clip) using [`prompts/blind_evaluation_prompt.txt`](./prompts/blind_evaluation_prompt.txt).
- Subscores cover overall listenability (1-5), speaker distinguishability (who is speaking), translation naturalness, conversational flow, voice closeness, per-utterance translation accuracy, and wrong-speaker / wrong-gender utterance count.

## Changes Since the 2026-12-03 Benchmark

The earlier 2026-12-03 run reported `Gemini 1.56s` vs `CROON 4.22s`. Re-auditing that script uncovered two measurement biases:
1. It counted the first non-silent audio chunk after source transcription as the translation start. Because Gemini outputs nearly continuous speech (85-90% voiced), it frequently matched the tail of the previous utterance's translation rather than the current utterance.
2. CROON was measured at Edge arrival time rather than app playback time.

The 2026-12-15 re-measurement fixes both by aligning every system's heard playback timeline on the exact same semantic utterance-to-phrase basis and doubles the two-speaker dataset from 4 clips (16 min) to 8 clips (32 min).

## Known Limitations

- **Author-run benchmark & reproducibility scope**: Conducted by the CROON developer. All 45 excerpt MP3s, 45 full-length MP3s, blind prompts, alignment rules (`prompts/alignment_rules.md`), 36 per-clip LLM alignment files (`align_*.json`), anonymization maps, raw per-clip JSON files, `results.csv`, and scripts for the 3 rival APIs (`scripts/run_rivals.mjs`) and ECAPA speaker analysis (`scripts/measure_objective.py`) are published here, and every metric where rivals beat CROON is disclosed upfront. CROON's production pipeline and the LLM alignment runner are not packaged as standalone runnable scripts.
- **Automated alignment and blind scoring**: Utterance-to-phrase alignment for lag and dropped utterances is performed by an LLM (Claude Sonnet) under identical rules across all 4 systems (`prompts/alignment_rules.md`, all 36 JSON outputs published for audit). Layer 3 blind listenability uses an audio-capable Gemini model (`gemini-4-hydrogen-medium`, same vendor as competitor Gemini 4) in a single pass per clip rather than a paid human MOS panel; variance across repeated passes was not measured.
- **Playback simulation scope**: CROON's heard timeline simulates the iOS playback controller at fixed `1.25x` (`1.6x` on `EN -> ES`), while rival APIs are played sequentially at `1x` without vendor-specific mobile client players.
- **Single run per clip**: Each system processed each clip once in real time on 2026-12-15. Live cloud APIs evolve over time.
