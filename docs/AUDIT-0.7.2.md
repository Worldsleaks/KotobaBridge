# KotobaBridge 0.7.2 — deep scan

## Findings and hotfixes

The original dictionary consumer validates every line on every access. This
is a correct trust boundary for mutable input, but expensive for repeated
dialogue in a large asset. An opt-in indexed snapshot uses the existing
validator once, recursively read-only detached line data, an ID dictionary
and selected-line revalidation. The old dictionary API remains unchanged.
A snapshot cannot alias the original source or a returned line. No global
cache or runtime Node process, no change to schema/mapping.

Repeated identical dialogue also caused redundant JavaScript analysis.
Projection is reused only inside one build. Each emitted line retains
its distinct ID, its own nested hints and counts against byte, line,
source, hint and candidate limits; one extra repetition still fails
when the global bounds would be exceeded. The output remains deterministic.

## Verification

95 Node tests; prior JSON schema and archive checks; 27 exact native
JS/Godot context envelopes and 29 rejected invalid files from 0.7.1.
New stress asset: 128 lines, 4,096 hints, 8,192 candidates, 2,011,604 bytes
in the local runtime. 128 indexed lookups, 5 full-pack parity checks,
invalid source/assets, source and returned-line mutation isolation, and
indexed context envelope parity. Godot 4.8 headless locally and pinned
4.7.2 in CI.

One local diagnostic run measured about 1.09 s load, 0.35 s indexing,
0.259 s for 128 indexed lookups, and 1.053 s for five legacy lookups.
This is a synthetic maximum-budget workload, not a device performance
guarantee; timings are logged but not gating CI. Index startup and memory
cost must be checked on target devices. Real gameplay and Windows/iPad UX
are not tested here. A trusted host must not modify the index's internal
fields; it is not a security sandbox or authentication mechanism.

Reproduce: npm run check; bash test/godot-pack-smoke.sh;
bash test/godot-pack-load.sh; Python schema/archive checks; npm pack --dry-run.
No Hikari or Nihongo Life changes.
