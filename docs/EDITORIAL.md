# Offline editorial packet and confirmation v1 (0.14.1)

This is a new, opt-in adapter for the **future** editorial workflow of
Nihongo Studio. Studio 0.5.0 still pins KotobaBridge 0.13.0 and rejects
newer pack engine versions; no compatibility override or application migration
is provided. An actual Studio version must explicitly adopt and test 0.14.1.

## Local workflow

1. A trusted host exports its current exact one-line source, using the existing
   game-pack-source v1 shape: `schemaVersion: "1.0.0"`, `packId: "studio."+48
   lowercase hex characters`, and exactly one `{id:"line",text}` (512 UTF-16
   units maximum, nonblank, valid Unicode, no BOM or disallowed controls).
   The host owns the revision token, provenance and permissions.
2. Run the separate local builder (no subprocess initiated by Studio):
   ```sh
   node /verified/KotobaBridge/scripts/editorial.cjs --packet --file current-source.json > packet.json
   ```
   The output is `{schemaVersion, kind:"editorial-candidate-packet", packetDigest, pack}`.
   Its inner `pack` is exactly the existing game-pack v1; all lexical alternatives,
   exact spans and overlaps remain unresolved. The SHA-256 digest covers the exact
   producer-serialized inner pack, including engine/runtime versions, source
   token, text and candidate order. Treat the digest as opaque: do not recreate
   it by reserializing foreign JSON. Packet contents are not anonymous.
3. Display candidates as plain text using a verified local producer. An editor
   may explicitly select up to 12 course-linked nonoverlapping pairs from
   the displayed pack, `{matchIndex:hint.index,candidateIndex}`. Empty selection
   is supported and produces an empty context, not arbitrary practice.
4. Save an explicit confirmation with the current source:
   ```json
   {
     "source": {"schemaVersion":"1.0.0","packId":"studio.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","lines":[{"id":"line","text":"駅はどこですか。"}]},
     "confirmation": {"schemaVersion":"1.0.0","packetDigest":"DIGEST_FROM_DISPLAYED_PACKET","selections":[],"requestId":"00000000-0000-4000-8000-000000000001","createdAt":0}
   }
   ```
   Replace the placeholder digest, UUID and millisecond clock with actual host
   values. Re-read the current source first, not an archived copy.
   ```sh
   node /verified/KotobaBridge/scripts/editorial.cjs --handoff --file confirmation.json > request.json
   ```
   The engine regenerates the entire packet from current source, rejects stale
   or incompatible digest, unlinked/index-invalid/duplicate/overlapping choices,
   and projects directly from that verified pack into the existing reader handoff.
   Metadata is validated before rebuilding. No external pack claims are
   trusted. The resulting minimal portable v1 handoff includes only explicit
   mapped concepts and ordinary request metadata; neither raw source nor its
   digest, candidate, authoring IDs, review, learner history or score travels.

CJS/ESM: `buildEditorialPacket(source)`, `editorialHandoff(source, confirmation)`.
CLI supports `--stdin` instead of `--file PATH` and bounds UTF-8 input to 16 KiB,
rejecting duplicate JSON members and noncanonical numeric tokens (only nonnegative
base-10 safe integers without fractions, exponent notation or negative zero). This
stricter CLI rule avoids JSON number rounding aliases; existing wire schemas and
other parsers remain unchanged. Existing manifest v1 stays closed; negotiate
this additional packet contract separately and pin exact engine. See
`editorial-packet-v1.schema.json` and `editorial-confirmation-v1.schema.json`;
schemas alone do not validate freshness, source correspondence or span relations.

Digest checking prevents accidental stale selections when the host really
supplies the current source. It is not authentication, a reviewer signature,
license verification, proof of what was displayed, authorization, consent,
or revocation of an already emitted request. Runtime/engine changes invalidate
the old packet. The host must discard the packet and selections after source
revision/cancellation and request a new explicit confirmation. No application
integration, auto-sense resolution, translation, pedagogical grading or storage.
