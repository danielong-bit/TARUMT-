# TAR UMT performance engineering — 2026-12-25

## Version and scope
Base: `de5f8cf12b7cf64ac2def1bc7cc9000d673e7398`. Source checkpoints: `0c81b03`, `f479607`, `54f9835`, then frozen first release `5ebf66c`; adaptive tuning `688f55c`, synced offline build `22ba8c1b75b054e5e8b289193aa86ed81b241678`. The first four checkpoints were verified against GitHub. Software compatibility work was additionally pushed as 67df59f, and its packed build as 7c1fce0f6245534670a184fa3ba9d9acf77317e3. Source and packed HTML were fetched back and matched the local tree exactly. Site version 20 is published from the same compatibility HTML at https://tarumt-living-campus.jocoseanchovy17.chatgpt.site (private access unchanged).

Compatibility production HTML SHA-256: `7603dd09567ec7bf5987fb1fbe1c2c2e538f182f44cf6e5d160e1097a51f3209`.

No original loading logo, paper-plane, bus, skyline, cat, shader atmosphere, architecture or performance-audit assertion was replaced. The accompanying hash ledger records 30 named/protected/visual/guard files identical to baseline.

## Actual browser measurements
Chrome headless, actual production single-file `file://`, 960×540 viewport, ANGLE SwiftShader, no real GPU and no KHR_parallel_shader_compile. Baseline, candidate1 and first release were recorded with varying concurrent engineering/test load. The adaptive and compatibility runs were deliberately isolated from unit tests through their cold-entry observations. These are diagnostic observations, not a controlled hardware benchmark. rAF is an animation callback signal, not a measured displayed frame or GPU FPS; GL draw samples are submission observations.

| Metric | Baseline | Candidate1 | First release | Adaptive (isolated) | Compatibility (isolated) |
|---|---:|---:|---:|---:|---:|
| First contentful paint (ms) | 3568.0 | 1656.0 | 2456.0 | 1860.0 | 1684.0 |
| First open loading rAF (ms, scheduled) | 379.0 | 140.1 | 126.7 | 179.3 | 131.7 |
| Overview fully uncovered (ms) | 53810.1 | 42355.0 | 61807.5 | 49310.7 | 44963.3 |
| Startup longest main task (ms) | 7869.0 | 5627.0 | 7648.0 | 3998.0 | 6090.0 |
| Startup rAF p95 interval (ms) | 649.9 | 633.3 | 166.6 | 183.3 | 466.6 |
| Startup rAF callbacks/s | 4.9 | 6.3 | 11.2 | 12.7 | 6.1 |
| Click event → observed DOM state (ms) | — | 58.8 | 89.5 | 38.1 | 170.9 |
| First actual walking draw (ms) | 148680.1 | 87311.9 | — | — | 100063.9 |
| Fully uncovered first-person (ms) | 154913.1 | 105077.8 | — | — | 101330.4 |
| Entry longest main task (ms) | 22480.0 | 17805.0 | 3789.0 | 14015.0 | 16163.0 |
| Entry total long-task busy (ms) | 80992.0 | 59585.0 | 31293.0 | 40311.0 | 46944.0 |
| Entry rAF p95 (ms) | 483.3 | 283.3 | 83.4 | 83.4 | 366.7 |
| Entry added GL programs | 194 | 154 | 133 | 139 | 154 |
| Entry CDP JS heap (MiB) | 86.5 | 85.1 | — | — | 90.6 |

The first release improved responsiveness dramatically but timed out in the contended first-person attempt: ~203s after click, no actual world frame. It was **not a pass**. The adaptive batch sizing was introduced specifically to reduce that cost but also timed out at 180.872s on the isolated run, no actual first-person frame. Compatibility restores the earlier tested software warmup strategy rather than blocking on broad texture preparation. Candidate1 did enter but had a 17.138s texSubImage2D call; it was an intermediate experiment, not a release.

