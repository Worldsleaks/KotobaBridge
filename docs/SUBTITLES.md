# Local subtitle reader (0.6.0)

```js
import { importSubtitles, analyzeSubtitleCue, subtitleCuesAt, contextRequest } from '@worldsleaks/kotobabridge';
const options = { format: 'srt' }; // explicit
const track = importSubtitles(utf8Bytes, options);
const active = subtitleCuesAt(utf8Bytes, { ...options, timeMs: 2500 });
const result = analyzeSubtitleCue(utf8Bytes, { ...options, cueIndex: 0,
  readerOptions: { furigana: 'unambiguous' } });
// After an explicit user selection in result.analysis.course:
const request = contextRequest(result.cue.text, selections);
```

The example requires caller-supplied bytes and explicit selected match/candidate
indices. No implicit file access, URL resolution, upload, learner state or
media playback. The context request contains the existing minimal concept-ID
mapping and does not include cue text, clock, file name or identifier.

## Supported subset

- UTF-8 only; optional leading BOM, LF/CRLF/CR; malformed Unicode and embedded
  BOM/control characters rejected. SRT: consecutive decimal counters from 1,
  two-digit hours and comma milliseconds. WebVTT: header and blank line,
  optional unique cue identifiers, MM:SS.mmm or HH:MM:SS.mmm, NOTE comments
  without arrows. Empty/whitespace-only lines separate blocks.
- Nondecreasing start times; end strictly later than start; overlaps preserved,
  no sorting. Cue lookup uses half-open [startMs, endMs). Time is limited to
  99:59:59.999. At least one cue required.
- Plain-text payload only: no angle brackets, entity references, cue settings,
  STYLE, REGION, header metadata, inline timestamps, or markup. Reject the
  entire unsupported/malformed track rather than silently discarding data.
  Don't treat output as HTML. No complete implementation of either format.
- Bounds: 1,048,576 UTF-16 units, 4,194,304 bytes, 32,000 lines, 2,000 cues,
  2,000 UTF-16 units per payload, 120 units per WebVTT identifier.
- Cue spans refer to the unmodified decoded input (including BOM and original
  newlines). Reader spans are relative to cue text, not the file. Offsets
  include exact internal line endings; no trailing separator newline. A
  selected cue is analyzed on demand. The track is reparsed on each call.
- Type declarations, `subtitle-track-v1.schema.json`, and
  `subtitle-cue-analysis-v1.schema.json` are additive. JSON Schema alone
  cannot enforce source slicing, UTF-16 lengths or cross-field ordering.

CLI: `--subtitles srt|vtt --file PATH` (or `--stdin` / `--text`),
optionally `--cue INDEX` (zero-based). Furigana, profile and selections
are supported only for a selected cue. See the original sample dialogues in
[examples](../examples). For format reference:
[Library of Congress SRT description](https://www.loc.gov/preservation/digital/formats/fdd/fdd000569.shtml)
and [W3C WebVTT specification](https://www.w3.org/TR/webvtt/).
