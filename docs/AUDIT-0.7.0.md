# KotobaBridge 0.7.0 — native pack deep scan

- 92 Node tests, complete prior v1/rich/course/reader/subtitle checks,
  original pack/source JSON Schema validation, four strict/common subtitle
  schema pairs and 3 offline archive verifier tests.
- Original 7-line demo preserves Unicode supplementary code points,
  combining marks, CRLF, ambiguity, overlap and fixed-expression exclusion.
  Game candidate projection exactly matches original authored rich analysis
  and course links; no source or learner data leaks into context envelopes.
- Native Godot 4.8 smoke: valid pack loaded, **16 exact JavaScript context
  envelopes**, 18 invalid/missing files, 5 unsafe paths and 5 invalid
  selections/IDs rejected. Detached line cannot modify pack. Legacy Godot
  v1 smoke retained. Dedicated CI downloads official Godot 4.7.2 archive,
  pinned size/digest from the
  [official release API](https://api.github.com/repos/godotengine/godot-builds/releases/tags/4.7.2-stable),
  before executing native tests.
- Hotfixes: check lengths before Unicode scanning, exact ASCII lexical
  identifier grammar and resource paths, independent code-point/UTF-16
  prefix validation and structural/overlap/candidate/count checks.
  Godot parses JSON numbers as float: compare integer-valued counts as
  integers in the cross-engine fixture (no change to request shape).
  Native UTF-8 round trip rejects overlong byte sequences.
- No changes to v1/v2 analysis schemas, authored lexicon (286 records,
  197 IDs), course mapping v1, old reader/subtitle APIs, Hikari, or
  Nihongo Life. No runtime Godot Node subprocess, no new dependencies.

Remaining: real in-game controls, exported project resource filters,
Windows/device validation, broader dialogue corpus and independent
linguistic review. This is native integration infrastructure, not an
actual gameplay integration, full JSON security sandbox, or proficiency
assessment.
