# Syntax ambiguity audit — 0.22.1

- 74 to 96 exact reviewed surface examples, eight relation categories, no productive suffix-based parsing.
- Distinguish temporal てから, causal から/ので, conditional と, contrast が and relative modification from standalone particles, reported speech and incomplete phrases.
- Quarantine both sides of soft CR/LF boundaries (without terminal punctuation) instead of treating a continuation as an independent reviewed clause.
- 672 deterministic malformed prefix/tail/marker/quote/line mutations rejected. 256 exact differential passages against 0.22.0 outside additions and line-quarantine changes; unchanged legacy context, register and disambiguation.
- UTF-16/code-point partitions checked on every authored surface with a supplementary code point prefix. Schema and CLI/ESM/CJS tests.

This is a deliberately bounded editorial matcher, not a dependency parser or native-speaker review. Unsupported sentences are not evidence of incorrect Japanese.
