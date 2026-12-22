# Context disambiguation v1

`disambiguateContext(PassageSource)` returns a separate editorial report. CLI: `node scripts/editorial.cjs --passage-disambiguation --stdin < passage.json`. Schema: `schemas/context-disambiguation-v1.schema.json`.

Exact whole-clause templates cover 写真をとる, 服をきる, 服をきます, 紙をきる, 色をかえる, 家にかえる, ここにいる, お金がいる and お茶があついです with reviewed forms/aliases. A preference requires exactly aligned ambiguous hint, exact authored candidates and no overlap. Construction labels are descriptive lexical-grammatical hypotheses, not a confirmed legacy grammar parse. For example cutting clothes is possible; the preference is not a categorical translation. No arbitrary scoring or cross-turn coreference. Other homophones, overlapping hints, quotation, overlong/unreviewed clauses and competing grammatical interpretations are not resolved. Report preserves candidate IDs and source-local spans, never source text or speaker IDs. Maximum 256 ambiguous reviews and 524288 serialized bytes including newline plus existing passage/context limits.

Original synthetic examples only; not human linguistic validation.

0.20.1: virtual newline-separated passage scanning conservatively carries quotation/bracket scope across turn boundaries; all output offsets remain turn-local. Even different speakers are quarantined inside an unmatched delimiter rather than guessing scope. Grammatically ambiguous sentences retain unresolved lexical candidates instead of dropping them. No preference for overlapping hints, no resolution of same-ID orthographic aliases. Differential corpus and mutation tests verify no ordinary preference change.
