# 25 December — hidden-era resource preparation and reference corrections

Baseline: GitHub main `55aa063`, exact production HTML SHA-256 `6d33a1702790ddc4af6bbfa4253f5b302b7f75c418c8d80c0b020960cee6c10b`.

## Actual production era baseline
Normal desktop Chromium / SwiftShader, trusted T keyboard events, final-screen film blend uniform and the existing application-owned nonblocking GPU fences. Not fixed-step QA and not hardware FPS.

| Actual transition | Settled final era fence | New GL programs |
|---|---:|---:|
| First 2026 → 2126 | 39.762s | 30 |
| Return to 2026 | 24.654s | 0 |
| Repeat 2126 | 27.111s | 0 |
| Repeat 2026 | 20.261s | 0 |

First T: UI response 13.2ms, first changed composite submitted 3.602s and corresponding GPU fence completed 16.680s, settled composite submitted 29.317s. 26 new programs by first changed draw, 30 by settled endpoint, 60 shader compiles, 12 texture calls / 197,632 known bytes, 566 buffer calls / 4,845,490 known bytes; longest recorded main-thread task 3.603s. Warm repeat still requires expensive actual rendering even without new shader programs. The earlier 110s fixed-step QA readback is not production gameplay timing. [Baseline evidence](qa/era-reference-2026-12-25/baseline.md).

## Scoped code changes
- Era helper in `startup-view.mjs` prepares actual current camera transition and destination material/shadow/texture variants, preserving existing roots, camera, render target and style. It does not draw the hidden world or claim whole-campus GPU vertex buffers prepared. Real GL work is fenced before releasing ownership; cancellation does not flip the era.
- `era-materials.mjs` invalidates Three r185 shader binding only at real opacity-class transitions, keeps the existing opacity and crossfade weights, and tracks phase-only version increments so verified program bindings can survive toggles.
- `main.mjs`, `era-transition.mjs`: existing boot loader includes selective local 2126 resources; a live T/tour-era switch has a cancellable true preparation transaction, existing crossfade on commit, and explicit exclusive idle warm-up cancellation before GL work. No fake progress or arbitrary performance delay.
- `traffic.mjs`, `overview/model.mjs`: conservative aerial per-car frustum culling from original geometry and transform, no walking behavior changes. 24 offline actual source orbit samples reduce traffic-only triangle submissions from 39,376 to mean 20,187 (48.73%), no claimed FPS benefit.
- `overview/plan.mjs`: CITC main wing / pin (-124.50,118.80) → (-130.10,116.40); north and south wings use the original existing setback exactly once.
- `overview/perimeter.mjs`: Melati 31 covered panels and existing road break retained, 66 old posts replaced by 33 correct one-side posts; 128 boxes → 66, local roof cross-section aligned to existing walking kit and official photo.
- `melati.mjs`, `main.mjs`: 21 original walkway light lenses have isolated night-only emissive material, disabled in settled 2126; no added PointLights, no global lighting reach, no guessed panel positions or altered geometry.
- `surface-water.mjs`, `main.mjs`: exact zero-opacity wet decal exclusion; all nonzero opacity retained. The loading-only shader preparation explicitly covers hidden decals and restores their visibility afterward.

The candidate is not published until tests, actual browser/visual proof, production build/pack and synchronized hashes pass. [Verified geographic reference details](map-evidence/next-campus-reference-audit-2026-12-25.md) · [Era preparation technical plan](qa/next-era-warmup-2026-12-25.md).

## Candidate A: first production benchmark
The exact candidate `d7286ff63c86a66a6574dba820c702a2ff0ad6730ed15e4ad5f7e77ed3022e30` reached the initial overview after 209.912s vs baseline 163.541s. This is a real preload tradeoff, not a cold-start speedup.

The first actual T transition completed with **zero new programs and zero shader compiles** (baseline 30 programs / 60 compiles). First changed composite submitted after 2.746s vs 3.602s; however first changed GPU fence 22.957s vs 16.680s and settled final fence 43.525s vs 39.762s. The longest main-thread task fell from 3.603s to 0.468s, and maximum measured UI rAF interval fell from 3.583s to 0.600s. Both runs submitted 5,686 GL calls in this phase; candidate still uploaded ~4.832MB of vertex/instance buffer data. This proves that the code moved first-use shader linking out of gameplay, but software GPU completion and vertex resources remain costly. It does not establish faster overall switching or real hardware FPS.

| Warm transition | Baseline settled GPU fence | Candidate A |
|---|---:|---:|
| Return to 2026 | 24.654s | 29.777s |
| Repeat 2126 | 27.112s | 30.669s |
| Repeat 2026 | 20.261s | 20.156s |

Actual loader observations showed the genuine initial 2126 preparation at 169.3s and completing the default scene render at 179.3s. All four candidate A transitions generated zero new programs. The repeated transition preparation was redundant at the same stationary pose and made warm submissions later. Additional static geometry staging is not justified from current proof: first-switch buffer submission cost was only ~57ms measured CPU, and repeat 2126 still had no static bufferData uploads yet a 30.7s completed GPU fence. The dominant remaining work is actual drawing.

## Candidate B: exact stationary pose readiness bypass
The next build records one exact prepared or actually rendered camera/environment key per era. At the identical stationary destination pose/context, it uses the original immediate era toggle instead of re-scanning/draining resources; changed poses, active movement/flight, environment or graphics restoration still follow actual preparation. It is not a claim that the whole campus or every camera is preloaded. Targeted controller tests include exact-key invalidation, cancellation and cleanup. A fresh matching production comparison is required before release.

