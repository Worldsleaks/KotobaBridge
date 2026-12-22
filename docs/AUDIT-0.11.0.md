# Deep scan 0.11.0 — opt-in dialogue and clause combinations

Baseline 0.10.1 (`3e7ffbc39f668ab1d2e5a371f91108007585645e`). The new dialogue API and strict shape schema are isolated from the existing 17 grammar frames. The original quotation/bracket scanner was extracted verbatim and is shared, so the new module cannot obtain a frame by reinterpreting a quarantined sentence fragment.

## Deep scan findings and fixes

- Avoid deriving a supposed independent answer from a quoted subfragment; the scanner preserves source scope. Unknown/ambiguous fragments or multiple commas abstain rather than exposing partial evidence.
- Reject accessor/non-data turns, sparse arrays, extra fields, invalid Unicode, excessive text and invalid speaker IDs (including a trailing newline). No raw user history is consumed; output spans are turn-local.
- A standalone `はい？` can be a question or acknowledgement rather than an affirmative reply; suppress reply-marker or location-answer linkage when punctuation indicates a question. No unsupported previous sentence or question-mark-only recognition may establish a linked connector. Same-speaker exchanges and mismatched location topics abstain.
- Exact dependent て forms are privately matched from existing authored slots; do not simulate a request suffix or present them as independent grammatical frames. V1 and v2 APIs do not expose this matcher. The て-link is structural, not an aspect/semantic claim.

## Reproducible validation

- 118 Node tests: 114 previous tests and four new dialogue groups. Ten reviewed two-clause combinations, three sentence-initial connector types, reply and exchange positives/abstentions, 50 quote/surrogate-offset variations, detached outputs and maximum dialogue budget.
- 1,296 compound-input differentials against 0.10.1 for each of v1, v2 and empty context requests: equal (outside engine version).
- Five schema scripts including 10 actual dialogue payloads and corrupt status/connector/metadata cases; syntax and package dry-run. Existing native-pack tests retained.
- No changes to dictionary, curriculum associations, native adapter/contracts, application code or persisted learner state. Test examples are original and synthetic, not a human linguistic certification or a general Japanese discourse parser.
