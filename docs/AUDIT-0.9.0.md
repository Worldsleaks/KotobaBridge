# Deep scan 0.9.0 — contextual grammar frames

Implemented separately from the legacy rich analysis and 13-concept mapping.
The initial design intentionally abstains rather than treating isolated
particle spelling, ambiguous noun senses or arbitrary endings as a parse.
The complete-frame checks require each open slot to be an exact unambiguous
authored rich candidate; movement, transitive and existence predicates use
curated restrictions. The additive も role is distinct from topic は.
Possessive の is labeled noun-link rather than implying universal ownership.
Unmatched or ambiguous clauses have null frames. UTF-16 and code point spans
use the original text; no normalization rewrites the displayed surface.
Bounds: 4,000 UTF-16 input, 160 UTF-16 units per recognized clause, at most
4,096 template state visits per clause. No new dependencies.

103 Node tests (four additional grammar groups): 18 positive original examples,
16 abstention cases, whitespace, supplementary Unicode, malformed and maximum
input, separation from course evidence. Actual schema output checks (5).
Existing 27 native indexed handoff parity cases and pack load/invalid input
stress remain passing. Package smoke and version assertions included.

This is a constrained rule-based teaching view, not a validated general
grammar checker or a language-proficiency measure. No app, pack, handoff,
course map or grading behavior changes.
