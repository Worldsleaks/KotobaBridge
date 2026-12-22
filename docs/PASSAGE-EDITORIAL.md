# Editorial passage packets v1 — 0.15.1

This opt-in local workflow extends, rather than replaces, the single-line
editorial adapter. The host supplies original or licensed exact text, stable
line IDs and explicit speaker labels; speaker labels are not inferred identities.

```js
const source = {
  schemaVersion: '1.0.0',
  passageId: 'studio.' + 'a'.repeat(48), // replace with host revision token
  turns: [
    {id: 'question', speaker: 'a', text: '駅はどこですか。'},
    {id: 'reply', speaker: 'b', text: '駅はあそこです。'}
  ]
};
const packet = kb.buildPassagePacket(source);
```

- 1–8 dense turns, 512 UTF-16 units per turn, 3,072 overall; unique lower-case
  line IDs, ASCII speaker labels (1–24). Strict original text/Unicode validation;
  no normalization of text, no lookup outside the authored lexicon.
- Packet contains the existing game pack, existing conservative dialogue
  frames/exchanges, and per-line review counters for linked hints, ambiguous
  lexical hints, overlapping hints and unmatched/ambiguous sentences.
  None is an error diagnosis, translation, quality score or auto-sense selector.
- Domain-separated SHA-256 covers the producer-serialized pack, dialogue,
  review, exact text, line IDs, speaker labels, order, version/runtime and the
  host revision token. Treat the digest as opaque. An old single-line digest
  or a changed speaker/order/line/revision/text is refused.
- An editor chooses up to 12 course-linked candidate pairs across the passage:
  `{lineId,matchIndex,candidateIndex}`. Overlap and duplicate protection is
  per line, not across unrelated local offsets. Grammar exchanges never
  generate selections. Empty choices produce an empty context.
- Confirm with `kb.passageHandoff(source, {schemaVersion:'1.0.0',packetDigest:
  packet.packetDigest,selections,requestId,createdAt})`. Host supplies a UUIDv4
  and nonnegative safe integer clock. Confirmation validates metadata before
  regenerating the trusted packet once; no imported packet data is consulted.
- Existing minimal reader handoff includes only explicit concept IDs, count,
  and ordinary request metadata; no source, speaker, line IDs, digest or learner
  record is transferred. A later host must negotiate the exact bridge version.

CLI: `node scripts/editorial.cjs --passage-packet --file source.json` or
`--passage-handoff --file confirmation.json` with `{source,confirmation}`.
The separate 32 KiB input/2 MiB output budgets, duplicate-key and canonical
integer checks apply. Single-line modes preserve their 16 KiB input bound.
The three package schema exports describe the structure. Runtime validates
UTF-16, total bounds, correspondence, uniqueness, overlap and digest.

The packet itself retains exact original text twice (pack and dialogue);
keep it local and handle provenance/permissions externally. Digest checking
is not authentication, rights clearance, author approval or learner credit.
Studio's application code and version pins have not been changed.

0.15.1: schemas additionally bind parallel array lengths to the declared line count and enforce feasible per-passage budgets. Exact ID/span correspondence and digest remain runtime checks.
