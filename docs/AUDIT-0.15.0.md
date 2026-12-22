# KotobaBridge 0.15.0 — bounded editorial passages

Baseline: 0.14.1 (bc690fc18c03094be09906e507d09ff6244577b4).

## Design and verification
- Separate passage v1 contract; exact speaker, line identity, ordering and
  original text bound with domain-separated digest over the trusted pack,
  conservative dialogue analysis and descriptive review counters.
- Explicit linked choices only; shared projection checks overlap within each
  original line. A candidate at the same local offset in a different turn
  is not a duplicate. Imported packet mutations, stale digests, unknown IDs,
  malformed JSON/Unicode, noncanonical numbers and bad metadata are refused.
- Node 24: 141 tests passed. 162 synthetic passage packets and confirmations,
  576 selected candidate pairs compared against independent per-line baseline
  mapping and exact prior game-pack/dialogue output (engine metadata excepted).
- Existing consumer parity (1,152 each grammar v1/v2 and dialogue cases),
  reader-session parity (2,592 individual choices), editorial parity
  (243 packets and 810 linked handoffs), all schema smoke checks, local Godot
  4.8 native smoke/load and npm pack dry-run passed.
- New schemas generated from existing pack/dialogue shapes; positive/negative
  schema tests, CJS/ESM types and CI prior-commit pin. Local TypeScript compiler
  not available; the existing Node 22 CI compile job covers the new consumers.
- No corpus imported from Studio, language quality claim, automatic sense
  selection, new concept mapping, learner event or application migration.