## Interaction coverage and limitations
- baseline: recorded phases startup, firstPersonEntry, walkWASD, era2126, era2026, pauseMenu, resumeWalking. Errors: [].
- candidate1: recorded phases startup, firstPersonEntry. Errors: [].
- final: recorded phases startup, firstPersonEntry. Errors: [{'type': 'harness', 'message': 'page.waitForFunction: Timeout 200000ms exceeded.'}].
- adaptive-isolated: recorded phases startup, firstPersonEntry. Errors: [{'type': 'harness', 'message': 'page.waitForFunction: Timeout 180000ms exceeded.'}].
- fallback: recorded phases startup, firstPersonEntry, walkWASD, era2126, era2026, walkLight1, walkLight2, walkLight3, pauseMenu, resumeWalking, openMap, mapLibraryCard, teleportLibrary, returnToOverview, overviewDay, overviewNight, openOverviewTools, openWeatherPanel, overviewSunset, overviewRain, resumeInRain. Errors: [{'type': 'harness', 'message': 'locator.click: Timeout 30000ms exceeded.\nCall log:\n\x1b[2m  - waiting for locator(\'#oa-start\')\x1b[22m\n\x1b[2m    - locator resolved to <button title="继续步行" type="button" id="oa-start" aria-label="继续步行">…</button>\x1b[22m\n\x1b[2m  - attempting click action\x1b[22m\n\x1b[2m    2 × waiting for element to be visi.
- Mobile emulation (390×844, same software GPU, concurrent full tests): no completed timed phase. The timed smoke reached FCP 6.216s, 23 shaders, no GL draws by last sampled 83.864s, longest task 41.191s; 100s budget expired before overview uncovered. Not a pass and not a physical device. Profiling time budget reached; only completed stages are verified.

Compatibility completed actual first-person entry at 101.330s versus baseline 154.913s. Largest recorded texSubImage2D 1.0875s versus baseline 5.159s; longest entry main task 16.163s remains unacceptable for a smooth frame. It retains the measured workable software path while hardware uses newer asynchronous/cache handling.
The compatibility desktop run reached overview weather and map/teleport interactions; the attempted resume-in-rain harness stopped because the start button was hidden while the weather tool remained open. The harness now closes that panel, but that corrected sequence, flight and photo performance were not verified. There were no application pageerror/network failures in that run.
Software walking had no fresh GL submissions during the short WASD interval despite ~54.8 rAF callbacks/s; overview GL submissions were about 3–5/s. Do not treat either rAF or CPU microbenchmarks as rendered FPS. Entry CDP JS heap ~90.65MiB vs ~86.46MiB baseline; GPU memory and long-run leak-free behavior were not measured.

### Warm interaction observations (actual recorded phases only)
| Build / phase | Event → observed DOM (ms) | First GL sample (ms) | elapsed test window (ms) | GL submission samples | Longest task (ms) |
|---|---:|---:|---:|---:|---:|
| baseline / walkWASD | — | — | 6026.6 | 0.0 | 1754.0 |
| baseline / era2126 | 2.5 | 9385.4 | 9477.5 | 1.0 | 8980.0 |
| baseline / era2026 | 315.6 | — | 2403.1 | 0.0 | 0.0 |
| baseline / pauseMenu | 3.2 | — | 14869.3 | 0.0 | 106.0 |
| baseline / resumeWalking | 147.9 | — | 1147.2 | 0.0 | 184.0 |
| fallback / walkWASD | — | — | 4581.7 | 0.0 | 0.0 |
| fallback / era2126 | 13.5 | — | 4553.6 | 0.0 | 0.0 |
| fallback / era2026 | 560.2 | — | 4065.5 | 0.0 | 0.0 |
| fallback / walkLight1 | 102.4 | — | 1159.7 | 0.0 | 0.0 |
| fallback / walkLight2 | 9.4 | — | 942.8 | 0.0 | 0.0 |
| fallback / walkLight3 | 7.8 | — | 1080.4 | 0.0 | 83.0 |
| fallback / pauseMenu | 44.7 | — | 910.5 | 0.0 | 0.0 |
| fallback / resumeWalking | 18.6 | 11112.9 | 14748.4 | 1.0 | 4029.0 |
| fallback / openMap | 344.0 | — | 1749.5 | 0.0 | 279.0 |
| fallback / mapLibraryCard | 1609.6 | 1630.0 | 1653.5 | 1.0 | 0.0 |
| fallback / teleportLibrary | 885.1 | — | 5348.9 | 0.0 | 2163.0 |
| fallback / returnToOverview | 217.1 | 419.8 | 495.0 | 1.0 | 169.0 |
| fallback / overviewDay | 38.8 | 59.5 | 769.6 | 3.0 | 0.0 |
| fallback / overviewNight | 28.1 | 40.2 | 727.6 | 3.0 | 0.0 |
| fallback / openOverviewTools | 31.0 | 34.5 | 389.4 | 2.0 | 0.0 |
| fallback / openWeatherPanel | 69.0 | 76.4 | 485.3 | 2.0 | 65.0 |
| fallback / overviewSunset | 182.9 | 217.2 | 896.0 | 3.0 | 152.0 |
| fallback / overviewRain | — | 44.7 | 821.4 | 4.0 | 0.0 |
| fallback / resumeInRain | — | 210.6 | 30028.3 | 57.0 | 161.0 |

## Implemented
- Incremental campus construction, exact texture/program warm-up including directional depth/shadow and reflected-frustum variants; restored real shader/attribute/uniform cache and per-renderer resource lifetime, genuine fence polling with adaptive software batch sizes.
- Static mesh instancing with bounded work and equal transforms/bounds; Gate 1 shadow throttle terminal state and dual-arm QA-state reference fixed.
- Cooperative NPC route preflight, off-district route-clock broad phase, schedule cache, reduced-motion fixed bird buffers, skeleton texture disposal, traffic height reuse.
- Cold overview construction staged; map-return feedback before first draw; draft rebuild latest-wins with shared-resource-safe disposal; real rendered photo/correction capture with asynchronous JPEG; guide relief computed in bounded slices with byte-identical contour/shade output.
- Arena apron conforming slab cuts, DTAR local compact refinement within same 512-vertex limit and tolerance. Original 3 failures resolved; actual broader test 10,201 positions/tier (6,368 intersections) found no new terrain penetration. Existing 39 outside-target sole offsets unchanged.

## Verification
- npm-test.log: ℹ tests 762, ℹ pass 762, ℹ fail 0, ℹ cancelled 0, ℹ skipped 0, ℹ todo 0.
- npm-test-fallback.log: ℹ tests 762, ℹ pass 762, ℹ fail 0, ℹ cancelled 0, ℹ skipped 0, ℹ todo 0.
- perf-check.log: 22/22 checks passed.
- perf-check-fallback.log: 22/22 checks passed.
- Both release and play/index.html matched on each completed pack; latest SHA above. Production build and pack passed.
- Startup targeted tests on adaptive and compatibility tuning: 7/7 each. All original test assertions were retained; new regression tests added.

## Remaining engineering
No claim of stable 60 FPS, no claim all cold/warm transitions are fixed. Test actual hardware GPU desktop and mobile; compare exact same build on a real GPU and capture frame presentation/GPU memory with DevTools, not only rAF. Further optimize software texture upload/GL link queue if first-person latency still exceeds target. Keep original visual quality and protected modules.

## Reproduce
```sh
npm ci
npm test
npm run perf:check
npm run build
npm run pack
cp release/TAR-UMT-The-Campus-After.html play/index.html
CHROMIUM_PATH=/tmp/chromium PROFILE_OUT=/tmp/profile.json PROFILE_BUDGET_MS=240000 node scripts/perf-browser-profile.cjs play/index.html
```
Use `GPU=hardware` only on a GPU-capable machine; `PROFILE_MOBILE=1` is browser touch emulation and not a physical phone. Raw browser reports and build/test logs accompany the delivery.
