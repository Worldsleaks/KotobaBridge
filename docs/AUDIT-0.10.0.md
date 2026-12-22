# Deep scan 0.10.0 — opt-in extended grammar v2

## Findings and hotfixes

The strict 1.0 schema has a closed frame enum. Extending it in-place would
break validators: a separate method and 2.0.0 schema preserve v1 clients.
The first v2 templates missed fused forms (食べています, 勉強しています)
because the authored rich view does not necessarily split their auxiliary.
The fix analyzes a single bounded prefix only at a known literal clause-final
ending, with exact authored candidates and offsets, not arbitrary segments.
Location plus implicit-object て forms (ここで食べてはいけません) are supported
without inventing missing objects. Reject invalid request + か and adjectival
past copula errors; retain ambiguity such as はし or 高い instead of guessing.
The ている frame is form-only, not a claim about aspect or meaning.

## Verification

- 112 passing Node tests on Node 24, including 27 newly authored positives,
  20 intentional abstentions, 108 balanced quotation variants, exact spans
  and maximum-length repeated clauses. Both grammar schemas validate actual
  outputs; v1 rejects v2 payloads. Existing 0.9 corpus remains in the suite.
- Differential 1,200 compound-text checks against 0.9.2: v1 sentence/frame
  outputs match except engine version; empty handoffs exactly match.
- Existing native Godot handoffs, pack load/isolation and subtitle/handoff
  schemas are unchanged. Godot 4.8 headless checks and packaging dry-run passed;
  CI retains pinned Godot 4.7.2 and multi-Node matrix.
- No dictionary, course association, legacy grammar schema, handoff shape,
  game or academy change. No new external import locally.

Editorial examples are not human teacher certification, unrestricted grammar
analysis or proof of JLPT proficiency. The extended analysis is opt-in.
