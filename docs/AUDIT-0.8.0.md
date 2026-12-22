# KotobaBridge 0.8.0 — deep scan

Integration-only release: retain context v1, mapping v1, pack schema and
existing indexed lookup, authored lexicon and course IDs. Add a separate
minimal portable handoff rather than inserting identity or transport
fields into the older contract.

The host UUID v4 is opaque; validate exact lowercase form and timestamp
safe integer, no extra properties, no getters on JS metadata. Native
source must be game, reader API source must be reader. No-link,
overlapping and out-of-range selection fail closed; an explicit empty
selection yields a valid no-op handoff. The schema fixes the 13 mapping
concepts, exact limitations, selection-count relationship and version.
A handoff is not an authenticated message, diagnosis or learning grade.

97 Node tests, 27 exact Godot/JS context requests and 27 indexed native
handoffs (same payload except producer category), 7 rejected handoff
metadata/selection cases, 29 invalid pack files, bounded load stress,
schema/archive checks and package dry run. Godot 4.8 headless locally
and pinned 4.7.2 in CI. The synthetic fixture exercises wire parity,
not actual game UX or shared user synchronization. No Hikari or
Nihongo Life changes.

Reproduce: npm run check; bash test/godot-pack-smoke.sh;
bash test/godot-pack-load.sh; python test/check-handoff-schema.py;
prior schema/archive checks; npm pack --dry-run.
