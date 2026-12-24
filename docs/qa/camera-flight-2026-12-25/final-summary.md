# Production browser profile summary

SHA `6d33a1702790ddc4af6bbfa4253f5b302b7f75c418c8d80c0b020960cee6c10b` · partial-interrupted

Renderer: ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver); viewport: 960×540.

- First content paint: 1488.0ms; overview uncovered: 192395.9ms; startup longest task: 14282.0ms.
- Recorded ≥20ms 1024×640 texture upload stalls: full trace unavailable; do not infer zero.
- Day entry: first world submission 5852.6ms; uncovered 6119.3ms; actual GL programs created during entry: 0.0 (before click —, first draw —, end 178.0).

| Phase | GL submissions/s | Submission gap median/max (ms) | UI rAF p95/max (ms) | Programs created | Trusted moves | Input→observed rAF median/p95 (ms) |
|---|---:|---:|---:|---:|---:|---:|
| dryDayStationary | 0.2 | 3499.9/7499.6 | 16.8/150.1 | 0.0 | 0 | —/— |
| dryDayYaw | 0.32 | 2499.9/3716.5 | 16.8/116.7 | 0.0 | 185 | —/— |
| wetNightStationary | 0.2 | 4549.8/5783.1 | 16.8/200.0 | 0.0 | 0 | —/— |
| wetNightYaw | 0.19 | 4699.9/5733.1 | 16.8/266.6 | 0.0 | 173 | —/— |
| overviewStationary | 0.2 | 2016.6/5649.7 | 16.8/5899.7 | 0.0 | 0 | —/— |
| overviewOrbit | 1.36 | 633.3/1116.6 | 16.8/66.7 | 1.0 | 271 | —/— |

Shuttle UI: today; no confirmed marker.

Completed steps: startup, overviewDayBeforeEntry, firstPersonEntry, dryDayStationary, dryDayYaw, switchToWetDusk, switchToWetNight, wetNightStationary, wetNightYaw, returnToOverview, overviewStationary, overviewOrbit, openMore, openShuttleTimetable.
Errors: 0; failed steps: 0.
Partial: All planned camera timing windows completed. Additional production bus predicate was invalid: actual Christmas no-service row correctly preserves the next verified departure on Dec 28. Browser interrupted by operator instead of waiting out the erroneous test; no application error observed. Full frame/glSlow finalizer unavailable; production flight launch and later timetable steps not verified by this run.

- Actual production browser telemetry. GL submissions are not completed GPU/display FPS.
- Pointer timestamp→next observed probe rAF is a scheduling/input-response proxy, not end-to-end motion-to-photon latency.
- Slow GL trace records only calls taking at least 20ms; atlas dimension matches not independently proven asset identities.
