# Course bridge v1 — KotobaBridge 0.3.0

`analyzeCourse(text, options?)` adds a versioned envelope to the unchanged
rich analysis. `courseMapping()` returns a fresh inventory of stable KanaForge
Genki-aligned lesson concept IDs. Each link addresses an exact candidate by
zero-based match and candidate indices. No sense is selected automatically.

```js
const { analyzeCourse } = require('@worldsleaks/kotobabridge');
const result = analyzeCourse('これは新しい自転車です。水を飲みました。');
for (const link of result.links) {
  const match = result.analysis.matches[link.matchIndex];
  console.log(match.surface, match.candidates[link.candidateIndex].surfaceReading, link.conceptIds);
}
```

The small reviewed mapping covers demonstratives, location, copula-related
identity, existence, regular/irregular verb forms, and adjective forms.
An isolated particle does not establish a syntactic concept; ambiguous
and overlapping candidates remain visible. Links are suggestions for a
related guide, never evidence of grammatical competence or vocabulary mastery.

The reader uses only the original authored lexicon; the selected external
dictionary import remains available through the existing rich API. No
material is uploaded, no course event is generated, and no scheduling is
changed. KanaForge 0.22.0 exposes a separate read-only projection of
canonical concept evidence; Hikari consumes these links and that projection.
The consumer should validate the mapping inventory against its actual course.

Existing v1/v2 results and profile schemas remain unchanged. The new
schema references the rich schema relative to its own location. JSON schema
validation alone cannot check cross-array indices; consumers must verify them.
