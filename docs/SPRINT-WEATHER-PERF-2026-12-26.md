# Weather map: deterministic cold-start micro-optimization

Baseline `c8f380b9247493181abce86710bf833c674acb20` used a generic
`Float32Array.from` callback for each of 87,376 seeded octave-grid values,
then another callback invocation for each of 262,144 blue-channel values.
This narrow change fills the grids and blue channel with explicit LCG loops.
The original grid sizes, weights, per-pixel bilinear expressions, accumulation
order, exact Float32 grid conversion, 512×512 RGBA resolution and texture
flags remain unchanged. No asset, shader, threshold or visual was changed.

The new tests assert the existing required SHA-256
`7a0a67ba5bee376902db553b57a11021d32437b915d245d0b5673a0fbbdc0e21`,
texture allocation and sampling flags, and independently allocated deterministic
bytes across repeated calls. Both focused tests passed. The paired benchmark
also checks the hash and flags on every invocation before accepting a sample.

## Cold invocation measurements

Compare fresh Node 24.24.0 processes, module imported before timing, alternating
baseline/candidate then candidate/baseline to reduce order bias. This measures
only the first `weatherMap(T)` invocation (CPU + allocations/JIT), not total
page startup or GPU upload. The final source was tested on nine pairs:

| Metric | Baseline median | Candidate median | Median candidate/baseline paired ratio |
|---|---:|---:|---:|
| Wall | 123.019 ms | 79.192 ms | 0.7414 |
| Process CPU | 138.160 ms | 108.970 ms | 0.7916 |

An earlier 15-pair run of the semantically identical direct-loop prototype
also favored the candidate (wall medians 123.487→91.054 ms, paired ratio
0.8588; process CPU medians 139.564→119.946 ms, paired ratio 0.9675).
Broader interpolation caching variants were rejected after testing because
they were not reliably faster and/or used more scratch memory.

These are shared-cloud, CPU-only measurements; clock/CPU contention fluctuates
and OS/JIT background work can make process CPU time exceed elapsed wall time.
Results support the narrow optimization, not a guarantee for a user's device.
The full existing perf script was also attempted unchanged: its hash check
passed, but a concurrent-load run hit 134.1 ms (existing 120 ms limit), and an
unrelated floweringGate benchmark hit 190.3 ms (180 ms limit). Therefore no
claim that the whole perf gate or a real browser performance gate passed.

Reproduce the final paired check from the repo root:

```sh
git show c8f380b9247493181abce86710bf833c674acb20:src/age.mjs > /tmp/baseline-age.mjs
node scripts/qa/weather-map-cold-bench.mjs /tmp/baseline-age.mjs 9
node --test test/weather-map.test.mjs
npm run perf:check
```

Raw final paired results are `docs/qa/SPRINT-WEATHER-COLD-2026-12-26.json`.
This is a review-only change, pending integration and controlled browser/whole
suite checks. No main branch or deployment change.
