# TAR UMT real browser yaw/orbit — baseline adf4c65

Production offline play/index.html SHA-256 `348b1c2a87ef5ed747e4aa64ebb4232cbaa1f07a4e9533fc57de67c279e13132`; Chromium 158.0.8127.0; ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver); 960×540, no hardware GPU, no QA override. Actual trusted pointer inputs; repeated 44px horizontal drag moves for ~15 seconds. UI rAF ≠ presented game FPS. GL samples are submissions, not completed or physically presented frames. Stationary cadence intentionally throttled by software policy.

| Phase | Window | GL submissions | Submitted frames/s | Median GL calls/sample | Submission interval median/max | UI rAF/s | UI rAF p95/max | Longest task | New GL programs | Trusted moves | Median input observation lag |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| dryDayStationary | 15.071s | 3 | 0.20 | 636 | 3833.2ms/7449.7ms | 58.85 | 16.8ms/83.4ms | 97ms | 0 | 0 | — |
| dryDayYaw | 15.456s | 5 | 0.32 | 631 | 2733.3ms/2916.6ms | 58.43 | 16.8ms/116.6ms | 120ms | 0 | 195 | 9.6ms |
| wetNightStationary | 15.061s | 2 | 0.13 | 1206 | 9299.6ms/9299.6ms | 58.49 | 16.7ms/150.0ms | 163ms | 29 | 0 | — |
| wetNightYaw | 15.492s | 3 | 0.19 | 1146 | 4333.2ms/4883.1ms | 58.48 | 16.8ms/150.0ms | 156ms | 0 | 193 | 9.3ms |
| overviewStationary | 15.356s | 42 | 2.74 | 81 | 250.1ms/783.3ms | 30.74 | 16.8ms/750.0ms | 55ms | 0 | 0 | — |
| overviewOrbit | 16.114s | 15 | 0.93 | 81 | 616.7ms/3166.6ms | 1.49 | 1450.0ms/2400.0ms | 0ms | 0 | 14 | 1096.4ms |

Dry/day first submitted frame following real drag 1.875s; wet/night 3.117s. Day steady yaw no GL call longer than 20ms; wet one getProgramParameter stall 127.5ms. Wet transition compiles +29 during stationary settlement, then 0 new programs during yaw. Native input was responsive on walking canvas but actual view submission was very slow on software; camera orbit had significant input/draw starvation, without long JS tasks.

Cold overview 182.016s; first paint 1.756s; baseline clicked day before first-person. First-person transition in day: 27.980s first draw, 28.264s uncovered, measured from pointerdown.

Actual browser screenshots: `first-person-gate1.png`, `dry-day-yaw.png`, `wet-night-yaw.png`, `overview-orbit.png` in `/tmp/tarumt-yaw-baseline-screens`. Visually inspected dry entry and yaw screenshot, showing changed view. Wet night screenshot contains lit Gate 1, water reflection, and dark blue scene. No app errors. Browser exited normally.

Raw `/tmp/tarumt-yaw-baseline.json` and `.frames.json`. No hardware-level performance claims.
