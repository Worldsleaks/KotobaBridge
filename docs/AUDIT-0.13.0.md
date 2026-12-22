# KotobaBridge 0.13.0 — reader session audit

Baseline 0.12.1 (b63cd026e3c713713416fd8dfdfff53337babad0). One additive local reader adapter; no new inference, portable schema, licensing changes, or app changes.

- 129 Node tests, including exact session choice/span metadata, immutable detached views, stale/cross-session/copy rejection, UTF-8 snapshot, accessors, overlaps, existing text/result bounds and privacy of handoffs.
- 1,152 reader projections and 2,592 individual session choice handoffs matched 0.12.1 (engine version normalized in projection comparison). Pinned 0.12.1, 0.12.0 and 0.11.1 direct differential: 1,152 each grammar v1/v2, dialogue, context requests and 11 explicit/empty handoffs per baseline remained equal; 0.11.0 consolidation baseline retained prior abstentions.
- Six schema scripts and package dry-run passed; no new runtime dependencies. CommonJS/ESM and strict TypeScript fixtures included in CI.
- Headless Godot native adapter: 27 exact indexed handoffs, 29 invalid pack files rejected, stress pack 128 lines, 4,096 hints, 8,192 candidates. The game adapter is unchanged.
- Local boundary checks: 20,000 UTF-16 sparse passage succeeds, 2,500 dense units (500 linked choices) succeeds, excessive rich result fails closed. No performance guarantee. Sessions use object identity, not authentication or an authorization credential; host must keep text local, release stale references and validate its exact engine pin. No independent human linguistic validation or app deployment.
