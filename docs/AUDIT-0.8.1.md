# Deep scan 0.8.1 — handoff wire boundary

0.8.0 exposed a producer API but left raw JSON decoding to the host.
A generic JSON parser silently accepts duplicate decoded keys; a raw parser
exception may echo private input. This patch adds opt-in parsePracticeHandoff
with a strict 4,096-byte UTF-8/UTF-16 boundary, duplicate-key preflight,
one-document JSON, generic parse errors and exact schema/curriculum/mapping
and metadata checks. Concept counts, identity, known IDs, uniqueness and
fixed limitations are validated; order and signed zero are canonicalized.

99 Node tests (two new wire groups), 27 native indexed handoff parity cases,
invalid UTF-8, nested/escaped duplicate members, malformed/oversize/private
payloads, and existing native pack budget/invalid-file and schema tests.
The 0.8.0 contract and native adapter remain unchanged. No proof of origin,
storage, credit, host integration or new dictionary data.
