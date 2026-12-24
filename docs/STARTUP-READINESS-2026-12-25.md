# 25 December — truthful startup and renderer ownership

Baseline: GitHub main a427b0f, production HTML SHA-256 9a5ab5e8ac8c34b25e69e1863531788fea6770aedcbdca6631857a4ac442d0cf. This package addresses the difference between *submitting* a frame and *observing the graphics queue retire*, not a promise of whole-campus GPU precomputation or a physical-device FPS improvement.

## Actual baseline: false-ready behavior reproduced
Desktop normal production Chromium 158 / ANGLE Vulkan SwiftShader, 960×540 offline, no QA fast mode. Native application-owned WebGL fences observed (no forced readback or gl.finish); screenshots taken outside timing windows. The original actual normal path retired preparation fences but **deleted the first walking world fence after 10.006s without any observed signal**. It uncovered the initial overview while the overview's own first draw fence was still pending. The same premature reveal occurred in later handoffs.

| Actual baseline | Submitted fence at page ms | Observed fence completion at page ms | Uncovered UI at page ms |
|---|---:|---:|---:|
| Startup walking prime | 147,999.3 | not observed; deleted at 158,005.6 | 168,489.2 (overview) |
| Startup overview | 167,597.3 | 183,499.0 | 168,489.2 |
| First walking frame | 185,790.1 | 195,297.5 | 186,097.2 |
| Return overview | 200,670.4 | 204,998.4 | 200,970.6 |
| Resume walking frame | 209,961.0 | 218,861.6 | 210,315.3 |

First contentful paint 1,832ms, loader open observed 368.1ms, initial overview uncovered 168.489s, longest observed main thread task 14.159s (cold software-rendered startup), first walking entry input feedback 34ms and then uncovered ~1.905s, return overview ~3.071s, resume ~4.254s. Those uncovered times are not completed GPU display times. [Full run](qa/startup-readiness-2026-12-25/baseline.json).

## Implementation under validation
- Explicit ready/reason responses, strict program and final fences, context generation invalidation, at most two attempts, visible status and retry button; loader never substitutes pretend progress.
- Cold startup allows 60s per required GPU fence and 90s for asynchronous compiler completion; normal fast devices are not intentionally delayed. Context restoration wait bounded, fatal error preserves Retry. At original 10s timeout, the measured real queue was still pending.
- Complete startup walking prime and initial map draw fence before revealing overview; released walking and map entry screens require actual current-generation frame completion. Keep exact prepared-view cache for already prepared shaders/textures; do not wait on irrelevant whole-campus permutations.
- Exclusive rendering operations cannot start during first walking-frame fence. Map transfer holds and waits actual outstanding render/idle preparation; stale sync handles are discarded on context loss.
- The 22 original and new startup tests plus 11 additional ownership/loading tests passed in targeted runs. Actual normal browser candidate, full suite/performance checks and final pack still pending. Any longer uncover time must be reported honestly as actual waiting, not described as lower latency.

## Candidate D normal production proof (recovery-only refinements pending final E)

Exact D SHA-256 c92367e8b464b8661f136daaeb2799f4d62e5131aa0966283bb6222de435f715. Normal offline production, same desktop software backend and actual input sequence. Exit 0, no reported errors. First visible UI feedback after genuine click was 17.2ms, first contentful paint 1.800s, longest cold main task 15.259s. D observed actual walking prime fence creation at page 148,880.8ms and completion 198,389.3ms (**49.509s wait**); the overview's first actual fence completed at 202,774.8ms, before UI uncovery 203,299.1ms. Subsequent auto-refresh draws may start after a successful first frame; those aren't used as a claim that every future frame is ready.

| Actual transition | Baseline uncovered latency | D uncovered latency | D first real route-specific fence observed |
|---|---:|---:|---:|
| Cold overview | 168.489s | 203.299s | 202.775s page time (preload walking and map both retired) |
| First walking entry | 1.905s | 8.007s | 7.435s after click |
| Return overview | 3.071s | 8.493s | 6.986s after B |
| Resume walking | 4.254s | 16.342s | 15.933s after click |

This is a correctness fix, **not a throughput or load-time improvement**. Original release revealed prematurely; in D, each required first-view fence is explicitly observed before removing the cover. The elapsed time is higher on software rendering because it waits for real completion; the 49.5s first walking prime makes actual rendering workload a high-priority bottleneck. Original baseline eventual entry fence completed ~11.1s after click even though UI uncovered at 1.9s. Browser profiling revealed major cold startup stalls and software GPU slowness remain. [Candidate D full run](qa/startup-readiness-2026-12-25/candidate-d.json).

The final E candidate adds two recovery-only guards: reject stale map handoff after a fast context generation change and keep terminal error/reload state visible when restoration comes after the bounded retry window. Both must pass fresh normal and separately fault-injected browser tests before release.

### E build and expanded automated checks
E packed normal production SHA-256 `322cda7373f5c7f4648b50ab87652fa7db39e652cd58d03f789a61e64f9fabe7`. The first full run was 818/819 because the older software-camera test double lacked WebGL `clientWaitSync` and the mandatory first-frame wait. The fixture was updated to model the real fence API and explicitly require a signaled first frame before disclosure; the existing orbit coalescing, resize, capture, context-loss and handoff assertions were preserved. No application change to silence the test was made. Final full suite **819/819**, no skips; `npm run perf:check` **22/22**; Vite build and single-file pack succeeded. E normal actual-browser and separately fault-injected context recovery outcomes are being verified.

### E normal production acceptance
Actual normal SwiftShader run exited 0 with no errors. First contentful paint 2.336s; loader-open observed 341.2ms (rAF proxy rather than compositor paint). Cold overview uncover 220.503s; longest main task 14.393s. All actual normal interactions were performed using the original interface, trusted mouse click and W/B keyboard input.

