# KotobaBridge 0.12.1 — consolidation audit

Scope: strict manifest wire import, no changes to linguistic inference, curriculum mapping, game adapter or practice handoff schema.

- 126 Node tests passed (including Unicode/JSON ambiguity, duplicate decoded fields, strict schema shape, bounded input, version preservation, ESM/CJS parity).
- Direct differential against 0.12.0 and 0.11.1: each 1,152 grammar-v1, grammar-v2, dialogue and context vectors plus 11 explicit/empty handoffs; no behavioral drift. The 0.11.0 consolidation baseline retained prior conservative dialogue abstentions.
- Six schema checks passed, including original manifest schema and actual wire contracts; package dry-run passed.
- Native Godot 4.8 headless checks passed: 27 exact indexed handoffs, 29 invalid pack files rejected, stress pack 128 lines / 4,096 hints / 8,192 candidates. These are isolated adapter tests, not game runtime tests.
- New TypeScript positive/negative fixtures and pinned previous-commit differential are configured in CI; the local environment does not have the TypeScript compiler available.
- No new dependencies, no new data fields, no automatic learning credit. A valid parsed manifest is not an authenticated artifact or a compatible runtime; the host must verify its pin, separately negotiate features and authorize data access.
