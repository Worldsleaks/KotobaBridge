# Editorial context review v1

`analyzeEditorialContext(source)` accepts a validated PassageSource v1 with text and speaker IDs per turn. CLI: `node scripts/editorial.cjs --passage-context --stdin < passage.json`. Read `schemas/editorial-context-v1.schema.json` for the report. Sentence indices are implicit array indices; spans are local to the original turn, with exclusive UTF-16 and code point ends. Lexical and whole-clause pattern candidates remain separate. Only supported explicit discourse markers after a supported statement in the same turn, adjacent different-speaker exchanges and repeated pattern candidates are linked. A reply marker does not establish agreement or a correct answer. Recognized requests are not statements. Quoted and overlong sentences are quarantined. No inference of omitted subjects, coreference, intent, or learner ability.

Maximum 128 sentences per source, 64 per turn, 160 UTF-16 units per analyzed sentence, 524288 serialized bytes including newline. Source validation and existing packet limits also apply. No text, speaker IDs, practice requests, grades or persistence in this report. Existing portable v1 and editorial v2 remain unchanged.

Synthetic examples and regression tests only; no human linguistic validation.

0.19.1: only はい、 and いいえ、 followed by a complete reviewed late-lesson statement are newly supported. Quotation, question punctuation, unknown slots and interrogative tails remain excluded. Schema constrains same-turn links and adjacent cross-turn endpoints; runtime verifies references by construction. A repeated pattern or reply marker is not a semantic answer.
