# Compound syntax review v1

`analyzeCompoundSyntax(PassageSource)` returns a separate opt-in report with turn-local UTF-16 and code-point offsets. CLI `node scripts/editorial.cjs --passage-syntax --stdin`. JSON Schema `schemas/compound-syntax-v1.schema.json`.

74 exact authored surface examples (including reviewed comma spellings), eight relations: reason (から/ので), condition (たら/と), contrast (が/けれど), simultaneous (ながら), before (前に), after (後で), sequence (て/で), noun modification. Each matched sentence partitions into left, optional marker, optional Japanese comma, right; bound stems may not form standalone clauses. A relative modifier's right region includes the noun phrase and the remaining predicate, not a full dependency tree. No productive combination of arbitrary fragments or inferred subjects. Quoted scope across turns is quarantined. No passage handoff or existing analysis changes. Limits: 128 sentences per passage, 64 per turn, 192 UTF-16 units per sentence, 524288 serialized bytes including newline. Automated editorial validation, not native-speaker review.

## 0.22.1 audit

96 exact surfaces. Temporal てから examples are explicitly authored as after, distinct from causal から; relative, conditional, simultaneous and contrast additions remain bounded. A soft line break without terminal punctuation quarantines both neighboring fragments in the same turn; a punctuated sentence followed by a line break remains safe to review. Interrogative intent is not inferred; appended unsupported sentence-final particles remain unrecognized. Schema checks representation but cross-span partition and source identity require runtime verification. See [audit](AUDIT-0.22.1.md).
