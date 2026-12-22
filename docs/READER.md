# Local reader v1 (KotobaBridge 0.5.0)

The reader is an additive **data projection** over the existing course/rich
analysis, usable by independent CLI, browser and native hosts. No Hikari or
Nihongo Life changes are required. No account, writes, telemetry or network
access; no automatic practice credit.

## Import and modes

```sh
node cli.cjs --reader --file reading.txt
node cli.cjs --reader --furigana unambiguous --text 'これは私の新しい自転車です。'
node cli.cjs --reader --furigana selected --selections selections.json --file reading.txt
```

`importText(input)` accepts only a string or UTF-8 `Uint8Array` (including Node
Buffer), strictly decodes UTF-8, rejects malformed bytes, and rejects unpaired surrogates or
more than 20,000 UTF-16 units (up to 80,000 input bytes). It preserves the BOM,
CRLF, whitespace, emoji, supplementary characters and normalization of the
original. This is plain text, not an HTML, PDF, subtitle or OCR parser. Rich
analysis has its separate result budgets; split oversized passages explicitly.

`analyzeReader(input, options)` returns the original course analysis and an
ordered, lossless partition of the exact source. Every segment has both UTF-16
and code-point offsets and an optional annotation referencing a match/candidate
in `course.analysis.matches`. Empty text returns no segments. The result is
versioned by `schemas/reader-v1.schema.json` with the previous schema retained.

- **off** (default): no automatic ruby; complete candidate lists are still available.
- **unambiguous**: only a single non-overlapping candidate containing kanji with
  a kana reading can yield a ruby annotation. This is *local lexicon uniqueness*,
  not contextual sense resolution or a guarantee of the correct reading.
- **selected**: pass up to 12 explicit `{matchIndex,candidateIndex}` pairs from
  exactly the current text's analysis. Overlapping, repeated, sparse or invalid
  selections are rejected. Recompute and clear selections after editing text.
  A selected kana-only span can have `reading:null`; it is not shown as ruby.

```js
import { analyzeReader } from '@worldsleaks/kotobabridge';
const text = '水を飲みました。';
const initial = analyzeReader(text);
// Display candidates from initial.course.analysis.matches. A host invokes
// this only after the learner explicitly chooses a current candidate.
function showChosenReading(matchIndex, candidateIndex) {
  return analyzeReader(text, {
    furigana: 'selected', selections: [{ matchIndex, candidateIndex }]
  });
}
```

## Safe accessible rendering (browser host)

Render source and reading as text using DOM APIs, never `innerHTML`, string
interpolation into markup, or evaluation. Keep candidates and glosses available
through keyboard-accessible controls; preserve line breaks with `white-space:
pre-wrap` and set `lang=ja` on the passage. Furigana annotates **whole spans**;
no per-kanji splitting or guessing of okurigana boundaries. For example:

```js
function render(container, result) {
  container.lang = 'ja';
  container.style.whiteSpace = 'pre-wrap';
  container.replaceChildren();
  for (const segment of result.segments) {
    if (!segment.annotation?.reading) {
      container.append(document.createTextNode(segment.surface));
      continue;
    }
    const ruby = document.createElement('ruby');
    const rt = document.createElement('rt');
    ruby.append(document.createTextNode(segment.surface));
    rt.textContent = segment.annotation.reading;
    ruby.append(rt); container.append(ruby);
  }
}
```

No HTML generator or interactive viewer is bundled. External dictionary packs
remain available via the existing rich API only. OCR is deliberately deferred:
it requires an opt-in local engine, accessible UI and independent review of
recognition errors and privacy. No source text is automatically saved/shared.

For interactive hosts, [reader sessions (0.13.0)](READER-SESSION.md) prevent reusing numeric selections after a passage changes. Existing numeric APIs remain compatible for callers that already manage their own text revision.
