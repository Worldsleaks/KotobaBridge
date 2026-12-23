# Editorial discourse context (v1)
Use `analyzeDiscourseContext(PassageSource)` in CJS or ESM, or
`kotobabridge-editorial --passage-discourse --stdin`. Schema:
`@worldsleaks/kotobabridge/discourse-context-schema`.
Only exact reviewed adjacent pairs. A continuation requires a common speaker
and preceding sentence stop; an exchange requires different speakers in
consecutive turns and an authored question. No skipped fragments/turns.
`from` and `to` identify original sentence indices and local half-open span
offsets. `cue` is in the target sentence; `candidates` are in the source.
For 昨日、田中さんと山田さんに会いました。その人は先生です。 both named
people are candidate antecedents; no ranking. In どこで昼ご飯を食べましたか？
/ 学校で食べました。 the prior object is a candidate for omitted material,
not an inserted span in the reply. Connector and response labels are not
claims of causation, correctness, actual events or speaker belief.
Unknown examples, unsafe boundaries and quoted regions abstain. A reviewed
relation is editorial only, not a general discourse parser, or exhaustive
resolution. No handoff, automatic learning credit or legacy API changes.

## 0.25.1 audit
Six contrast pairs include explicitly repeated names or objects, additional
fragment answers and object omissions. A full contiguous terminator run must
be valid; mixed punctuation, ignored leading punctuation and orphan question
marks cannot establish a relationship. A single ordinary question mark on a
different real sentence does not suppress valid earlier links. Explicit
reference tags surface repetition in a reviewed pair, not identity proof.
