# Revision-safe reader sessions (0.13.0)

`createReaderSession(input)` accepts a string or UTF-8 Uint8Array using the existing reader input and result bounds. One session owns the exact decoded source and a detached deeply immutable reader projection (`view`, furigana off). `choices` contains only existing authored course links, with exact surface, span, reading, source/candidate identity and concept IDs. This is not a resolved sense/grammar interpretation or evidence of learner difficulty.

```js
const session = kb.createReaderSession('駅はどこですか。');
const choice = session.choices.find(c => c.surface === 'どこ');
// Present all relevant choices and let the learner explicitly select a real
// handle. The find above merely illustrates identifying a displayed choice.
const annotation = session.annotate([choice]);
const request = session.handoff([choice], {
  requestId: hostGeneratedUuidV4, createdAt: hostClockMs, source: 'reader'
});
```

Hold the original object references inside the UI; do not JSON-clone choices or reconstruct them from numeric indices. Any new passage or reopened session needs fresh choices. A copied, forged or stale handle (even from another session for identical text) is invalid. Array accessors, repeated/overlapping spans and more than 12 selections are rejected. Empty selection is supported. Input bytes are decoded once and copied into local immutable text; no global session cache. Call `session.close()` when navigating away or cancelling: it is idempotent and subsequent annotation/handoff calls (including retained callbacks and empty selections) throw. A fresh session is required to continue. Closing is not erasure or handoff revocation; previously returned frozen views and requests remain data, and hosts must release their references. Dense text still follows existing rich-analysis result limits: split overly dense passages.

`annotate` returns the existing reader projection, with explicit selections, and `handoff` returns the existing minimal portable v1 request, with no passage, span, candidate ID, answer or credit. The host supplies metadata, validates the exact engine pin and owns consent/authorization, freshness, actual rendering and learner event persistence. Object identity guards UI revision mistakes, not a malicious host or authenticated transport. `contextHandoff` and `analyzeReader` remain unchanged for hosts with their own revision controls. Do not serialize the session or its handles across process boundaries.

Since 0.13.1 selected projections share the original deeply frozen course analysis within the same session and build only the selected segments or minimal handoff. No new linguistic inference or transport fields.
