# Rich analysis 2.0.0 (engine 0.2.0)

`analyze(text, options)`, `listLexemes()`, legacy v1 profile and CLI defaults
are intentionally unchanged other than the engine version. The original
0.1.0 JSON example is retained as a compatibility fixture. No schema v1
properties were changed. New consumers should explicitly opt in:

```js
import { analyzeRich, richLexiconInfo } from '@worldsleaks/kotobabridge';
const result = analyzeRich('昨日は学校に行きました。水を飲まなかった。');
console.log(result.matches.filter(m => m.surface === '行きました'));
console.log(richLexiconInfo());
```

```bash
node cli.cjs --rich --text "昨日は学校に行きました。"
node cli.cjs --rich-info
```

- Rich schema 2.0.0 contains the untouched v1-shaped `base` plus separate
  `sources`, `matches`, `stats` and limitations. The result is not a newer
  version of the original v1 shape; old tools use `base` or keep `analyze`.
- Each match spans adjacent ICU word-like tokens; `tokenStart/tokenEnd` are
  half-open indices into `base.tokens`. Source spans are half-open in UTF-16
  and Unicode code points. Whitespace, punctuation and non-word symbols
  break candidates. Normalization is for lookup only.
- Matches are ordered by token start, then token end. Many overlaps are
  intentionally retained (for example した inside 食べました if ICU boundaries
  allow it). `overlapsOtherMatches` marks overlap; it does not rank or establish
  a preferred segmentation. `status: ambiguous` means multiple candidate
  analyses for the **same span**, not necessarily distinct meanings.
- Candidate IDs for original entries are independent `kb.lex.*` IDs; sense
  identity is not a KanaForge objective. Candidate `lemma`, `lemmaReading`,
  `surfaceReading`, `inflection`, `conjugationClass`, `posTags`, `glosses`
  and source references are explicit. Source usage tags (writing, reading,
  miscellaneous, field, dialect) are retained for dictionary candidates;
  empty arrays in authored candidates are not evidence of neutral register.
- Rich candidates **do not carry profile state**; an optional profile still
  applies only to original v1 seed IDs in `base`. New source IDs cannot be
  silently persisted as existing mastery records. Profile migration/course
  mapping is deferred to 0.3.0.
- Stats count overlapping occurrences/candidates, not vocabulary breadth or
  mastery. 185 authored sense IDs generate 1,096 normalized lookup forms and
  1,149 indexed candidates. This is not a corpus-frequency or JLPT list.
- Input remains 20,000 UTF-16 code units max. Matching spans up to 16 whole
  tokens and 64 original UTF-16 units, at most 64 candidates per indexed form,
  4,000 matches, 12,000 candidates and 4 million serialized candidate UTF-16
  units (compact JSON, not the size of the full pretty-printed result).
  Exceeding rich result limits rejects the request; split into passages.
- ICU boundaries remain runtime-dependent, especially for inflections.
  The checked-in rich fixture records Node 24 behavior; retain generated assets
  and pin the runtime for reproducible game content builds.

## Existing ecosystem

No Hikari, KanaForge or Nihongo Life files are changed by 0.2.0. Hikari can
eventually render explicitly selected candidate ranges from `base` and
`matches`; render untrusted input as text, not markup. KanaForge needs an
explicit versioned course-anchor map and independent evidence of practice.
Nihongo Life can continue reading v1 JSON unchanged, or adopt a reviewed
v2 reader that verifies spans, source metadata, collisions and bounds. An
independent Godot 4.8 smoke test of the existing v1 adapter passed; no
Godot v2 adapter or production app integration is claimed.
