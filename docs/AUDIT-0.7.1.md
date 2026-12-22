# KotobaBridge 0.7.1 — deep scan

## Findings and hotfixes

Godot JSON parsing is permissive: syntax and duplicate object keys may
be accepted/collapsed before structural validation can inspect them.
The loader now performs a bounded strict wire-format preflight, preserving
valid JSON whitespace and escaped keys/Unicode. It rejects duplicate decoded
keys, malformed escapes, raw controls, lone surrogate escapes, trailing
commas, leading-zero numbers, extra documents and excessive depth.
Object members, encoded key lengths and array counts are bounded before
the main parser. The source CLI independently rejects duplicate decoded
keys after strict JSON.parse and limits nesting. Existing object APIs and
v1 data contracts are unchanged.

## Tests

- 94 Node tests, including independently specified readings and
  inflections for 読みませんでした, 飲んで, 行きました, plus はし
  ambiguity and 日本 readings; supplementary character before 病院
  verifies unequal UTF-16/code-point indices.
- Godot 4.8 headless: four valid packs/serializations, 27 exact JS↔Godot
  context envelopes, 29 rejected files, five rejected paths and five
  rejected selections/IDs. Dedicated CI uses the pinned official Godot
  4.7.2 binary. JSON schema and archive verifier checks remain in CI.
- Existing lexicon, course mappings, schemas, API, package limits and
  previous consumers remain unchanged. No new runtime dependency.

Reproduce with npm run check, bash test/godot-pack-smoke.sh,
python test/check-game-pack-schema.py, python test/check-subtitle-schemas.py,
python test/check-jmdict-archive.py and npm pack --dry-run.

Remaining: real gameplay/device validation, export-resource configuration,
and independent linguistic review. Bundled JSON is trusted content, not
cryptographically authenticated; this does not certify malicious-input
security, learner proficiency or a complete JSON parser for arbitrary use.
No Hikari/Nihongo Life repository changes.
