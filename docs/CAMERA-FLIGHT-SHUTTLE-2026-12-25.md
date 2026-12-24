# 25 December 2026 — responsive camera, cinematic flight and shuttle timetable

Baseline GitHub main: `adf4c65`. This is an incremental release of the existing TAR UMT game; no map datum, walking collision controller, original logo, V11 sky/film shaders or protected scene architecture was replaced.

## Changes
- `src/frame-policy.mjs`, `src/main.mjs`, `src/startup-view.mjs`: identify active look input independently of walking keys, defer idle GL programming until the view is settled. This avoids background program queries competing with actual turning.
- `src/static-world.mjs`, `src/frame-budget.mjs`, `src/clip-visibility.mjs`: keep constant parent transforms from dirtying every descendant, keep dynamic children updated, avoid repeated nested reflection matrix traversal, reject reflection work conservatively only when every reflector triangle is outside the clip volume.
- `src/startup-view.mjs`, `src/campus-evening.mjs`, `src/overview/model.mjs`: software revisit checkpoints require the actual material program map and exact layout/context/version. A completed no-work revisit skips redundant preparation; the real texture upload/fence path remains for new work. Explicit custom lighting atlas and shader uniform texture preparation moves those known uploads into the existing loading phase.
- `src/overview/camera.mjs`, `src/overview/gpu-fence.mjs`, `src/overview/portal.mjs`: software-only single outstanding overview frame, coalesced pointer state, actual GPU queue drained during world/map handoffs. Hardware follows its existing normal rendering path. No geometry quality change.
- `src/campus-tour.mjs`: 95s guided Gate 1 → Arena logo → Skyfield → DTAR → Library → Yum Yum → Gate 1 landing. Smooth easing with continuous spatial segments, conservative live collision sweep, real existing camera/lighting; original 27s Arena and free flight retained. No invented interiors or unvalidated low-altitude shortcuts.
- `src/overview/bus-schedule*.mjs`: editable offline published timetable in MYT, date/route/direction filters, next scheduled departure (not a live ETA), source notices and map bus pin access. [Official reference and limitations](map-evidence/tarumt-bus-timetable-2026.md).
- Existing visual assets, map, campus geometry, NPCs, buses, rain, fog, night lighting, English UI, original loading design and offline packaging retained.

## Real profiling
Measured in Chromium on the same 960×540 SwiftShader software environment. GL submission samples are not displayed FPS; the raw data and comparison distinguish these and UI rAF. No physical GPU claim. Exact raw controller samples and browser telemetry are retained in the native proof ZIP. See [baseline evidence](qa/camera-flight-2026-12-25/baseline.md).

The first isolated camera candidate did not improve steady-state software throughput: 5 dry/day submissions and 3 wet/night submissions per 15 seconds in both runs. First submitted frame after turning became faster (day 1.875→1.508s, wet 3.117→1.341s), while median frame spacing did not improve. Wet-night idle shader additions fell from 29 to zero; the baseline additions occurred during the idle warm-up, not actual drawn frames. Cold time increased in this single run (182.0→195.4s). These are observed measurements, not hardware or repeatability guarantees.

The combined production build (exact packed SHA-256 shown below) then received its own matched 960×540 browser run. Observed so far:

| Metric | Original baseline | Camera-only intermediate | Final combined |
|---|---:|---:|---:|
| First loading-dialog observation | 284ms | 307ms | 438ms |
| First contentful paint | 1.756s | 1.780s | 1.488s |
| Cold longest main-thread task | 15.456s | 13.481s | 14.282s |
| Cold UI rAF p95 interval | 216.6ms | 233.3ms | 250ms |
| Sampled JS heap at cold overview | 254MB | 254MB | 269MB |
| Cold overview uncovered (preloads walking world) | 182.017s | 195.429s | 192.396s |
| Overview day-button observed DOM feedback | 1,704ms | 1,809ms | 40ms |
| Overview day-button first GL submission | 1,741ms | 1,810ms | 617ms |
| Day first-person first GL submission | 27.980s | 26.139s | 5.853s |
| Day first-person uncovered | 28.264s | 26.489s | **6.119s** |
| Day entry longest main-thread task | 554ms | 487ms | 209ms |

The final day entry took about 78% less observed time than the original baseline; the cold software startup was about 6% longer. Final first-person observed click feedback was 13.6ms; prior pointerdown/click instrumentation differs, so no precise cross-run speedup is asserted for that metric. This demonstrates a meaningful transition improvement rather than a solved cold-loading problem. GPU memory and physically presented frames were not available from this software environment. The matched 15-second camera windows confirm a substantial **overview input** improvement, but not a completed first-person FPS fix:

| Actual desktop software-browser measurement | Baseline | Final |
|---|---:|---:|
| Dry first-person draw submissions/s | 0.32 | 0.32 |
| Dry median submission interval | 2.733s | 2.500s |
| Dry drag to first submission | 1.875s | 2.132s |
| Wet first-person draw submissions/s | 0.19 | 0.19 |
| Wet median submission interval | 4.333s | 4.700s |
| Wet drag to first submission | 3.117s | 3.473s |
| Wet median GL calls per submission | 1,146 | 1,070 |
| Overview orbit UI rAF/s | 1.49 | 59.56 |
| Overview orbit UI rAF p95 interval | 1,450ms | 16.8ms |
| Overview orbit observed input median | 1,096.4ms | 5.7ms |
| Overview orbit trusted pointer moves | 14 | 271 |
| Overview orbit GL submissions/s | 0.93 | 1.36 |