Candidate B, SHA `171989033a512c5ec020c7060f5004a57b52f9429f40ecbbfb33a491e7c298f3`, completed an actual production run. Preloaded shaders were ready before click; the first T hit the exact cache (1.6ms feedback, 86.1ms actual changed film submission, max JS task 264ms, zero programs, settled GPU 37.784s). The first return and repeated 2126 still performed unnecessary preparation; the final return hit cache. Startup 198.155s.

| Settled GPU fence | Baseline | A | B |
|---|---:|---:|---:|
| First 2126 | 39.762s | 43.525s | 37.784s |
| Return 2026 | 24.654s | 29.777s | 26.752s |
| Repeat 2126 | 27.112s | 30.669s | 28.090s |
| Repeat 2026 | 20.261s | 20.156s | 17.954s |

This is an actual responsiveness gain (first changed frame submission ~42× sooner in this run) but the slow software render, not just preparation, dominates the total GPU fence. No universal speedup is claimed.

## Candidate C: deliberate stationary view key
The exact rendered projection/pose stamp in B also included ephemeral camera interpolation and adaptive pixel-buffer dimensions. These can change without changing deliberate player/camera location or resource requirements. The next candidate keys on exact player position, intended yaw/pitch, eye/crouch, FOV/aspect and user environment/settings; it requires a settled stationary camera and rejects changing movement, flight and residual interpolation. Internal adaptive pixel count no longer invalidates resource readiness. Actual normal rendering still handles any subsequently revealed fringe object. Verify cache marks and actual GPU work in another matching run before publishing.

Candidate C exact production HTML SHA `9a5ab5e8ac8c34b25e69e1863531788fea6770aedcbdca6631857a4ac442d0cf`. The actual browser reported all four cached-view marks and **zero shader compile/program creation** on every T transition.

| Normal production browser measurement | Original baseline | Final C |
|---|---:|---:|
| Cold overview ready | 163.541s | 148.171s |
| First 2126 changed composite submission | 3.602s | 0.225s |
| First 2126 completed first changed fence | 16.680s | 15.762s |
| First 2126 settled completed fence | 39.762s | 37.533s |
| First 2126 longest main-thread task | 3.603s | 0.312s |
| Return 2026 changed composite submission | 0.109s | 0.094s |
| Return 2026 settled completed fence | 24.654s | 17.379s |
| Repeat 2126 changed composite submission | 0.088s | 0.067s |
| Repeat 2126 settled completed fence | 27.112s | 22.951s |
| Repeat 2026 changed composite submission | 0.128s | 0.058s |
| Repeat 2026 settled completed fence | 20.261s | 17.744s |

The four settled GPU completion times averaged 23.902s vs baseline 27.947s (~14.5% lower in this single matched software run). All four logical stationary view cache marks were observed, so no unnecessary modal re-preparation occurred at those poses. Cold startup varied widely across A/B/C (209.912/198.155/148.171s); C's single faster result is not proof of a stable startup speedup. This is real UI/main-thread/shader work improvement on the tested path with costly actual SwiftShader rendering still present. Physical GPU FPS and off-path resource preparation are not certified.

The first-transition UI rAF maximum gap was also recorded: 7.85s for C vs 3.58s baseline, despite the shorter JavaScript task. GPU backpressure remains visible in this software-renderer run. This is not a claim of smooth 60 FPS, nor is the first submitted frame the same as its completed GPU fence.

## Final frozen-candidate automated validation

- `npm test`: **807/807 passed**, zero failed/skipped.
- `npm run perf:check`: **22/22 passed**; existing shader, static batching, Gate 1 shadow, frame-budget and motion guardrails retained.
- Normal production `npm run build` and `npm run pack` succeeded. Rebuilt release, `play/index.html` and the exact production C benchmark HTML are byte-identical (SHA-256 above, 22,430,628 bytes).
- Five paired actual 960×540 production screenshots have mean absolute RGB channel differences below 0.273/255, including both completed 2126 states below 0.044/255. This is a pixel comparison of the captured stationary view, not a claim of pixel identity or campus-wide visual equivalence. The full original frames are retained for review.

## Full-normal matched-camera reference verification

Both offline actual WebGL QA releases (baseline SHA `5211f4bb4e4f6798c0a7d414ed16cb86ff4205741a7b0c41c597cc577b517049`, final QA SHA `e4b21a054faef0474074349c471daa5d0489c30d9259aaf4bce12e8acdab44cb`) rendered without browser errors at 1440×900, normal full scene, SwiftShader. The two aerial captures use the existing local map-report tool, no remote report submission; three walking images use the actual fixed eye-level camera.

| Actual captured view | Exact matched camera fields | Visual result |
|---|---|---|
| CITC / Gate 2 overview | all 6 deltas zero | CITC wings moved existing setback away from Gate 2; gate and road preserved |
| Melati covered route overview | all 6 deltas zero | Flat single-sided canopy, existing road crossing open |
| Melati walking 2026 day | all 9 deltas zero | Original image bytes identical; 21 fixtures emissive intensity 0 |
| Melati walking 2026 night | all 9 deltas zero | 21 existing lenses emissive intensity 1.25; localized visible ceiling light |
| Melati walking 2126 night | all 9 deltas zero | Original image bytes identical; fixtures intensity 0 |

The same walking eye height was 1.68m above ground, with unchanged support, world pose and projection. The roof/fixture work is a targeted consistency correction, not an independent campus survey or proof that every off-campus facade is accurate. No exterior building or terrain was added based on an unviewed Street View thumbnail. The raw original captures and exact-camera JSON are in the proof archive. `scripts/campus-reference-proof.cjs` reproduces these checks.

Next priorities: (1) isolate the actual nested wet reflection pass workload and test conservative exact-preserving culling only if demonstrated worthwhile; (2) fix false-positive startup readiness on unsuccessful fences and profile cold initialization; (3) validate an optional longer Gate 2/CITC flight chapter without sacrificing the existing 95s course.
