# KotobaBridge 0.16.0 — corpus audit
Baseline 0.15.1 (df88f812f3821bea26494dc88202eaa1abb20f40).

- New separate bounded corpus contract aggregates verified local passage
  packets, not imported claims. Refuses duplicate IDs, malformed source,
  unsupported expected concepts, strict wire aliases and excessive aggregate
  budgets; no partial report on failure.
- Review flags include candidate coverage, absent expected concepts, possible
  later-lesson concepts, lexical/grammar uncertainty and exact repeated text.
  No original text or packet digest is returned; caller entry IDs remain.
  These signals cannot decide correctness, rights, meaning or approval.
- 145 local Node tests; 162 passage comparisons (576 selections), 243 single-line
  packets (810 handoffs), reader and consumer baseline parity. Corpus schema
  positive and 9 negative variants; earlier schemas and native pack paths
  preserved. CI compiles CommonJS and ESM consumers.
- No actual Studio corpus was imported or evaluated; only original synthetic
  examples. No application changes, learner state or pedagogical efficacy claim.
