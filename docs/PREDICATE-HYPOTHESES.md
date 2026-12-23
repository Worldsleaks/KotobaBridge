# Editorial predicate hypotheses (v1)
Use `analyzePredicateHypotheses(PassageSource)` (CJS or ESM), or
`kotobabridge-editorial --passage-hypotheses --stdin`. The output is
`editorial-predicate-hypotheses-review`; schema: `@worldsleaks/kotobabridge/predicate-hypotheses-schema`.
All spans are half-open UTF-16 and Unicode code-point offsets within the original turn.
Two predicate spans are ordered by source, not by event chronology. A dependency
from 0 to 1 is the reviewed first/dependent to second/matrix relation. In
昨日買った本を読みました the alternative targets of 昨日 are buying and reading;
in 母が作った料理を食べました the possible subject attachment differs. In
先生が来ると母が言いました, と may be quotative or conditional given omitted context.
Alternative order is editorial, not ranking; none is a factual assertion.
A single-reviewed row means one reviewed annotation, not proof of uniqueness.
Unknown text, quoted and soft-line quarantined sentences, and marked questions
abstain; there is no productive parser or automatic learning handoff.
Existing semantic, syntax, register and passage contracts are unchanged.

## 0.24.1 uncertainty audit
Explicit temporal and subject context contrasts annotate the reviewed cue target
even when only one reading is emitted. Quotative contrast examples are reviewed,
not a new general grammar rule. An orphan question mark separated only by
whitespace (including CR/LF) and sentence punctuation conservatively suppresses
the preceding hypothesis. A separate textual question does not suppress it.
