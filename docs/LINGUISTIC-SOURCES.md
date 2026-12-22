# Linguistic methodology and source boundaries

KotobaBridge 0.5.1 ships a small, **independently authored** MIT reference
lexicon (265 form records, 185 distinct sense IDs). Spanish glosses are concise
original aids, not direct quotations from a dictionary or textbook.

The reference for regular verb paradigms and explicit irregular behavior is
The Japan Foundation's Irodori elementary grammar notes:

- [Elementary 1, Lesson 1 (te form and verb classes)](https://www.irodori.jpf.go.jp/assets/data/elementary01/pdf/Y_L01.pdf).
- [Elementary 1, Lesson 13 (negative form)](https://www.irodori.jpf.go.jp/assets/data/elementary01/pdf/Y_L13.pdf).
- [Irodori grammar notes](https://www.irodori.jpf.go.jp/assets/data/Grammar_all.pdf).

These are reference links, not redistributed teaching materials or an endorsement.
The code implements basic paradigms independently. Every conjugatable lemma
has an authored explicit class: godan (nine endings), ichidan, suru, kuru, iku
(te/past exception), aru (negative exception), i-adjective and ii (irregular).
No class is inferred merely from a spelling ending in る. The supported forms
are dictionary, polite nonpast/past and negative forms, plain past and negative
forms, and te; i-adjectives have plain past, negative, past-negative and te
candidates. Na-adjectives are exact-form candidates only.

Candidate readings are **not audio, pitch accent, or contextual pronunciation**.
Japanese can use identical written strings for different senses or grammar
functions. A matched string inside overlapping candidate spans can be a
fragment of a different morpheme. Do not select or teach a candidate solely
because its surface matches. The 0.2 core generates plausible authored
candidates; it does not perform general morphological parsing, token-boundary
disambiguation, semantic interpretation, syntactic analysis, teacher review,
JLPT measurement or automatic course-objective mappings.

## Reading alternatives (0.5.1)

- [Irodori Starter L11](https://www.irodori.jpf.go.jp/assets/data/starter/pdf/X_L11_au.pdf#page=19): the reading of 何 depends on construction (e.g. なんですか versus なにを).
- [Japanese government answer 171-570 (2009)](https://www.shugiin.go.jp/internet/itdb_shitsumon.nsf/html/shitsumon/b171570.htm): both にほん and にっぽん are accepted readings of 日本.

Rich candidates now store each reading separately, sharing a stable sense ID.
These are alternatives, not contextual pronunciation decisions. The legacy v1
display string is retained for compatibility. Compound readings and wider
dictionary coverage require separate evidence and review.

## Optional third-party dictionary

[JMdict](https://www.edrdg.org/jmdict/j_jmdict.html) is compiled by the Electronic
Dictionary Research and Development Group (EDRDG). Its 
[license statement](https://www.edrdg.org/edrdg/newlic.html) identifies the
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) license and
attribution requirements. The optional adapter targets the JSON representation
described by [JMdict-simplified](https://github.com/scriptin/jmdict-simplified)
and the [published types](https://github.com/scriptin/jmdict-simplified/blob/master/node/packages/jmdict-simplified-types/index.ts).
No upstream dictionary data has been copied into this repository.
The offline adapter tests use explicitly fictional synthetic records. A separate
pinned Spanish snapshot smoke verifies a small deterministic selection in CI;
no full-dictionary import or professional lexical audit is claimed. See
[AUDIT-0.5.2](AUDIT-0.5.2.md).

Imported data must remain separately identified and licensed. The source hash
verifies the supplied local bytes against the expected SHA-256, not their origin
or authenticity. The caller must obtain the authorized dataset, retain original
documentation/license and follow attribution and share-alike requirements for
distribution, including significant extracts in downstream apps and their
documentation. The MIT software license does not relicense dictionary data.
