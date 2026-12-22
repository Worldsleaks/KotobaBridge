# Focused linguistic deep scan — 0.5.1

Scope: authored readings, Japanese beginner paradigms, reader safety and
backwards compatibility. This is a targeted editorial/technical review, not
native-speaker certification or an exhaustive validation of every gloss.

| Finding | Resolution |
| --- | --- |
| 何 stored two readings in one display string | Rich v2 projects separate なに and なん candidates, same ID, plus kana lookup aliases. V1 retains its old display field. |
| 日本 represented just one common reading | Add にっぽん as an alternative to にほん; no automatic reading choice. |
| Candidate selection in course API accepted custom iterators/accessors | Use the same bounded dense array and own plain data validation for course and reader. |
| Conjugation regressions did not exhaust all supported forms across typical classes | 17 independently specified sets of 8 forms (136 assertions in generator and analyzer), including all nine godan endings, homophonous classes and irregular verbs; retain earlier written-form and adjective negative tests. |

Sources: [linguistic methodology](LINGUISTIC-SOURCES.md), including Japan
Foundation and the Japanese government's 2009 answer about 日本. No course
material or dictionary extract is redistributed.

Acceptance: 71 local Node tests; frozen v1 compatibility, exact Unicode spans,
source records, stable course mapping, explicit reader selection, dictionary
adapter synthetic tests. New records: 265; stable sense IDs: 185; lookup forms:
1,098; indexed candidates: 1,153. Schema versions and mapping version unchanged.
Explicit candidate indices remain relative to current analysis; recompute after
upgrades. A real licensed dictionary import, native-speaker review, device
accessibility review and context-sensitive disambiguation remain open.
