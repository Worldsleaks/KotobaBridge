# KotobaBridge 0.14.1 — editorial hardening
Baseline: 0.14.0, commit 4c2494839898d43dc988c01875cc58ae1707aa42.

## Findings and fixes
- Confirmation used two independent analyses: one to verify the pack digest and another to create the handoff. Project the selection from the single freshly regenerated trusted pack, using the same overlap and concept projection as reader context requests. Validate UUID/clock before rebuilding. Imported packet fields remain untrusted.
- JSON numeric lexemes such as 9007199254740991.1 and 1e-999 could round to accepted integers. The editorial CLI now permits only canonical nonnegative safe integer tokens. The direct JS API validates numbers as before; other wire parsers are deliberately unchanged.
- Exact engine/runtime digest binding still requires a new editorial selection after upgrade. No new mapping, candidate ranking, content or wire shape.

## Local validation
- Node 24: 137 tests passed, including one-build instrumentation, strict numeric input and mixed Unicode/multiple disjoint selections.
- Baseline parity: 243 packs and 810 linked handoffs; consumer and reader-session parity also checked.
- All existing JSON schema smoke tests; local Godot 4.8 smoke/load (27 indexed handoffs, 128-line stress pack) passed.
- CI compares immutable 0.14.0 baseline. Native remote CI pins its existing Godot version; local validation does not replace that run.
- No Studio integration, licensing decision, learner assessment or new content release.
