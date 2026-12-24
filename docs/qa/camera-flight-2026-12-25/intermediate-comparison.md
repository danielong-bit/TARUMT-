# TAR UMT browser camera performance — baseline and camera-only candidate

Production offline HTML, Chromium 158.0.8127.0, ANGLE SwiftShader software, viewport 960×540; actual trusted repeated canvas drags of approximately 44 px for 15 seconds, matching methodology. No QA fast mode. One isolated run per build; timings vary and are descriptive. GL-submission counts are not presented FPS. Software buffer at end of both FPS phases 531×299.

Baseline `adf4c65`, SHA `348b1c2a87ef5ed747e4aa64ebb4232cbaa1f07a4e9533fc57de67c279e13132`; camera candidate SHA `df5b098557ac4f5d6597f77dd8dbafeb0e6112bb6cad1f2507eb859726a1fe2f`. This candidate includes static-container matrices, reflection clipping and active-look priority. It does **not** include the later overview fence, software entry binding checkpoint, flight or shuttle panel.

| Metric | Baseline | Camera candidate | Change |
|---|---:|---:|---:|
| Overview startup, seconds | 182.017 | 195.429 | +7.4% |
| First content paint, seconds | 1.756 | 1.780 | +1.4% |
| Day first-person entry uncovered, seconds | 28.264 | 26.489 | -6.3% |
| Dry day drag→first GL sample, seconds | 1.875 | 1.508 | -19.6% |
| Dry day GL submissions/s | 0.32 | 0.32 | +0.0% |
| Dry day median submission gap, seconds | 2.733 | 2.867 | +4.9% |
| Dry day maximum submission gap, seconds | 2.917 | 3.950 | +35.4% |
| Dry day UI rAF/s | 58.43 | 59.03 | +1.0% |
| Dry day median input observation, ms | 9.6 | 8.6 | -10.4% |
| Dry day median GL calls/submission | 631 | 641 | +1.6% |
| Wet night drag→first GL sample, seconds | 3.117 | 1.341 | -57.0% |
| Wet night GL submissions/s | 0.19 | 0.19 | +0.0% |
| Wet night median submission gap, seconds | 4.333 | 4.617 | +6.5% |
| Wet night maximum submission gap, seconds | 4.883 | 5.083 | +4.1% |
| Wet night UI rAF/s | 58.48 | 57.23 | -2.1% |
| Wet night median input observation, ms | 9.3 | 10.1 | +8.6% |
| Wet night median GL calls/submission | 1146 | 1212 | +5.8% |
| New GL programs during wet-night idle settlement | 29 | 0 | -100.0% |
| Overview orbit GL submissions/s | 0.93 | 1.19 | +28.0% |
| Overview orbit UI rAF p95 gap, ms | 1450.0 | 1300.0 | -10.3% |

**Result:** first view-response submission improved (19.6% dry, 57.0% wet), but sustained software throughput did **not** improve, and long submission gaps were slightly worse. The wet-night idle window had 29→0 new programs (consistent with earlier/idle warm-up scheduling; not proof of zero shader compilation across the entire transition). Both actual yaw windows created no additional programs. Baseline wet yaw had one 127.5ms getProgramParameter call; candidate none ≥20ms. No app page/network errors in either full run. No 60 FPS or hardware claim.

Both builds include real screenshot evidence: `first-person-gate1.png`, `dry-day-yaw.png`, `wet-night-yaw.png`, `overview-orbit.png` in `/tmp/tarumt-yaw-baseline-screens/` and `/tmp/tarumt-yaw-candidate-screens/`. Exact raw JSON and frame sequences at `/tmp/tarumt-yaw-baseline.json[.frames.json]` and `/tmp/tarumt-yaw-candidate.json[.frames.json]`. Initial entry measured from pointerdown in baseline and click in candidate; tiny dispatch-reference difference is not material for multisecond samples but feedback latency is not directly comparable.
