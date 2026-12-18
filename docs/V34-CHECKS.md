# V34 verification

## Walking

The browser check loads a QA export offline, uses the Gate 2 menu button and moves the standing player in increments up to 5.1 cm. The same player walks back. The scene includes all the buildings, vegetation, vehicles and barriers. The only initial placement is the menu spawn.

| Check | Result |
| --- | --- |
| Route length from the fitted street camera to Yum Yum | 178.52 game metres one way |
| Collision-resolved movement | 7,018 increments round trip |
| End supports | `yum-south` at Block L and `ground` back on the road |
| Largest single height change | 0.132 game metres |
| Unavailable travel points | 0 of 41 |
| Automated suite | 520 passed |

The exterior tests also walk the street centre and offsets of ±1.45 m, the downhill path and both residential approaches in both directions. Additional checks count 36 tyre contacts on the nine downhill vehicles after batching and retain the previous 6 mm contact tolerance.

## Flight and rendering

The V33 renderer disabled the walking preset whenever a flight object existed. That also affected the landed state. V34 uses the walking path for manual flight. Guided flight initializes its weather to the selected entry look. When Afterglow is on the guide starts in wet dusk. The browser check exercises both flight buttons, the track reflection, rain at night and reset. The unit tests exercise starting with Afterglow off, too.

The terrain chunks share the same vertices and triangle indices as the continuous graded surface. Detail culling changes the visibility of rendering objects only. Player collision, ground height, stair supports and route data do not depend on frame rate or render quality. Still-camera water reflections are refreshed after at most 90 ms of simulation time. A change of viewpoint, lighting or projection forces an update. Water ripples run on every frame.

Normal play monitors frame times. Sustained slow frames lower the internal scale through 90%, 80% and 71% of its initial value. Sustained faster frames restore quality more slowly. The UI stays at the window resolution. The default full renderer uses 8 samples for the light shafts and the native option uses 16. Scripted stills, the 4K film and the native option bypass live resolution changes.

## Reproduction

Use the QA build commands in the [README](../README.md). Then run the following in the repository.

```sh
node scripts/malinja-check.cjs
node scripts/malinja-benchmark.cjs
```

The benchmark holds each camera still at 640×360, uses the desktop QA fast-capture preset, warms up, then measures five draws with a synchronous WebGL readback. The first road view uses the original V33 camera to allow a comparison despite a change to the V34 spawn heading. The count includes additional rendering passes such as reflections. The timings measure software rasterization in headless Chromium. They do not represent player hardware or native Apple Silicon performance.

## Fixed-camera measurements

The V33 reference was commit `45c1ef1`. Both versions were drawn in Chromium with SwiftShader at a 65° vertical field of view. Each cell gives the median of five observations at that location. The V34 run followed a series of scene captures. Variations in shader warm-up and CPU scheduling can be substantial, especially for the small timing differences at the street. These numbers describe a short stationary test. Moving the camera forces new reflections, so the stationary roof improvement will not persist throughout a flight.

| Camera | V33 draws | V34 draws | V33 triangles | V34 triangles | V33 ms | V34 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Jalan Malinja | 603 | 388 | 663,952 | 514,465 | 2,421 | 2,366 |
| Pintu 2 | 459 | 357 | 776,794 | 572,395 | 2,809 | 2,752 |
| BUS 5 | 509 | 383 | 747,903 | 551,529 | 2,759 | 2,425 |
| Arena roof | 645 | 306 | 1,192,182 | 448,780 | 5,558 | 3,534 |

The production bundle also passed a separate offline Lite-mode check. The film returned to the entry screen, the map offered 41 travel buttons, and the page produced zero network requests to HTTP(S) and no uncaught errors. The last change was CSS for the Gate 2 button. The embedded game JavaScript was compared byte-for-byte after repacking.