| Actual transition | E observed first requested GPU completion | E UI uncovered |
|---|---:|---:|
| Cold walking prime | page 215.043s (46.296s after its submission) | initial map remains covered |
| Cold overview | page 220.123s | page 220.503s |
| First walking | 8.098s after click | 8.689s |
| Return overview | 6.610s after shortcut | 8.075s |
| Resume walking | 14.068s after click | 14.500s |

The first entry's observed UI feedback 14.3ms, overview return 51.5ms, resume 11.9ms. Baseline reveal was earlier than its *actual completed frame*, as shown above; E corrects that ordering. E is not faster overall on SwiftShader; first-frame GPU waiting is the intentionally exposed real cost, not an artificial progress delay. Later normal refresh draws may be pending, and future views can still require unseen assets. Cold startup still has long tasks. [Exact E normal run](qa/startup-readiness-2026-12-25/candidate-e.json). Independent actual one-shot context loss/restoration verification underway.

### E visual review and forced fault observation
Visual review of actual normal default entry shows the previous Gate 1 place title expired under the new longer covered first render. The scene artwork is unchanged, but this is a real interface regression (the user asked for clear place-name arrivals). Do not claim E complete. The first one-shot WebGL context diagnostic injected a real loss at 147,427.4ms, actual loss event at 171,856.2ms, restored event at 172,905.4ms. The diagnostic initially stopped on an overstrict capture-microtask assertion; raw mutation records show the loader stayed open and visible Reload appeared at 171,859.5ms (3.3ms after the loss event); at 172,929.9ms the actual restoring state was shown. No premature ready mark or browser app exception was observed before the harness stopped. The corrected diagnostic asserts actual observed UI state between loss and restore, not listener ordering, and retains all later actual-frame/fence/interaction assertions. Post-restore completion was not tested in that first run.

F adds deferred actual place/era titles and controls until successful walking-frame reveal, without new CSS style or artwork. It also closes the ordinary software overview sync failure path: only numeric SIGNALED can retire the outstanding sync, a true invalid sync/stall fails closed with existing Reload UI, and handoff refuses an unconfirmed/cancelled queue. Ordinary hardware frame cadence remains unfenced. The 16 combined focused ownership/overview/caption tests pass; final F full suite, normal visual and separate actual fault proof underway.

### F final normal production verification
F exact production SHA-256 `de94dd1f4a41e21fbf6d913aad1a81c95363aa5161ba277c8d2c87114d8f06bd`. Full suite **825/825**, perf **22/22**, normal production build and pack passed. Actual offline normal Chromium session at 960×540 exited 0 with no errors. First contentful paint 1.704s; longest cold main-thread task 15.362s. This confirms correct actual readiness ordering and restores visible arrival UI, not 60 FPS or faster overall startup.

| Actual transition | F observed required first GPU fence | F revealed UI |
|---|---:|---:|
| Cold walking prime | page 219.326s (46.126s wait) | still covered |
| Cold map | page 225.192s | page 225.772s |
| First walking | +8.490s | +9.011s |
| Return overview | +6.661s | +6.999s |
| Resume walking | +17.100s | +17.618s |

The actual first walking fence record shows title/hints absent during the covered frame and a later first uncovered observation contains **Gate 1 / 2026** and help visible; the original native F screenshot clearly shows both. The resumed walk's actual first uncovered frame contains `2026 / SETAPAK` and help visible. This fixes the confirmed E timing regression without changing campus appearance. [Final normal production run](qa/startup-readiness-2026-12-25/candidate-f.json). Separate real context-loss proof is underway.

### F actual graphics context-loss recovery — PASS
The one-shot diagnostic uses real `WEBGL_lose_context` on the final startup walking render, not a fake error label or a mocked WebGL context. Exact production F SHA as above. The extension injection occurred at page 166.314s; actual browser loss event 193.513s (driver delay), actual retry-visible loader mutation 193.515s, and actual restore event 194.575s. The cover never disclosed the campus during the lost/unprepared generation. Real restored-generation walking fence completed at 249.254s, then actual restored-generation map fence at 257.217s; the observed loader-close mutation was 258.074s. The original restored actual map screenshot is preserved. Trusted first-person click, W, B map return and Resume walking were executed after restoration; final walking scene visible, no application page errors. All five diagnostic acceptance steps passed. Console contained three WebGL INVALID_OPERATION warnings about attempts to delete an object not belonging to the restored context. No page exception or visible failure resulted in this test; the stale deletion path is a specific follow-up issue, not a zero-warning claim.

This was a separately fault-injected resilience check, not a performance benchmark. It does not prove every possible GPU driver reset, but does prove actual tested loss/restore and renderer ownership. [Actual context recovery record](qa/startup-readiness-2026-12-25/final-f-context-recovery.json). Reproduce with `CHROMIUM_PATH=/tmp/chromium FAULT_OUT=/tmp/tarumt-context.json node scripts/perf-context-recovery.cjs play/index.html`.

## Next measured performance work
- Actual wet mirror census: 545–608 nested draws and 729,986–782,645 triangles at Gate 1, with 21.8–26.4% padded texture area sampled. Strict candidate inventory alone is small; a target-local scissor prototype is not enabled in the shipped release. See [actual census and conservative tests](qa/next-walking-gpu-2026-12-25.md).
- Attribute major cold synchronous tasks using diagnostic-only stage markers and CDP timeline, then optimize measured stages without skipping the required actual first-frame fence.
- Optional extended CITC/Gate 2 cinematic route and official CITC atrium/PV reconciliation remain separate proposals requiring live visual acceptance. Do not mistake them for shipped changes.
