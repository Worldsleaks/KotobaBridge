# Discourse uncertainty audit — 2026-12-23
Reproduce: `npm run check`, `python test/build-discourse-schema.py --check`,
`python test/check-discourse-schema.py`, `node test/discourse-parity.cjs <0.25.0>`.
- Reviewed 12 initial pairs and six explicit contrasts. One ambiguous pair
  retains two antecedents; no forced guess. Offsets verified with supplementary
  Unicode preceding the reference.
- Reproduced three false positives: mixed punctuation between sentences,
  an ignored question prefix in the following turn and a detached trailing
  question mark. Inspect the complete boundary and punctuation run.
- 84 initial near-match mutations and 144 additional punctuation mutations;
  256 exact differential passages outside reviewed changes. Six schema
  corruptions rejected. Prior analyses and handoff contracts stay unchanged.
- Exact authored coverage only; native review and real conversational corpus
  validation remain necessary. No inferred truth or automatic assessment credit.
