# 0.24.1 uncertainty audit — 2026-12-23
Reproduction: `npm run check`, `python test/build-hypotheses-schema.py --check`,
`python test/check-hypotheses-schema.py`, `node test/hypotheses-parity.cjs <0.24.0>`.
- Reviewed 10 ambiguous examples, 6 explicit controls and inherited 62 scope surfaces.
- Found detached question punctuation (e.g. LF + ？) could retain an assertion-like
  annotation. Extend only the new report's conservative trailing-punctuation check.
- 390 orphan punctuation mutations, 112 malformed/nested/question variants across
  ambiguous and contrast surfaces; 256 exact differential passages outside corrections.
- Validate unique alternatives, cardinality, exact span and attachment constraints;
  no ranking, probability or claimed exhaustive interpretation. Six schema corruptions.
- No native-speaker panel or naturalistic corpus validation; no automatic learning
  handoff, causal assertion or modification of legacy interfaces.
