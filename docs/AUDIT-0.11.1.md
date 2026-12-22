# Consolidation deep scan — 0.11.1

Baseline 0.11.0 (e1e5d0add2f9e2dc1a09d63fee078470015f0050). No new vocabulary, grammar frames, curriculum associations, handoff shape, persistent state or app changes.

## Reproduced defects and fixes

- A complete request frame was treated as a declarative subordinate clause (読んでくださいから / くださいが) and as the assertion preceding a linked connector. Requests no longer establish these assertions. Valid supported declarative reason → request remains recognized.
- Mixed punctuation (はい！？, はい。？, 駅はあそこです！？) could be classified as an affirmative or a location reply, and discourse connectors could follow an interrogative punctuation cluster. Inspect the complete boundary run, including whitespace, before the next content.
- Require explicit は on both sides of the strict location-topic exchange; additive も is not inferred as an equivalent topic. Legacy grammar v1 and v2 are left untouched.
- Tighten v1 dialogue shape: dependent て only as the left clause of a te-link; reject request assertions in other compound/reply positions and impossible adjacent exchange indices/counts. Schema remains v1 and does not verify semantics or all cross-field spans.

## Reproducible checks

- 122 local Node tests; four new groups, including 80 mixed-punctuation reply checks, 30 connector abstentions, literal topic checks and CJS/ESM self-reference/export parity.
- Pinned differential corpus: 1,152 cases each for grammar v1, grammar v2, and empty context requests (3,456 equal results except engine version); 1,081 unchanged dialogue results, 71 deliberately narrower abstentions. No new output class.
- All five JSON schema scripts, packaging dry-run, local Godot 4.8 native pack regression (27 exact handoffs, 29 invalid files, 8,192 stress candidates). Existing pinned CI Godot binary remains unchanged.
- Strict TypeScript ESM and CommonJS consumer fixtures added to Node 22 CI with pinned compiler 5.9.3; compiler unavailable locally. No runtime dependency introduced.
- Synthetic self-test only, not a human linguistic certification or a live Hikari/Nihongo Life integration.
