# KotobaBridge 0.14.0 — offline editorial boundary audit

Baseline 0.13.1 (e53b00bfa28373363671ad3aa117a4f3fe7a1d53).
One opt-in local adapter; no new lexical interpretations or mapping changes.

- 134 Node tests passed: exact original input and packet parity, ambiguity and unlinked refusal, Unicode/byte budgets, duplicate-safe CLI input, stale text/token/digest, explicit linked selections and minimal existing handoff.
- Pinned previous-version differential: 243 editorial bundles and 810 linked handoffs matched 0.13.1 (engine version normalized in pack); 1,152 reader projections and 2,592 single-choice flows matched; 1,152 each legacy grammar v1/v2, dialogue, empty context and 11 explicit/empty handoffs.
- Locally compared the private Studio 0.4.0 synthetic source and pinned pack fixture against the actual 0.13.0 and 0.14.0 builders: identical non-runtime/non-engine payload, four hints and five candidates. No Studio files or private fixture are redistributed, and Studio's strict 0.13.0 pin intentionally remains unchanged.
- Seven local schema scripts and package dry-run passed; new closed editorial schemas checked three actual packet/confirmation pairs and nine negatives. Strict TypeScript fixtures included in CI.
- Native Godot 4.8 tests passed: 27 JS/indexed handoffs, 29 invalid pack files refused and 128 lines/4,096 hints/8,192 candidates stress fixture. Existing game pack, Godot code, lexical mapping and v1 consumer manifest unchanged.
- SHA-256 is only deterministic correlation of the regenerated packet, not identity/authentication. A trusted host must supply its true current source and confirm actual selection. No real Studio migration, user approval of content, licensed corpus, independent linguistic review, learner trial or deployment.
