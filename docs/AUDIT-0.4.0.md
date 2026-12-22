# 0.4.0 deep scan

- Compatibility: v1 segmentation, rich v2 and course v1 retained; new additive
  API, schema, package export, CJS and ESM and TypeScript declarations.
- Bounds: inherit original Unicode and result limits, at most twelve choices;
  reject sparse, malformed, duplicate, overlapping or unlinked selections.
- Data minimization: context request contains no raw passage, indices, spans,
  lexical IDs or learner history; no network, storage or implicit credit.
- Selection: canonical active targets only, explicit concepts, due/new and
  reservation checks, no early reviews; stale preview requires confirmation.
- User-facing: source text rendered with textContent, explicit selection,
  clearing and local-only input; no changes to Supabase or event schema.
- Tests: local 44-node-test suite and new independent request validation,
  planner unit tests and Hikari real-engine integration; browser and CI checks
  are gated before production deployment.
- Limits: no independent linguistic assessment or arbitrary-context transfer
  measurement; no physical iPad or native game test.
