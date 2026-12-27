# Walking scene and shader startup

The initial campus map retains the renderer while its terrain worker and GPU prepare the overview. On browsers reporting four or more logical processors the walking terrain worker, image decoding and CPU construction of buildings and streets can overlap this phase. Film preparation waits for the map handoff. The first real walking frame and visible map frame must still finish before the loading dialog closes.

Hardware startup shares a 4 ms budget among ready program queries. The idle queue still checks for input between queries. On software WebGL, each material and vertex layout gets its own binding, with a small light scene shared across batches. Warm colour variants for the entry camera and any visible reflection. Preserve shadow casters outside the camera. Other colour variants can be prepared in idle time or on first use, so an immediate turn can still incur work.

## Public campus cold starts

The A build is the checked-in release at 564385a. B uses the same model and visual settings with the startup changes. Trials used the same local Node host, a fresh Chromium 156 process per trial, SwiftShader, a 390 × 844 touch viewport with reduced motion, disabled cache, 5 Mbps down and 80 ms latency. Each opened /#public, tapped the public button after loading and joined Campus 1. The gate measurement requires a visible room control and no loading or entry curtain.

| Run | HTML | Initialization | Warmup | First draw | Loading closes | Gate 1 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A1 | 6.504 | 19.913 | 5.844 | 7.266 | 41.247 | 45.161 |
| B1 | 6.533 | 18.922 | 4.650 | 8.116 | 40.220 | 44.984 |
| B2 | 6.389 | 18.959 | 4.557 | 6.981 | 38.810 | 44.529 |
| A2 | 7.347 | 20.143 | 5.948 | 6.733 | 42.009 | 46.833 |
| A3 | 6.454 | 20.777 | 5.877 | 6.866 | 42.218 | 46.573 |
| B3 | 6.445 | 25.103 | 5.464 | 8.816 | 48.297 | 53.692 |
| B4 | 6.365 | 19.944 | 4.738 | 6.682 | 39.657 | 44.329 |
| A4 | 6.359 | 20.776 | 5.415 | 8.033 | 42.931 | 47.536 |
| A5 | 6.381 | 21.371 | 6.161 | 7.757 | 43.949 | 49.088 |
| B5 | 6.393 | 21.335 | 5.007 | 9.050 | 43.953 | 50.653 |
| A median | 6.454 | 20.776 | 5.877 | 7.266 | 42.218 | 46.833 |
| B median | 6.393 | 19.944 | 4.738 | 8.116 | 40.220 | 44.984 |

All units are seconds. HTML, loading closes and Gate 1 are measured from navigation. Initialization runs from HTML response end through the walking geometry mark, including parsing and map preparation. Warmup spans actors ready to walking shaders ready, including texture uploads and GPU fences. First draw spans that point to completed walking frame. Individual medians are independent and exclude gaps such as actor setup.

One B run took 53.692 s and the first three pairs disagreed on mean vs median. Two more runs per release were added in reverse order pairs. All ten runs are included. Mean time to Gate 1 was 47.038 s for A and 47.637 s for B. The median wait to join changed by 1.849 s (3.9% shorter). The warmup interval was 1.139 s shorter. These ten samples measure software WebGL on a shared host. They cannot predict a physical phone, hardware GPU or free-host wake time.

The median first draw increased by 0.850 s. The median join improved, but the mean was 0.599 s slower and the observed ranges overlap. These results do not establish a consistent end-to-end speedup.

## Image check

Two separate diagnostic runs fixed the local campus clock at 14:00. They read the walking framebuffer at the first GPU fence after shader preparation. Readback forces synchronization and these runs are excluded from timings. Across the 304 × 658 RGB frames, 1907 of 200032 pixels differed. Mean absolute channel difference was 0.04493 on a 0–255 scale. All differences fit within x = 195–228, y = 357–480 (top left origin), the moving student. The campus outside this rectangle was identical. This covers one pose and time of day. Cumulative WebGL link calls through this frame changed from 134 to 107, and draw submissions from 731 to 731. Link counts do not measure compiler duration.

## Reproduction

Use Node with Playwright available and a Chromium executable. Run from this checkout with a separate checkout of 564385a at ../baseline. Run each timing command five times in the order above. The FRAME option replaces timing output with diagnostic counters.

```sh
export CHROMIUM_PATH=/usr/bin/chromium CAMPUS_SERVER=scripts/serve-campus.mjs
CAMPUS_ROOT=../baseline node scripts/qa/student-startup.cjs
node scripts/qa/student-startup.cjs
CAMPUS_ROOT=../baseline MBPS=50 FRAME=/tmp/before.png node scripts/qa/student-startup.cjs
MBPS=50 FRAME=/tmp/after.png node scripts/qa/student-startup.cjs
```
