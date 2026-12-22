# Deep scan 0.9.1 — grammar regression and scope hardening

## Findings and hotfixes

- The 0.9.0 scanner split punctuation/newlines before considering quoted
  or bracketed scope. A complete-looking fragment inside a larger quote
  could therefore be marked as a supported independent clause. Carry
  scope across separators, abstain on any clause in/containing delimiters,
  and resume only at a separately delimited clause outside balanced scope.
- Additional original N5 examples reveal common alternate polite copula
  endings and locative demonstrative topics. Add only reviewed variants
  to existing literal/copula and topic slots; do not broaden unknown
  names, nominal modifiers or arbitrary object slots.
- Enforce template visit stop immediately after budget exhaustion;
  preserve source offsets and leave grammar separate from course links.

## Evidence

106 Node tests (3 additional groups), including 10 malformed/nested
scope vectors, 8 reviewed positives, 4 abstentions, 216 generated
quotation/recovery/span cases, existing 18 grammar positives and 16
abstentions. Existing schema checks, 27 indexed native Godot handoffs,
pack rejection and maximum load stress and packaging remain unchanged.
No dictionary, curriculum, game, scheduling, persistence or app changes.
No linguistic certification; intentional abstention can miss valid text.
