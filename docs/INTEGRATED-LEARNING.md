# Integrated Learning Engine (0.27.0)
This opt-in reader transport links KotobaBridge and KanaForge 0.51.0. It is
separate from the original 13-concept reader handoff and 22-concept editorial
corpus mapping. Mapping **3.0.0** is an explicit ordered set of 29 concepts;
it is pinned by integratedManifest(). Do not reinterpret it as mastery.
## Local packet
buildLearningPacket(PassageSource) validates the existing source and
returns a digest-bound packet of lexical candidates and reviewed whole-clause
or variant candidates (one concept per candidate). Original UTF-16/code-point
spans index the **host's original passage**. Lexical labels give Spanish glosses;
grammar labels are stable construction identifiers for host localization.
The packet is local, with no learner state, questions or answer keys.
91 explicit reviewed clause surfaces (including kana aliases) extend the
existing 1,550 generated variant surfaces. Unknown/malformed clauses abstain
from structural associations. Lexical associations remain possible, even
in quotes or unsupported grammar, and are not word-sense decisions.
## Explicit confirmation and private handoff
Call learningHandoff(source,{schemaVersion:'1.0.0',packetDigest,
candidateIndices,requestId,createdAt}) with 1–12 distinct candidate indices.
A host-generated UUID v4 and explicit encounter clock are required. The
packet is recomputed; stale source, engine, speaker/order, indexes, or
conflicting lexical choices reject. Candidate ordering is deterministic.
The wire envelope contains only version/curriculum/mapping pin, request ID,
creation time, sorted unique **focusConceptIds** (confirmed selections) and
**exposedConceptIds** (all mapped possible cues found in the passage).
The broader set deliberately overblocks some assessments: an unselected
visible concept can still cue its construction. No text, source/candidate
ID, packet digest, span, interpretation, learner identity, credit or grade
crosses the boundary. This is a compatibility and data minimization
contract, not authentication or proof of learner attention.
CLI: kotobabridge-editorial --passage-learning-packet --stdin and
--passage-learning-handoff --stdin (input {source,confirmation}).
Three exported JSON schemas accompany CJS, ESM and TypeScript APIs.
See KanaForge 0.51.0 documentation for the receipt/assessment protocol.
