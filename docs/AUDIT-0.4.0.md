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

## Reproducible verification and production smoke test — 2026-12-22

- Exhaustive scan of 1,149 indexed forms and 1,827 individual selected
  candidate links: zero mapping mismatches or invalid artifacts; checked
  the new request JSON schema and npm package dry run (37 entries).
- [KotobaBridge CI](https://github.com/Worldsleaks/KotobaBridge/actions/runs/51015295433):
  44 tests, all passing on Node 18/20/22/24.
- [KanaForge CI](https://github.com/Worldsleaks/kanaforge/actions/runs/51015328156):
  52 tests, all passing on Node 18/22/24.
- [Hikari integration CI](https://github.com/Worldsleaks/hikari-academy/actions/runs/51015531920):
  90 Node tests, all passing; eight successful jobs including Chromium,
  WebKit and six historical PWA upgrade combinations.
- Hikari 3.2.0 production deployment verified READY, exact commit
  `9abc9c0ef3700ce588c043098301d409690cbc39`. Manifest contained 138 files
  checked against Git blob hashes. Preview passed before production.
- Live smoke test at https://hikari-academy.vercel.app/practice.html:
  served version 3.2.0; sample reading returned six matches, selecting
  これ offered three canonical demonstration-topic exercises, no horizontal
  overflow or application console errors observed. No exercise was started
  during this smoke test. Vercel error/fatal log query returned no groups in
  the short observation window; this is not long-term monitoring.
- Minor copy polish for singular selection remains (Spanish "1 fragmentos");
  no functional blocker was found in the live smoke test. No production
  runtime patch was warranted after deployment. Existing application
  security configuration is unchanged; this is a bounded regression audit,
  not a comprehensive third-party security or pedagogical certification.
