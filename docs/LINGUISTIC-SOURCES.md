# Linguistic methodology and source boundaries

KotobaBridge 0.2.0 ships a small, **independently authored** MIT reference
lexicon (261 form records, 185 distinct sense IDs). Spanish glosses are concise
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

## Optional third-party dictionary

[JMdict](https://www.edrdg.org/jmdict/j_jmdict.html) is compiled by the Electronic
Dictionary Research and Development Group (EDRDG). Its 
[license statement](https://www.edrdg.org/edrdg/newlic.html) identifies the
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) license and
attribution requirements. The optional adapter targets the JSON representation
described by [JMdict-simplified](https://github.com/scriptin/jmdict-simplified)
and the [published types](https://github.com/scriptin/jmdict-simplified/blob/master/node/packages/jmdict-simplified-types/index.ts).
No upstream dictionary data has been copied into this repository.
The adapter and restrictions tests use explicitly fictional synthetic records;
there has not been a live full-dictionary import or professional lexical audit.

Imported data must remain separately identified and licensed. The source hash
verifies the supplied local bytes against the expected SHA-256, not their origin
or authenticity. The caller must obtain the authorized dataset, retain original
documentation/license and follow attribution and share-alike requirements for
distribution, including significant extracts in downstream apps and their
documentation. The MIT software license does not relicense dictionary data.
