# Grammatical register review v1

`analyzeGrammarRegister(PassageSource)` classifies only exact reviewed whole clauses. CLI: `node scripts/editorial.cjs --passage-register --stdin < passage.json`. Schema: `schemas/grammar-register-v1.schema.json`.

224 authored forms include nominal and na-adjective copula contrasts, i-adjective predicates, verbs, ている, requests and limited honorific/humble examples. For example 学生じゃないです has a contracted polite copula; 学生ではありません and 学生じゃない are reviewed alternatives with unchanged polarity and tense but different registers. The alternatives are authored text rather than a productive conjugator or rewriting of user input. Neither social appropriateness nor naturalness is guaranteed. ください requests, marked questions and honorific/humble forms do not produce rewrites. The scanner conservatively quarantines open quotation/bracket scope across turn boundaries. Unreviewed exact patterns remain unrecognized. Maximum 128 sentences per passage, 64 per turn, 160 UTF-16 units per classified sentence, 524288 serialized bytes including newline. Turn-local UTF-16 and code point spans; no speaker identity or portable handoff.

Synthetic tests, not human language validation.
