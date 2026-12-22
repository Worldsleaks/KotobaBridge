# KotobaBridge 0.6.1 — focused subtitle quality scan

## Compatibility and lexical precision
- Retain strict default and track/cue schema v1. Explicit common mode adds
  increasing SRT counters and bounded WebVTT positioning settings; reject
  duplicates, malformed values, regions, markup, unsupported metadata and
  invalid input instead of guessing. Preserve exact payloads, identifiers
  and time intervals. No rendering, conversion or automatic network access.
- Twelve authored sense IDs: ten expressions (polite apologies, gratitude,
  greeting, short replies, request expressions and home greetings), library
  and music; append selected kana aliases. 286 records, 197 IDs, 1,119 lookup
  forms, 1,174 candidates. Spanish glosses independently written.
- References: [Japan Foundation Irodori Starter L1](https://www.irodori.jpf.go.jp/assets/data/starter/pdf/X_L01.pdf#page=8)
  for gratitude/apology contexts, [W3C WebVTT settings](https://www.w3.org/TR/webvtt/#webvtt-cue-settings)
  for presentation settings. Original learning examples, no external subtitle
  files bundled. No human linguistic certification.

## Deep scan and hotfixes
- Actual prior result: ありがとうございます contained a lexical います
  candidate, and お願いします contained します. Those candidates cannot
  safely justify a grammar request inside a recognized formula. Suppress
  only strictly contained course hints within exact authored formula spans;
  keep rich candidates, spans and ambiguity. Genuine preceding/following
  associations remain available; mapping v1 and context envelope unchanged.
- Limit timing-line and settings lengths before regex/token processing.
  Test a hostile long separator and out-of-range or duplicate settings.
- Full nested schema validation accepts matching authored-2, authored-3,
  authored-4 source identities, rejects mismatches. Frozen rich fixture
  compares every field except engine and authored source version metadata.
- 88 Node tests, eight nested schema outputs (strict/common SRT/VTT track and
  cue), 3 offline archive verifier checks, native headless Godot interchange
  smoke. See CI for runtime matrix and separate pinned Spanish JMdict smoke.

Open limitations: exact ICU token-boundary matching still misses some
legitimate words/readings and can expose overlapping lexical submatches;
no contextual disambiguation or complete SRT/WebVTT implementation. No
representative external subtitle corpus or native device UX testing.
