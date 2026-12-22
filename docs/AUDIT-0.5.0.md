# Deep scan 0.5.0 — 2026-12-22

## Scope and changes

Independent reader engine only; old lexicons, morphology rules, course mapping,
context request, dictionary importer and learner interfaces unchanged. Existing
clients must explicitly opt in; no Hikari deployment, game integration or
learner data modification. New code accepts plain text only.

## Pre-publication fixes

- Reject non-plain reader options/selection records, sparse arrays, out-of-range
  indices, duplicates, overlaps and conflicting CLI modes; do not silently
  default malformed options. Preserve complete ambiguity lists.
- Strict byte decoding and UTF-16 checks: invalid UTF-8, lone surrogates, BOM,
  CRLF, emoji, supplementary kanji, half-width and combining forms included
  in fixtures. Never normalize original spans or interpret injected markup.
- Enforce existing rich result budgets, explicit selection count, byte and
  source-unit bounds. No automatically annotated overlapping or kana-only spans.
- Return fresh outputs; no learner event, dictionary expansion, scheduling or
  grading. Document source rendering as text and invalidate selections on edit.

## Local evidence

- Node 24.24.0: 50/50 tests, including 6 new grouped reader tests and 120 seeded
  mixed Unicode samples in two modes (240 lossless partition checks).
- 300 direct comparisons against 0.4.0 (v1/rich/course across 100 samples) identical
  after masking only `engineVersion`; exact mapping and sample context request
  unchanged. Existing golden/schema/CLI tests also passed.
- Reader v1 schema and nested references validated locally with Python
  jsonschema 4.26.0 (no runtime dependency). npm pack includes reader code,
  declarations and schema. Godot 4.8 legacy adapter: 2 valid / 4 rejected.
- Node 18/20/22/24 CI is the additional release gate. Physical iPad/device
  accessibility and native-speaker review have not been performed. Single
  lexicon candidate is not synonymous with a linguistically correct reading;
  external-dictionary reader and OCR remain intentionally deferred.

## Follow-up cross-project scan

After the initial 4/4 Node CI matrix, review of the consumer contract exposed
an edge case in programmatic (non-JSON) inputs: a custom array iterator or
property getter could bypass a simple length check; a shadowed typed-array
byte length could bypass the pre-decode budget. Reader selection/options now
snapshot bounded own enumerable data properties without invoking custom
iterators/getters; actual typed-array type and byte length use intrinsic
accessors. New regression group: 51/51 tests locally. No changes to the
legacy APIs or the request mapping.
