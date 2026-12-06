# Evaluation Methodology (2026-12-03)

## Problem Statement & Fair Framing

Modern speech-to-speech (S2S) translation models such as **Gemini 4 Live Translate** and **GPT Realtime Translate** are primarily engineered for low-latency **one-on-one conversation** (single speaker per audio stream). By contrast, watching real-world videos (podcasts, tech talks, interviews, livestreams) requires translating **multi-speaker conversations** continuously without collapsing voices into one narrator or drifting behind the video.

This benchmark asks a narrow, verifiable question:

> When the exact same real-time audio stream is fed to each live translation system, how do they behave on (a) two-speaker conversations across 4 language pairs and gender combinations, and (b) a single-speaker control clip?

We explicitly include the single-speaker control clip (`solo-en-ja`, NASA Public Domain) and objective latency metrics so that areas where end-to-end S2S models outperform CROON (first-audio latency and single-speaker responsiveness) are clearly visible alongside multi-speaker performance.

## Systems Tested (Same Day: 2026-12-03)

All four systems received the exact same 16 kHz / 24 kHz mono real-time PCM stream on **2026-12-03**, with zero manual editing or retries:

1. **CROON**: Production live dubbing pipeline as shipped in the iOS app (iPhone, iPhone Duo, and iPad; auto-detects 60 spoken languages / dubs into 82 languages), using the **Natural** voice model in speaker-separated mode.
2. **Gemini 4 Live Translate** (`gemini-4-live-translate`): Gemini Live API (`v1beta` `BidiGenerateContent`), 16 kHz input / 24 kHz output, `echoTargetLanguage: false`, default instant voice replication, `contextWindowCompression` and `sessionResumption` enabled.
3. **GPT Realtime Translate** (`gpt-realtime-translate`): OpenAI Realtime Translations WebSocket, 24 kHz input/output, `gpt-4o-transcribe` input transcription, default output voice.
4. **Qwen 3.8 LiveTranslate** (`qwen3.8-livetranslate-flash-realtime`, International endpoint): 16 kHz input / 24 kHz output, `qwen3-asr-flash-realtime` input transcription, `enable_voice_clone: true` (`frequency: "always"`).

## Test Dataset (CC-BY 3.0 & Public Domain)

All 5 clips are first-party CC-BY 3.0 or Public Domain recordings so that both original and dubbed audio can be redistributed in this repository (`audio/excerpts/` and `audio/full/`). See `sources/ATTRIBUTION.md` and `sources/clips.json` for exact URLs, authors, and timestamps.

- 4 two-speaker clips (4 minutes each, 16 minutes total): `tech-en-ja` (F+M), `talk-ja-en` (F+F), `podcast-ko-ja` (F+M), `interview-es-en` (M+M).
- 1 single-speaker control clip (90 seconds): `solo-en-ja` (NASA Public Domain, Female).

## Three-Layer Evaluation Protocol

### Layer 1: Deterministic Objective Metrics (`data/objective/`)
- **TTFA (Time to First Audio)**: Seconds from first source speech onset to first non-silent dubbed audio chunk (silence filtered at RMS >= 250 on 16-bit PCM).
- **Head-to-Voice p50 Latency**: Median delay from source turn start to first translated audio chunk for that turn.
- **Tail Overrun (Drift)**: Seconds of dubbed audio still playing after the source clip finishes at 1x real-time playback.
- **Speaker Separation & Voice Similarity (ECAPA-TDNN)**: Cosine similarity between dubbed segments and original speaker reference embeddings (`ownCos`, higher is better), cosine similarity between the two dubbed speaker centroids (`betweenCos`, lower means better separation), and fraction of utterances closer to the wrong speaker's reference (`wrongShare`, lower is better). Reproducible locally via `scripts/measure_objective.py` using `speechbrain/spkrec-ecapa-voxceleb`.
- **Target-Language Intelligibility Recheck**: All 20 dubbed audio tracks were re-transcribed to verify 100% target-language output and mean recognition confidence (0.958 to 0.993 across all 20 tracks).

### Layer 2: Direct Human Listening (`audio/excerpts/` & `audio/full/`)
Every clip includes original audio and all 4 dubbed mixes (`-18 dB` original bed + dubbed track, matching live viewing) so any reader can verify scores directly with their own ears. We also include explicit excerpts of CROON's own warm-up failures (`croon_failure_warmup_*.mp3`).

### Layer 3: Blind 3-Pass Multimodal Audio Evaluation (`data/blind_judge/`)
- For each clip, the 4 dubbed outputs were anonymized into random IDs (`p{1..3}_cand_{A..D}`) with shuffled presentation order across **3 independent passes** (60 blind evaluations total, seed `20261203`).
- Each independent evaluator instance received the original audio, the anonymized `-18 dB` dubbed mix, the isolated dubbed track, and reference source turns, using the exact prompt in `prompts/blind_evaluation_prompt.txt`.
- **Full vs. Steady-State Reporting**: Both full-clip scores (0s to end, including warm-up) and steady-state scores (after each speaker accumulates 5s of speech plus 20s margin) are reported side by side.

## Known Limitations

- **Author-run benchmark**: This evaluation was conducted by the CROON team. We mitigate bias by bundling all raw audio, blind prompts, anonymization maps, and all 60 raw JSON score files, and by highlighting every metric where other systems win or where CROON fails.
- **Automated blind judge**: Layer 3 uses an automated multimodal audio model (3 shuffled passes per clip) rather than a paid human MOS panel; however, Layer 1 physical metrics (ECAPA, F0, latency) and Layer 2 bundled audio independently corroborate the findings.
- **Single streaming run per clip**: Each system processed each clip once in real time on 2026-12-03. Live API behavior may change over time as providers update models.
