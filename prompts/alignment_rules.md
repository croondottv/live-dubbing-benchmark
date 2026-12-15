# Utterance-to-Dub Phrase Alignment Rules (2026-12-15, Shared Across All 4 Systems)

Input `align_in_<method>.json`:
- `source`: Source utterances (`i`, speech start timestamp `t` in seconds, speaker label `who`, original `text`), mechanically segmented from the reference source transcript.
- `dub`: Heard dubbed phrases (`j`, playback start timestamp `t` in seconds, translated `text`), transcribed from each system's heard audio timeline.

Task: For each source utterance `i`, choose the single dubbed phrase `j` where the translation of that utterance begins playing.

1. Match by meaning. Timestamps may be used as a hint, but never assign a nearby phrase purely by timestamp when no translation exists.
2. When an utterance's translation spans multiple dubbed phrases, pick the first phrase. When multiple source utterances are merged into one dubbed phrase, they may share the same `j`.
3. When the opening part of an utterance was dropped and only the latter half was translated, assign the phrase where that translated portion begins (`partial: true`).
4. When no translation exists anywhere in the dub track, set `j: null`.
5. Pure backchannels, hesitations, or incomplete fragments (e.g., "Mm-hm.", "Huh?", "but like...", "etto") are tagged `kind: "filler"`. All other utterances are tagged `kind: "content"`. Fillers still receive `j` if translated, and are excluded identically across all 4 systems when computing content lag and drop rate.
6. Automated re-transcription of dubbed audio can contain phonetic mishearings (e.g., "SVG" -> "SBG"). Accept close phonetic matches as valid translations.
7. Phrases that merely echo the source language untranslated do not count as translations.
8. Record a short `note` whenever a case is ambiguous rather than guessing silently.

Output `align_<method>.json`:
```json
{"method": "<method>", "pairs": [{"i": 0, "j": 2, "kind": "content", "partial": false, "note": ""}]}
```
`pairs` lists every `i` from `source` once in order.
