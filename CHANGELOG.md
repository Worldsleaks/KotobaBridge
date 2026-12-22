# Changelog

## 0.1.0 — 2026-12-22

Initial independent JavaScript library and CLI.

- Exact original-source segments, UTF-16 and code-point offsets.
- 57 authored entries / 51 lexical sense IDs, candidate-only readings and Spanish glosses.
- Explicit optional profile with non-overlapping known and learning ID sets.
- JSON schemas v1, ESM/CommonJS, TypeScript declaration and offline Godot interchange example.
- Bounded UTF-8 input; no network, storage or implicit cross-application updates.
- Local tests cover Unicode, ambiguity, invalid inputs, profile validation and example interchange.

Limitations: segmentation is runtime-dependent; lexicon is intentionally small.
Godot 4.8 independent adapter smoke passed (2 valid, 4 rejected).
No morphological disambiguation, OCR, browser deployment, real app integration,
teacher review, or JLPT level measurement in this release.
