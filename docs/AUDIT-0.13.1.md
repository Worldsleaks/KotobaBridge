# KotobaBridge 0.13.1 — reader lifecycle audit

Baseline 0.13.0 (3035957497eed775c8ae8271e253f0e5ed2f3d22).

- 131 local Node tests: cancellation (including retained callbacks and empty selections), independent sessions, 100 repeated 12-handle annotations/handoffs, immutable course reuse and existing stale/copied/overlap/bounds checks.
- Pinned 0.13.0 differential: 1,152 reader projections and 2,592 individual choices/annotations/handoffs unchanged (engine version normalized); 1,152 inputs each for grammar v1/v2, dialogue, empty context and 11 explicit/empty handoffs unchanged. No dictionary, mapping, wire schema or Godot adapter changes.
- Six local schema scripts and package dry-run passed. Strict ESM/CJS TypeScript fixture extended; compilation remains a CI check.
- Godot 4.8 headless checks passed: 27 indexed native handoffs match JS, 29 invalid pack files refused and 128 lines/4,096 hints/8,192 candidates stress fixture passed.
- Closing is explicit, synchronous and idempotent. It prevents later local use but cannot erase already returned frozen data, revoke portable handoffs, or cancel external host operations. No production host acceptance, human linguistic review, or deployment; hosts still own lifecycle, trust and consent.
