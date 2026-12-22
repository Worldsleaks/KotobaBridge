# Scoped compound semantics v1

`analyzeSemanticScope(PassageSource)`; CLI `node scripts/editorial.cjs --passage-semantics --stdin`; schema `schemas/semantic-scope-v1.schema.json`.

A separate bounded editorial report for 45 exact authored surfaces (including reviewed comma spellings). Annotates each of two predicates with turn-local UTF-16/code-point region and predicate spans, surface morphology (nonpast/past/dependent/conditional), lexical action polarity and explicit modality (unmarked, permission, prohibition, obligation, desire), plus a reviewed suffix cue where relevant. The conditional form たら is not a report of past occurrence; a prohibition (てはいけません) is not a claim that the lexical action occurred or did not occur. Positive polarity in an obligation means the embedded action is positive, not that the action occurred. Before/after forms have local form labels, not absolute temporal anchoring. Predicate roles are surface regions, not a dependency tree.

Reuse compound syntax quarantine for quotes, soft line breaks, long and over-budget sources; unknown examples remain unrecognized. Limits follow SYNTAX_LIMITS (128 total sentences, 64 per turn, 192 UTF-16 units, 524288 serialized bytes). No changes to previous analysis, learning handoffs or automatic credit. Automated editorial review, not native-speaker validation.

## 0.23.1 audit

62 exact reviewed forms. Permission not to act (なくてもいいです) has negative lexical action polarity and permission modality; contrast with prohibition (てはいけません), whose lexical action is positive under prohibition. Positive/negative possibility (かもしれません) is not factual assertion; ません within that expression is not automatically lexical negation. Obligation (ないといけません) is also positive lexical action under obligation. Negated desire and unsupported modal combinations abstain rather than resolve uncertain scope. Explicit question punctuation following a reviewed sentence now abstains without asserting speaker intent. Conditional labels never establish real past events. See [audit](AUDIT-0.23.1.md).
