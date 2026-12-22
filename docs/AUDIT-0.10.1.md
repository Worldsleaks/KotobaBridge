# Deep scan 0.10.1 — conservative grammar refinements

Baseline: 0.10.0 (`6d8f6604368c23a59a6fda9997580d1dffd9be6b`). No dictionary, handoff, curriculum mapping, native loader or v1 schema modifications.

## Findings and remediation

- Kana inflections of いい/良い (よくない, よかった, よくなかった) yield two authored aliases of the same sense and form. V2 i-adjective predicate matching now recognizes only this reviewed equivalence, requiring identical sense/source, grammar, surface reading and gloss. Both candidates remain in the rich output; different senses such as 高い and やさしい remain unresolved. V1 is unchanged.
- Valid existing permission/prohibition frames with explicit topic (私は本を読んでもいいですか, 学生はここで食べてはいけません) and motion ている with a destination (駅へ来ています, 家に帰っていませんでした) were unsupported. Add bounded variants of these same frames, not new grammar IDs. Keep ください without appended か or the new topical variants, and reject mismatched movement/object particles. Motion ている is form-only, not a claim about ongoing action versus resultative state.
- Preserve exact offsets, citation/quote scope, abstention and bounded text. Kana-only forms outside the authored lexicon remain unsupported; no unrestricted lexical resegmentation.

## Verification

114 Node tests, including 14 additional reviewed positive and 14 negative clauses, 84 quote/offset variants and an alias repetition at the text budget; four schema checks and packaging dry-run passed locally. A differential matrix compared 1,296 compound-input v1 grammar results (except engine version) and empty context requests against 0.10.0; all equal. New grammar v2 outputs validated against unchanged schema 2.0.0. Actual human-language efficacy is not certified. No app modifications.
