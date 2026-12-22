# Context practice v1 (engine 0.4.0)

`contextRequest(text, selections)` recomputes the original authored course
analysis and checks each explicitly chosen {matchIndex, candidateIndex} pair.
The indices refer to the current analysis of the exact source text on the same
engine/runtime; never reuse them across edited text or runtime versions.
Only mapped candidates are accepted, at most twelve non-overlapping spans.
Duplicated matches, alternatives for the same span and overlaps are rejected.
An empty explicit selection is valid and produces no topics.

```js
const kb = require('@worldsleaks/kotobabridge')
const text = 'これは新しい自転車です。'
const analysis = kb.analyzeCourse(text)
// The learner explicitly chose the candidate for これ.
const link = analysis.links.find(l => analysis.analysis.matches[l.matchIndex].surface === 'これ')
const request = kb.contextRequest(text, [{matchIndex: link.matchIndex, candidateIndex: link.candidateIndex}])
// request.conceptIds: ['g1.l02.demonstratives']
```

The request carries the two version fields, selection count, deduplicated
stable concept IDs and limitations only. It is not a diagnosis, evidence of
difficulty, selected contextual meaning, answer or exposure. The source text
and lexical candidates stay in the local reader. KanaForge's read-only planner
consumes the concept IDs, using existing course anchors, reviews and
reservations. Hikari previews the result and revalidates it before starting
an ordinary practice round. No raw text or source choice is persisted.

The existing authored lexicon and course mapping are unchanged (13 topics).
Reading practice is related reinforcement, not evidence that the learner can
transfer a concept to the source sentence. Independent linguistic review,
arbitrary-text transfer evaluation and Nihongo Life integration remain open.
