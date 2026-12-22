# Corpus audit v1 — 0.16.0

```js
const summary = kb.auditCorpus({
  schemaVersion: '1.0.0', corpusId: 'original-lesson-2',
  entries: [{
    id: 'station', lesson: 2,
    expectedConceptIds: ['g1.l02.location'],
    source: {
      schemaVersion: '1.0.0', passageId: 'studio.' + 'a'.repeat(48),
      turns: [
        {id:'q', speaker:'a', text:'駅はどこですか。'},
        {id:'r', speaker:'b', text:'駅はあそこです。'}
      ]
    }
  }]
});
```

Local only; 1–16 distinct entries, up to 32 total turns and 8,192 UTF-16
units, plus existing passage limits. CLI: `node scripts/editorial.cjs
--corpus-audit --file source.json` or `--stdin`. The 128 KiB input/output
budgets and strict duplicate/number parsing apply. Invalid entries refuse
the entire audit. Input is original or licensed source, never scraped data.

For each passage report candidate-linked concepts, expected IDs absent from
the candidate set, possible later-lesson associations, descriptive lexical
ambiguity/overlap and unmatched grammar counts, and the first prior entry with
identical ordered original turn text (ignoring turn IDs/speaker labels). Repeated
text may be deliberate. Expected concepts are editor-specified; a lexical
association is not an interpreted sense or proof of a pedagogical error.
No analyzed sentences can indicate punctuation-only or unsupported input.

Counts aggregate candidate hints, not unique vocabulary or competencies.
Review flags are human review signals, not pass/fail gates. The report
contains stable caller-provided IDs and concept IDs, never source text,
speaker labels, raw candidate surfaces, digests, learner data or lesson
approval. Host IDs should not contain personal data. No report can serve
as a practice handoff; only a separate explicit passage confirmation can.
Source and report schemas are exported; runtime enforces global counts,
unique entry IDs, exact source and aggregate consistency.
