# Road pavement index construction: exact numerical parity

The first-person moving cars and coach query the original rendered asphalt triangles for their tyre contacts. Do not change road heights, tyre locations, sample counts, ray tolerance, colliders, or visual geometry to make this path faster.

This candidate retains the **identical existing query loop, string cell keys, triangle order, winding, barycentric arithmetic and height-reference filter**. During index construction only, read the exact same transformed position components directly instead of allocating three coordinate arrays plus an index accessor closure per triangle; retrieve/insert the existing bin once. The original road mesh, grade and renderer are untouched.

Use `node --expose-gc scripts/qa/vehicle-pavement-index-ab.mjs proof.json` (defaults to the eighth certified review source `b3d20538cf659902ebc2771db2464c13d97bb3a4`). It builds the repository's actual graded Full and Lite road scene fixtures, checks 90,450 queries per tier along both real in-game vehicle circuits and across tyres/road flanks, with **Object.is** equality including original nulls, then runs five alternating paired construction measurements and repeated query timing. All 180,900 samples identical; Lite 90,440 hits / 10 null, Full 90,441 hits / 9 null. The existing nulls are not changed or claimed to be new defects; this is a differential road-index check.

| Scope | Baseline median | Build-only candidate median |
|---|---:|---:|
| Lite index construction | 114.10 ms | 72.08 ms |
| Full index construction | 152.50 ms | 86.56 ms |

All ten paired construction observations were quicker for this candidate on the local CPU. Actual browser startup is much broader and subject to variation; do not convert this segment's roughly 37%/43% improvement to a claim for end-to-end loading or hardware FPS. Query timing varies despite literally unchanged lookup code, so no claim is made for live query speed. A second experimental nested numeric map also built faster but had inconsistent Lite query timings; **not shipped** to avoid changing the hot lookup path without reliable benefit.

- [Exact build-only parity and timings](qa/SPRINT-PAVEMENT-INDEX-BUILD-AB-2026-12-26.json)
- [Rejected nested-map diagnostic](qa/SPRINT-PAVEMENT-INDEX-NESTED-DIAGNOSTIC-2026-12-26.json)
- Existing moving-vehicle contact tests plus added negative-cell, overlapping-height, non-road/under-car-shadow exclusion and out-of-range probes. Full integrated release gates remain required.
