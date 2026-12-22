# KotobaBridge 0.5.2 — dictionary integrity deep scan

2026-12-22. Targeted third-party dictionary ingestion, provenance, source
restriction fidelity, and compatibility. No full dictionary import, new
parser or native-speaker linguistic certification.

## Findings and hotfixes

| Finding | Resolution |
| --- | --- |
| Direct JS external packs allowed accessor-backed fields, sparse/customized lists, and hidden fields | Snapshot bounded dense lists and declared enumerable own data fields before validating. Reject malformed shape without invoking getters or custom iterators. |
| Upstream converter may represent a missing translation as empty text | Omit and count blank glosses, count senses without usable selected-language glosses, reject blank runtime glosses, do not synthesize translations. |
| Synthetic fixtures could not check real format drift or source spelling/reading restrictions | Dedicated pinned Spanish snapshot CI smoke, aggregate-only output. |
| Archive input could be a different snapshot or oversized | Check published archive size and SHA-256 before opening, one JSON member with a 96 MiB bound, fixed temporary file path, no archive path extraction. |

## Upstream and reproducibility

- [Pinned JMdict-simplified Spanish release](https://github.com/scriptin/jmdict-simplified/releases/tag/3.6.2%2B20261221203755), GitHub release asset digest as recorded in [the pin](../test/jmdict-snapshot.json).
- [Upstream format and types](https://github.com/scriptin/jmdict-simplified/blob/master/node/packages/jmdict-simplified-types/index.ts).
- [Upstream converter behavior](https://github.com/scriptin/jmdict-simplified/blob/476d2d36d63a1f2f4a5a88edad76bcd33c2aaf5f/src/main/kotlin/org/edrdg/jmdict/simplified/conversion/jmdict/JMdictBaseConverter.kt).
- [EDRDG licensing](https://www.edrdg.org/edrdg/newlic.html): separately attributed CC BY-SA 4.0 dictionary data. No archive, source excerpt, derived pack or translations committed or uploaded as artifacts.
- [Reproduction steps](DICTIONARIES.md): normal offline engine tests do not require external network or dictionary. Real-data job is separate, uses only pinned archive and ephemeral workspace; check its Actions log for exact aggregate results.

The smoke deterministically selects up to 19 beginner spelling targets
(preferring common source spellings, then numeric ID), requires at least
12 exact target lookups, imports explicit IDs via actual CLI, checks
every permitted spelling/reading/sense tuple and Spanish gloss, and compares
all observable exact-form candidates to the imported rows. Reports
unmatched rows rather than inventing tokenizer coverage.

## Regression scope

74 local Node tests (including synthetic blank-gloss, accessor and independent
source tuple regressions); 3 offline archive verifier tests; headless Godot
interchange smoke. Authored candidate count, frozen v1 lexicon, semantic
IDs, schema versions and course mapping remain unchanged. The pack boundary
protects ordinary data objects; JavaScript proxies are not a security
sandbox. Source hashes identify bytes rather than authenticate the publisher.
Remaining risks: source coverage of selected entries only, wider gloss
accuracy and contextual senses, native application UX and teacher review.
