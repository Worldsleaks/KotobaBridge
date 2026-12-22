# Practice handoff v1

A minimal offline request for related existing KanaForge activities. The
existing context request v1, lexical candidates and pack schema are unchanged.

```js
const kb = require('@worldsleaks/kotobabridge');
const {randomUUID} = require('node:crypto');
const text = '駅はどこですか。';
const link = kb.analyzeCourse(text).links.find(
  item => item.conceptIds.includes('g1.l02.location')
);
const envelope = kb.contextHandoff(text, [
  {matchIndex: link.matchIndex, candidateIndex: link.candidateIndex}
], {requestId: randomUUID(), createdAt: Date.now(), source: 'reader'});
```

The host supplies a freshly generated opaque lowercase UUID v4; do not
derive it from user identity, dialogue text or an account identifier.
Use Unix milliseconds as a nonnegative safe integer. The producer
category is reader for JavaScript, game for the native adapter. Creation
time is descriptive, not a due date or evidence of learning.

```gdscript
var index = Adapter.open_pack("res://learning/dialogue-pack.json")
if index != null:
    var request = Adapter.context_handoff(index, line_id, selections, {
        "requestId": host_generated_uuid,
        "createdAt": host_unix_milliseconds,
        "source": "game"
    })
```

The native method returns an empty dictionary on invalid metadata or
selection. Zero selections produce a valid empty context request: the
consumer should not propose practice. A selected unlinked/overlapping
candidate is rejected, not silently mapped. The JS path recomputes from
the source; native selection relies on a trusted validated build asset.

[Practice handoff v1 schema](../schemas/practice-handoff-v1.schema.json)
is identical to the consumer contract. Semantic validation also belongs
to the receiving engine. No original text or candidate identities,
offsets, raw answers, history, account identity or grade are transferred.
This API does not authenticate origin, persist or deduplicate across
sessions, open another app, submit an event or grant mastery.
The host owns explicit consent, transport, optional deduplication,
version checks and current review options.

## Wire ingress (0.8.1)

Use `parsePracticeHandoff(stringOrUint8Array)` before forwarding an untrusted JSON document. The 4,096-byte cap, strict UTF-8/one-document JSON, duplicate decoded-key checks, exact fields and concept-count checks reject malformed or extra data; errors do not echo the input. Concept order is canonical. This parser does not verify sender authenticity or authorize practice.
