# Validation and limits

Run `npm run check` (no third-party runtime dependencies). CI is configured to
exercise Node 18, 20, 22 and 24, as well as a package inventory check; a workflow
configuration alone is not a passed CI run. Local tests use the available Node
runtime. The fixture is a simple authored sentence, not a standardized corpus.

Local checks: 17 Node 24 tests passed; the two JSON Schema documents and fixtures
were validated using a Draft 2020-12 validator. The npm tarball was installed
offline in a temporary consumer and exercised through both module entry points
and the CLI. The optional `bash test/godot-smoke.sh` (Godot 4 required) passed
with Godot 4.8: two valid fixtures, including supplementary-plane characters,
accepted, four malformed/unsupported/missing cases rejected. This is not a
Nihongo Life integration test. TypeScript declarations are provided but have
not been compiled with TypeScript in this workspace.

Tests cover exact reconstruction and dual Unicode offsets, Japanese demo tokens,
half-width normalization, mixed scripts, combining marks, emoji, unknown and
ambiguous seed entries, profile validation, resource limits, CLI behavior and
an example interchange fixture. Property checks generate deterministic mixed
Unicode strings. The fixture intentionally uses stable simple boundaries;
other segmentation can change across platform releases.

Lexicon observations are tentative. No morphological analysis, context-sensitive
grammar detection, reading disambiguation, professional linguistic validation,
OCR, copyrighted dictionary data or standardized proficiency assessment exists
in 0.1.0. The sample lexicon is authored as a small initial teaching aid. The
input limit is a safety bound, not a performance or memory guarantee.
