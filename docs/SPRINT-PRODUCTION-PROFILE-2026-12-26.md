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
