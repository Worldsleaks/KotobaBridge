# 0.3.0 deep scan

- Compatibility: retain v1/v2 payloads, legacy profile behavior, CLI defaults
  and external dictionary path. New CLI mode rejects conflicting options.
- Conservative mapping: only explicit authored candidates and classified
  forms; no context inferred from isolated particles, no choice between
  alternatives, no inference from unmatched text.
- Integrity: candidate indices checked in tests, fresh mutable results,
  bounded legacy analysis and rich limits inherited, independent mapping version.
- Privacy: no exposure, answer, review, persistence, network call or automatic
  sense selection in the course bridge.
- Cross-project: integration tests compare the inventory against the actual
  KanaForge curriculum and aggregate evidence from canonical events.
- Outstanding: independently reviewed linguistic mapping, authentic upstream
  dictionary import, Godot integration and physical iPad testing.

## Executed checks

- 41 Node tests, including additive API and CLI regression; four CI jobs (Node 18, 20, 22 and 24) passed.
- Exhaustive scan of 1,149 authored and generated form records: zero invalid candidate references or source spans, all 13 mapped course topics observed.
- JSON Schema draft 2020-12 validation of a real course result and package dry run passed.
- The KanaForge adapter was hardened in 0.22.1 to reject sparse arrays; its 50 tests and the three-node CI matrix passed. Hikari's pinned runtime files were verified against the upstream Git blob hashes.
