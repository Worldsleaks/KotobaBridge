# Discourse variants (v1)
Use `analyzeDiscourseVariants(PassageSource)` (CJS/ESM) or
`kotobabridge-editorial --passage-variants --stdin`. Schema:
`@worldsleaks/kotobabridge/discourse-variants-schema`.
Finite closed templates combine compatible authored topic/lexeme slots,
polite/plain surface endings, kana/kanji spellings, polarity and tense.
Comparison forms reorder the focus and standard without changing the coded
direction. Direction a/b identifies the higher value in the authored pair:
transport bus/train, seasons winter/spring, price this book/that book,
drinks water/tea, landscape sea/mountain. Preferences explicitly include
the speaker. Compound and two-sentence discourse relations preserve a reviewed
relation label (not actual causation or exact pragmatic equivalence).
A unit has one or two original sentence references; comparisons link the
nearest prior matching topic/feature/kind in a contiguous same-speaker
reviewed block, at most three units apart. Unknown/quoted/question material
abstains. Matching topic strings (including demonstratives) do not prove
the real-world referent, same time, truth or actual contradiction.
The 1,550 generated forms are bounded template outputs, not individually
native-reviewed utterances. No automatic translation, rewrite, handoff or credit.
Use the separate existing passage packet and explicit confirmed selection for
a practice-context handoff; report input is not a handoff.

0.26.1: ignored prefix punctuation is quarantined. A skipped turn or missing
cross-turn sentence stop breaks continuity. 1,550 × 4 negative mutations and
12 composite boundaries are covered by regression tests.