The software-GPU queue guard means much more responsive input and UI rendering during map orbit. Main-scene pixels remain software-GPU limited: no stable 60 FPS or consistent first-person yaw latency improvement is claimed. The overview stationary submission cadence is deliberately lowered by the fence rather than filling the GL queue; hardware remains unaffected by this fence. Both original and final runs used the same visual preset and adaptive software buffer policy. The final production timed camera windows ran with zero recorded app errors. Opening More → Shuttle also showed the correct December 25 no-service status and next dated departure December 28 10:30. A supplemental test-harness predicate mistakenly expected no future departure; that optional smoke was stopped and the predicate corrected, not an app failure. The optional production flight-menu launch and full-run frame/atlas finalizer did not complete; the independent full QA runtime (both eras, legacy/manual, bus menu and pin) passed. Actual final timed phase statistics remain recorded.

## Actual guided-flight acceptance
The named QA packed HTML SHA-256 was `5211f4bb4e4f6798c0a7d414ed16cb86ff4205741a7b0c41c597cc577b517049` (debug-build artifact, not the distributable). Desktop Chromium used the normal film/shaders and actual live scene with 2,820 colliders; fixed game-controller steps, not real-time playback.

| Runtime route audit | 2026 | 2126 |
|---|---:|---:|
| Controller steps over 95 route seconds | 2,375 | 2,375 |
| Actual capsule collision failures | 0 | 0 |
| Additional +1m radial margin contact failures | 0 | 0 |
| Missing actual ground support | 0 | 0 |
| Feet below ground by >3cm | 0 | 0 |
| Minimum feet / eye clearance | 0m / 1.68m | 0m / 1.68m |
| Position error vs authored route | 0m | 0m |
| Maximum displacement per 40ms step | 0.466m | 0.466m |
| Landing ordinary forward/back movement and G map | passed | passed |
| Actual chapter PNGs | 10 | 10 |

All ten 2026/2126 paired camera positions, yaw and pitch match exactly. The same camera shows genuinely distinct era pixels. The original 27s guided roof flight completed; manual flight started on the real roof and ascended from y=21.317m to y=29.048m. Screenshots are real game WebGL captures with no fast-mode graphics override; software shadow aliasing and aerial framing limitations are visible, not retouched away. The Arena logo is dim in the existing dusk lighting, and DTAR/Library/Yum Yum are mostly roof-context views rather than detailed facade tours. Full real-time playback and hardware FPS are not claimed.

## Next evidence-backed work
- [CITC setback, Melati walkway support and lighting](map-evidence/next-campus-reference-audit-2026-12-25.md).
- [Overview traffic/terrain frustum study](qa/next-overview-optimization-2026-12-25.md): traffic-only 48.5% fewer submitted triangles estimated against 24 source-driven views with unchanged batches; this is not a measured FPS gain.
- [First 2126 hidden-era resource preparation](qa/next-era-warmup-2026-12-25.md): exact transition material variants, actual shadow casters, local texture and vertex-buffer coverage; benchmark in normal production instead of deterministic QA.
- Extend the cinematic route to CITC and lower verified facade viewpoints only after a fresh conservative collision replay; currently the three DTAR/Library/Yum Yum shots are aerial context.

## Limits
- The first full 2126 chapter capture took roughly 110s in fixed-step QA on software rendering. That harness deliberately disables normal startup/idle preparation and performs synchronous frame readback, so this is evidence of expensive cold era resources, not a production transition timing. Normal production still needs a matching era-switch profile.
- The software renderer cannot demonstrate stable 60 FPS. A repeatable desktop GPU and actual PC measurements remain required.
- The cinematic flight is a game-space route, not proof of surveyed campus coordinates or a real-time encoded video. The separate deterministic browser replay validates all live collision checks and chapter views.
- No unverified shuttle arrival time or external route coordinate is inferred. Official evidence is dated; no service beyond known published dates is guessed.

## Regression checkpoint
`npm test`: **789/789 passed**, zero failed, skipped or cancelled. This includes original terrain/contact, route, protected rendering, traffic, and architecture suites plus new camera/flight/shuttle tests. The nine existing protected visual/grade/collision/map modules were compared byte-for-byte with baseline; no changes.

The actual browser test also passed the shuttle panel from More and the existing Wangsa Maju map marker. At the deliberately fixed December 25 MYT date, it showed no service (Christmas) and next scheduled departure December 28, 10:30, with official links and the explicit “Not a live ETA” qualifier. Browser offline execution completed with zero page/network errors. [Runtime acceptance summary and camera pairs](qa/camera-flight-2026-12-25/flight-runtime.json) · [Screenshot manifest](qa/camera-flight-2026-12-25/flight-screenshot-manifest.md).

`npm run perf:check`: **22/22 passed** in isolation. `npm run build` and `npm run pack`: passed. The production release and `play/index.html` bytes are identical at SHA-256 `6d33a1702790ddc4af6bbfa4253f5b302b7f75c418c8d80c0b020960cee6c10b`; the debug proof artifact is not published.

[Final production timing summary](qa/camera-flight-2026-12-25/final-summary.md) · [Final production phase data](qa/camera-flight-2026-12-25/final.json). Overview orbit created one program in the final run; the full post-run atlas event trace was unavailable after the optional smoke interruption and is not estimated.
