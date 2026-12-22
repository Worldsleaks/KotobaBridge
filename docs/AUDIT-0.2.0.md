# 0.2.0 pre-publication deep scan

Scope: legacy contract, Unicode spans, generated candidates, optional dictionary
ingest, mutation boundaries, output bounds, CLI, schemas and packaging. This is
a targeted engineering review, not a penetration test or external linguistic
certification. Corrected before publication (no separate hotfix tag).

| Finding | Mitigation |
| --- | --- |
| ICU splits inflected Japanese strings | Separate whole-token span analysis; v1 remains unchanged. |
| Candidate substrings can overlap different morphemes | Keep all alternatives, mark overlapping spans; no automatically selected sense. |
| Previously authored i-adjectives did not all have kana aliases | Add explicit aliases in rich lexicon only, preserve old seed. |
| Kana-only wildcard restriction could omit a legitimate reading | Handle no-kanji entries while refusing to broaden explicitly kanji-restricted senses. |
| Original source usage information could be lost | Preserve kanji/kana/misc/field/dialect tags; retain language codes. |
| Two distinct spellings may normalize to same pair or contradict one sense | Reject NFKC pair collisions and contradictory gloss/POS/sense flags. |
| Shape validation by concatenated keys could be spoofed | Match the exact set of own keys and reject extra fields. |
| Small match count can still yield huge gloss output | Validate total pack row budget and candidate-character budget; fail with explicit passage-splitting instruction. |
| Local file processing could attempt non-regular file or parse unverified source | Regular-file checks with nonblocking open; source hash checked before JSON parsing; refuse overwrite. |
| ICU behavior may differ across supported Node runtimes | Preserve frozen fixtures as one runtime's output and check invariants and required whole spans independently. |

Local Node 24 checks: 37 tests (17 legacy + 20 rich/import/audit) and 100
deterministic mixed-Unicode rich cases in addition to legacy property checks.
Godot 4.8 independent v1 reader test: 2 valid cases accepted, 4 malformed,
version-incompatible or missing cases rejected. The rich v2 Godot reader is
not implemented. Synthetic dictionary fixtures only; no authentic full
snapshot tested. TypeScript declaration compatibility is not compiler-tested
in this workspace. Review all original specimen glosses and generated patterns
with a Japanese language specialist before relying on them for lessons.
