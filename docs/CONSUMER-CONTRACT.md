# Consumer integration manifest v1

`consumerManifest()` (CJS / ESM / TypeScript) or `kotobabridge --consumer-manifest` emits read-only metadata, with the published JSON schema available as `@worldsleaks/kotobabridge/consumer-manifest-schema`. The output is detached and contains no passage, identity, answers, progress, timestamps, credentials or automatic credit. It describes the running package version and supported contract shapes, not a signed attestation.

## Application contract

1. Pin an exact verified source commit/package release externally. Generate the manifest at build time (Godot) or read it from the pinned reader engine.
2. Perform schema and semantic compatibility checks. KanaForge 0.37.0 exposes `stackIntegration.checkBridgeManifest(manifest, {engineVersion:'0.13.0', transport:'reader'})` (or transport 'game'). Match the stable concept set, curriculum, context request and practice handoff versions, relevant transport contract and handoff byte limit.
3. Do not silently downgrade, guess a schema version or accept a stale mapping. If incompatible, keep ordinary reading/game dialogue usable, but disable practice transfer until the host is updated and validated. Unused grammar or dialogue capabilities are versioned separately and must be checked by consumers that rely on them.
4. Only offer a request after explicit mapped candidate selection, with a host-generated opaque request ID and time. Validate each actual handoff separately using the existing v1 boundary; manifest compatibility does not validate any payload or authorize learning credit.
5. The host owns authentication, state, consent, retry, and persistence. Never give mastery or grades for emitting a request, analyzing grammar, or receiving a manifest.

The reader and Godot native-pack APIs and mappings are unchanged. Godot can use a generated manifest as a build artifact and continue consuming its bounded native JSON pack without Node at runtime. Compatibility is informational only until a real application is tested against an exact artifact. No app, deployment or storage integration is performed by this release.

### Strict wire import (0.12.1)

`parseConsumerManifest(input)` accepts a JSON string or UTF-8 Uint8Array (including Node Buffer), up to `CONSUMER_MANIFEST_MAX_BYTES` (8192 bytes). Duplicate decoded keys, invalid encoding, unknown fields, missing fields, invalid version syntax and out-of-range values are rejected. An otherwise well-formed manifest advertising an unfamiliar engine or contract version is returned unchanged for the consumer to negotiate; successful parsing is not compatibility, authenticity, authorization, or evidence. No schema or existing manifest shape changed.

```js
const wire = kb.parseConsumerManifest(JSON.stringify(kb.consumerManifest()));
// Compare wire.engineVersion with the exact installed/approved engine pin.
```

0.13.0 adds the local reader session API, which is deliberately not a new portable contract: use an exact engine pin and the existing v1 reader/handoff contract. See [READER-SESSION.md](READER-SESSION.md).
