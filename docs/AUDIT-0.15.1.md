# KotobaBridge 0.15.1 — passage audit
Baseline 0.15.0 (3fb1b57f3453638b853cd8af03dc764626e59f1c).
The old packet schema admitted inconsistent lengths between pack, dialogue,
review and line count, and impossible per-passage count budgets. The schema
now enforces these relationships and rejects exact duplicate source/review
records. Runtime already regenerates source, checks text/identity/span and
rejects stale confirmations; no mapping or wire field has changed.
Regression: 81 complex synthetic combinations (mixed Unicode, punctuation,
CRLF and exact UTF-16/code-point offsets), original multi-turn tests and
17 malformed schema variants. CI pins the previous release for parity.
No language correctness, authorship, rights or app integration claim.
