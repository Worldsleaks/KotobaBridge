# Editorial coverage v2 — 0.18.0

Use mapEditorialCoverage({schemaVersion:'2.0.0',corpusId,entries}) with the existing bounded passage source shape. Each nested passage still uses schemaVersion 1.0.0. Or run kotobabridge-editorial --corpus-coverage-v2 --file corpus.json.

The separate editorialCoverageMapping() returns 22 lesson associations (13 unchanged portable lexical concepts plus nine editorial pattern concepts):
- 10: comparison, superlative/change, intention.
- 11: desire, representative activities, experience.
- 12: explanation, advice/excess, obligation (including lack of obligation).

Only complete bounded clauses (maximum 160 UTF-16 units) with exact authored noun/adjective/verb surfaces or readings and generated supported inflections are checked. The existing sentence scanner quarantines quotes/brackets. It neither guesses new words nor parses arbitrary clauses; false negatives are intentional. Each concept is counted once per entry. A pattern is an editorial candidate, not confirmation of grammatical correctness or a disambiguated meaning. MappingStatus means support exists, not full coverage of that lesson or JLPT.

The v2 result has a new kind and mappingVersion 2.0.0. It is not a context request, game pack, grade, or handoff. The original courseMapping, analyzeCourse, corpus v1, consumer manifest and practice handoff retain v1 membership and semantics. No changes to external consumers needed. The map contains no source text or entry IDs. The source/report schemas are exported separately. Runtime computes exact distinct passage counts and provenance; schemas enforce local bounds.

Original synthetic examples only. Human language review remains necessary.

0.18.1: representative paired activities can include separate authored object/location arguments. Unknown slots and malformed or quoted clause variants remain outside the pattern scope.
