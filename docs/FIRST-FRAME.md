# First walking frame and campus construction

## What changed

- Start the overview landscape worker before laying out pins. Reuse the parsed Gate 1 GLB with separate overview geometry so moving cones leaves the walking model intact. Reuse linear colours for the map and write instance transforms directly.
- Overlap CPU grading, batching and static bounds with map preparation on the existing parallel path. Keep GL handoff before film setup. Readiness still requires the real walking and map frames.
- Build teaching facades and rooms directly in typed buffers. Preserve triangle order, attributes, instance transforms and index width.
- Group the 304 alternating kerbstones near Gate 1 into 40 short runs, separated by material and road side. The same stone faces and UVs are graded against the terrain. The tests check both sides of the road in both detail modes.

## Cold starts

A is f4d745e. B is the updated packed release. Each trial used a fresh Chromium 156 process with disabled cache, SwiftShader, a 390 × 844 touch viewport, reduced motion, a local Node server and a 5 Mbps downlink with 80 ms latency. The QA script tapped the public campus button, then checked the room name and waited for both the loading dialog and curtain to disappear. All ten runs are included, in execution order.

| Trial | Initialization | Warmup | First draw | Loading closes | Gate 1 |
| --- | ---: | ---: | ---: | ---: | ---: |
| A1 | 17.803 | 5.147 | 9.249 | 40.540 | 45.224 |
| B1 | 16.126 | 4.450 | 6.566 | 35.318 | 39.009 |
| B2 | 16.180 | 4.320 | 6.950 | 36.045 | 39.945 |
| A2 | 21.298 | 4.709 | 6.916 | 41.222 | 45.920 |
| A3 | 22.767 | 4.946 | 8.445 | 44.832 | 49.844 |
| B3 | 20.352 | 4.733 | 10.561 | 44.568 | 50.718 |
| B4 | 16.547 | 4.431 | 7.367 | 36.568 | 40.962 |
| A4 | 17.972 | 4.747 | 7.032 | 37.772 | 42.405 |
| A5 | 17.993 | 4.213 | 6.583 | 37.080 | 41.170 |
| B5 | 16.068 | 4.685 | 8.946 | 38.773 | 46.235 |
| A median | 17.993 | 4.747 | 7.032 | 40.540 | 45.224 |
| B median | 16.180 | 4.450 | 7.367 | 36.568 | 40.962 |

All numbers are seconds. Initialization starts at HTML response end and includes parsing, overview and walking geometry. Warmup runs from actors ready to shaders ready. First draw starts there and ends when the submitted walking frame passes its GPU fence. It includes scheduling, CPU submission and driver work. The last two columns start at navigation. The stages exclude gaps and their medians cannot be summed.

Median time to Gate 1 was 4.262 s faster. Mean time went from 44.913 s to 43.374 s. Median first draw was 0.335 s slower. Five runs per build on shared software rendering do not establish a guaranteed gain on physical phones. Remote hosting and server wake times are excluded.

## Rendering checks

Separate runs at a fixed 14:00 Kuala Lumpur time read back the first walking framebuffer. Pixel readback stalls the GPU and was excluded from timing. Both frames were 304 × 658. WebGL draw calls through the first walking frame changed from 731 to 572, with 107 links in both. Of 200032 pixels, 807 differed, all within the moving student's rectangle (x 195–228, y 358–480). Mean absolute RGB channel difference was 0.01146 / 255. This checks a single view.

## Teaching geometry

One warmup per build and six alternating samples per mode under Node, with garbage collection before each sample. The geometry installer runs without browser texture generation. Vertex attributes, indices and instance arrays matched the baseline byte for byte. These isolated times do not add to the browser results.

| Mode | A median (ms) | B median (ms) | Compared bytes |
| --- | ---: | ---: | ---: |
| Lite | 265.96 | 105.11 | 5,776,818 |
| Full | 143.08 | 86.20 | 6,766,338 |

## Reproduce

Use another checkout of f4d745e at ../baseline. Run the timing commands in the order above. FRAME switches to readback and GPU call counts. Chromium and Playwright must be available.

```sh
export CHROMIUM_PATH=/usr/bin/chromium CAMPUS_SERVER=scripts/serve-campus.mjs
CAMPUS_ROOT=../baseline node scripts/qa/student-startup.cjs
node scripts/qa/student-startup.cjs
CAMPUS_ROOT=../baseline MBPS=50 FRAME=/tmp/a.png node scripts/qa/student-startup.cjs
MBPS=50 FRAME=/tmp/b.png node scripts/qa/student-startup.cjs
node --expose-gc scripts/qa/teaching-build.mjs ../baseline
node --test test/gate-transverse-grade.test.mjs test/teaching-courts.test.mjs
```
