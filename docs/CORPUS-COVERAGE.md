# Corpus coverage v1 — 0.17.0

Run locally with the existing corpus-source v1 contract:

```js
const kb = require('@worldsleaks/kotobabridge');
const report = kb.mapCorpusCoverage(source);
```

```sh
kotobabridge-editorial --corpus-coverage --file corpus.json
```

The report is generated from a fresh bounded audit of original/authorized source, never from imported audit output. Each of the 12 lesson rows records assigned entries, exact distinct passages, review-flagged entries and unmatched sentence counts. Each concept row belongs to its mapped lesson: `expectedEntries`, `candidateEntries`, `distinctCandidatePassages`, `matchedExpectedEntries`, `missingExpectedEntries`, `otherLessonExpectedEntries`, `otherLessonCandidateEntries`. An entry contributes once per concept, regardless of hint count. Distinct passages collapse identical ordered original texts inside each scope, even when speakers, IDs or lesson labels differ. Across scopes the same passage may count more than once; do not sum distinct counts to obtain the corpus-wide number.

`unmapped` means the current bridge does not associate authored lexical candidates with that lesson, not that the curriculum lacks content. Candidate associations may be ambiguous. The report is not a curriculum mastery assessment, linguistic accuracy score or coverage of the official JLPT. No source text, per-entry IDs, speakers, packet digests, learner data, credit or approval. Runtime performs cross-row totals and exact deduplication; JSON Schema describes the bounded report shape and local relationships, not the proof of its provenance.

Schema export: `@worldsleaks/kotobabridge/corpus-coverage-schema`.

No changes to Nihongo Life, Studio, Hikari or KanaForge contracts.
