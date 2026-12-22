# Deep scan 0.6.0

- Strict local input and resource limits: malformed UTF-8/UTF-16, controls,
  extra or accessor options, oversized file/track/line/cue bounds, invalid
  timestamps, order and counters, unsupported rendering and NOTE syntax.
- Exact text and dual-span reconstruction across BOM, LF/CRLF/CR,
  supplementary ideographs, emoji, combining marks, 180 generated cues;
  overlapping cues, half-open boundaries and explicit cue-only analysis.
- Privacy: context request contains only the existing mapping envelope;
  selection still does not resolve senses or confer proficiency.
- **Hotfix discovered by actual nested JSON Schema validation:** the rich
  v2 schema still required authored-2 even though the engine emits authored-3.
  Accept the two matching historical/current ID/version pairs (not cross-pairs);
  no schema version change. Four SRT/VTT track/cue outputs validate using
  Draft 2020-12, historical authored-2 remains accepted. CI now runs the same
  development-only check. No runtime dependencies added.
- 83 Node tests; prior dictionary and Godot interchange checks retained.
  See Actions for the external pinned Spanish snapshot check and Node matrix.

Limits: strict subset, not a fully compliant media parser or renderer.
No video/device testing, clinical or formal educational validation, or
human linguistic review; users must provide their own lawful subtitle files.
