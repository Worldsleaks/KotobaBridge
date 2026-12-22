# Dialogue analysis (0.11.1)

`analyzeDialogue([{speaker:'a',text:'駅はどこですか。'},{speaker:'b',text:'駅はあそこです。'}])` is an opt-in local API, exported from CJS and ESM with TypeScript declarations. Its separate schema is `@worldsleaks/kotobabridge/dialogue-schema` (1.0.0). `analyzeGrammar` and `analyzeGrammarV2` remain unchanged.

The caller provides a bounded dense array of 1–32 plain data turns; each speaker is a pseudonymous ASCII identifier (1–24 characters), each text 1–1,000 UTF-16 units, total text at most 4,000. Quotes/brackets are scoped within the original text of each explicitly supplied turn. A turn boundary is a caller-declared source boundary, not inferred from a character name. Use complete turns; this is not a transcript parser.

## Sentence and connector surface patterns

- `simple`: existing v2 complete sentence frame.
- `compound`: exactly two fully supported clauses separated by one Japanese comma. Reviewed surface markers: `から、` (reason marker), `が、` (contrast marker), `、そして`, `、それから`, `、でも`, or a supported dependent verb て form ending at `、`. The dependent clause uses the same authored exact te-verb slots and a separate `te-dependent` frame. Do not equate every て connection with chronological sequence or causality.
- `linked`: sentence-initial `そして、` / `それから、` / `でも、` followed by a supported frame, only after a recognized nonquestion statement in the same turn.
- `reply`: literal `はい` / `いいえ` alone or followed by `、` and a supported nonquestion statement; a trailing punctuation run containing any question mark does not create an affirmative/negative reply marker. A request ending is not treated as an independent assertion.
- `ambiguous` or `unrecognized`: no clauses/connectors. Unknown slots, three-clause cases, quoted spans, unsupported connectors, or sentences over the existing budget abstain rather than partially matching a substring.

All original spans are local to the turn text, in UTF-16 and code points. Compound clauses and connectors retain exact source surfaces. `exchanges` lists adjacent different-speaker turns where a final recognized question with explicit か is followed by an explicit reply marker; for location questions only an adjacent recognized location statement with exactly the same written topic and explicit は in both turns is linked. These are formal adjacency cues, not semantic coreference, agreement, correct answer detection, or learning progress. No raw text, grammar marker or dialogue relation is automatically converted into a portable practice request. A host must still explicitly select a mapped lexical candidate for `contextHandoff`.

In 0.11.1, the analyzer deliberately abstains from compound left-hand requests such as 読んでくださいから and from linking a follow-up to a request as though it were a declarative statement. A recognized declarative reason followed by a request remains supported. Mixed punctuation (！？ or 。？) is conservative even with intervening whitespace. A schema validates bounded structure, not the truth of a conversation or every semantic relationship.
