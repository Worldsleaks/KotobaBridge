# Deep scan 0.12.0 — consumer contract gate

Baseline 0.11.1 (4f51863e664cc77c612fd832b1702a219b4f2d94). New opt-in API only. No original text analysis, morphology, grammar, dialogue, native parser, curriculum mapping or wire payload format changed.

- Manifest tested against actual emitted schema versions for eight contracts, exact mapping and real handoff byte limit. Keep context version independent of the course version; detached outputs cannot mutate subsequent metadata. CLI rejects combined modes and emits no source text or learning history.
- Six schema scripts, including manifest positive/malformed cases; CJS/ESM parity, strict TypeScript consumer fixtures in CI, npm packaging dry-run. No runtime dependency.
- 124 Node tests. Direct pinned 0.11.1 differential: 1,152 inputs each for grammar v1, v2, dialogue and empty context (4,608 equal outside engine version); 11 actual explicit/empty handoffs equal. Retain the previous 0.11.0 patch differential circuit.
- Local native Godot 4.8 regression: 27 exact handoffs, 29 invalid files rejected, stress 8,192 candidates. Pinned CI 4.7.2 check retained.
- Plain descriptive metadata does not authenticate a build, establish runtime support or grant user authorization. Host compatibility checks and actual payload validation are separate. No real Hikari/Nihongo Life integration or language efficacy claims.
