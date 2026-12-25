# Actual production-render performance comparison, 26 December 2026

The latest independent GitHub main source `f6fec30d84654279188f9ddb725ec1f8f6828244` was rebuilt without modifying main or using its older packed release. It was compared with exact eighth review source `3f4e94eee199f8aa3992aae705026dfa05ca66ec`. Serial fresh Chromium profiles, same cloud computer, 640×400, Lite, ANGLE SwiftShader, offline, 5s stationary and yaw windows; order main-A, review-A, review-B, main-B. All four completed every one of 12 actual production stages, no page/harness errors. The rendering engine adapts buffer size, and this is not a physical graphics card or phone benchmark.

| Measured proxy | Main A / B | Review A / B | Two-sample midpoint |
|---|---:|---:|---:|
| Overview uncovered | 57.40 / 65.96 s | 54.24 / 52.97 s | 61.68 → 53.61 s (13.1% lower) |
| Day walking fully uncovered after input | 7.03 / 8.22 s | 6.49 / 5.38 s | 7.63 → 5.93 s (22.2% lower) |
| First contentful paint | 1.87 / 2.34 s | 2.18 / 1.62 s | 2.11 → 1.90 s (mixed) |
| Dry day yaw GL submissions/s | 0.73 / 1.09 | 1.27 / 0.92 | 0.91 → 1.10 (mixed) |
| Wet night yaw GL submissions/s | 1.64 / 2.01 | 1.45 / 1.06 | 1.83 → 1.26 (lower on both runs) |
| Overview orbit GL submissions/s | 3.29 / 3.12 | 3.10 / 2.74 | 3.21 → 2.92 (lower) |

Actual new GL programs created during day entry: zero in all four. Input-to-probe rAF and render buffers also recorded, but adaptive resolution, shader variants, cloud variation, and very few submitted frames per sample prevent a general frame-rate conclusion. Wet-night response is the next targeted profiling concern: the sampled submission rate was lower even while median draw-call counts were similar (448–455); the review A run created additional shader variants later in the wet-night sequence, but that does not establish a root cause. Do not remove visuals or weaken GPU fences on this evidence alone.

- [All comparison values](qa/SPRINT-PRODUCTION-PROFILE-COMPARISON-2026-12-26.json)
- [Main A](qa/SPRINT-PRODUCTION-PROFILE-MAIN-A-2026-12-26.json) / [Review A](qa/SPRINT-PRODUCTION-PROFILE-REVIEW-A-2026-12-26.json) / [Review B](qa/SPRINT-PRODUCTION-PROFILE-REVIEW-B-2026-12-26.json) / [Main B](qa/SPRINT-PRODUCTION-PROFILE-MAIN-B-2026-12-26.json)

GL submissions are timed CPU/GPU command submission events, not displayed frames-per-second. No device speed or measured real-campus geography claim. The comparison is diagnostic, not a release gate or deployment.

## Follow-up: existing Living Campus off diagnostic, 04:42 MYT

The actual ninth public pack (source `4437d5bdb9f3ea69d9d046351a0ac944006aca5f`, SHA `e0581e460a36eff29f21a307676d5b72b6b7a3c0c7a88cdb3992c23e57fd790f`) and same exact main package ran serially, review first then main, same local software renderer, Lite 640×400, existing `life=0` choice, longer 10s sampling windows. Both completed all twelve stages with no errors. The setting disables dynamic students/cats/shuttle and moving cars during the diagnostic; the player default remains unchanged.

| Measured proxy (one run each, not statistical) | Main life off | Ninth life off |
|---|---:|---:|
| Overview uncovered | 67.53 s | 85.27 s |
| Day walking fully uncovered | 2.43 s | 6.28 s |
| Wet-night yaw GL submissions/s | 2.86 (30 samples) | 2.88 (30 samples) |
| Median wet-night GL calls/submission | 379 | 396 |
| Wet-night drawing buffer | 354×221 | 354×221 |
| Dry day yaw GL submissions/s | 2.77 | 1.44 |

With living-campus off, the previously observed review wet-night submission deficit was not reproduced (nearly identical rate), which justifies targeted investigation of dynamic crowd/vehicle rendering and/or scene variation. It does **not** prove a specific root cause: sample lengths differ from the original, cloud load and other phases are highly variable, and these are software command-submission proxies. Do not silently disable campus life, reduce its appearance, or extrapolate a real-device speed from this diagnostic. [Main off](qa/SPRINT-PROFILE-MAIN-LIFEOFF-2026-12-26.json) / [Ninth off](qa/SPRINT-PROFILE-REVIEW-LIFEOFF-2026-12-26.json).
