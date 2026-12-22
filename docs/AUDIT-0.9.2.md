# Deep scan 0.9.2 — reviewed grammar and delimiter hardening

## Findings and hotfixes

The 0.9.1 scanner recognized a complete interior clause after sentence
punctuation in half-width Japanese brackets, full-width square brackets,
curly single quotes and double-prime quotes; an escaped double quote could
also expose an interior clause and suppress the later legitimate sentence.
Reproduced against 0.9.1 before fixing. Recognize additional paired and
symmetric delimiters, including the alternate double-prime closer; track
ASCII backslash parity in linear time within scope. Preserve the existing
input, role, search and clause budgets and original offsets. A malformed
scope intentionally errs toward abstention. This is a conservative teaching
view, not semantic analysis, comprehensive quotation parsing or proof of
Japanese correctness.

## Verification

- 109 passing Node tests under Node 24, including 27 newly reviewed
  original everyday positives across all 11 frames, 14 abstentions,
  432 balanced and 432 unclosed typography/scope variants, escape parity,
  malformed nesting and exact UTF-16/code-point spans. Historical tests
  remain, including 216 generated 0.9.1 quotation cases.
- Actual subtitle, game-pack, handoff and grammar JSON schema checks passed;
  npm package dry-run passed.
- Godot 4.8 headless: 27 exact indexed native/JS handoffs, rejected
  invalid metadata/selection and 29 invalid pack files; maximum-budget
  128-line/4096-hint/8192-candidate pack, 128 indexed lookups, isolation and
  five legacy parity checks passed. CI retains pinned Godot 4.7.2.
- Lexicon, course mapping, schema, native code and learning handoff contracts
  are unchanged. No game, academy, database or deployment changes.

The synthetic examples are editorial review, not independent linguistic
certification. No new upstream dictionary import was performed locally;
the existing pinned upstream snapshot CI remains in place.
