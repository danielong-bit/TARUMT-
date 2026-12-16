# Release checks · V9

The self-contained distribution was opened in an offline Chromium context. Verification of the regular HTML, without debug hooks, covers returning from the real-time film, starting at the L6 bend, switching era, movement input, opening the guide, travelling to the south sign and pausing. The application made zero HTTP requests and emitted no recorded browser errors. See [release.json](release.json).

The instrumented replay checks all 41 destinations, walks from the bend and changes era. At 24 time samples per second, the full 20-second camera rail has 480 valid placements including 93 on a roof support. This is a collision validation. Playback is dependent on render speed. [offline.json](offline.json) · [tests.txt](tests.txt) · [bake.log](bake.log).

The [capture log](gpu-captures.json) records the separate eye-height QA stills. The native capture pass began just before the final dining-room landing moved 0.24 game units inward to retain support for the entire player radius. Its earlier dining position is excluded from the gallery. The roof stills use the same geometry and coordinates as the final build. The distributed motion film is the in-engine one. The exported 20-second MP4 is a 12-view comparison edit with original ambience. Its file metadata is in [locations.json](locations.json).

## Entrance and field comparisons

Earlier test view and revised geometry. The revised entrance view is farther back so that the banner and canopy can be judged together.

| Earlier | V9 |
| --- | --- |
| ![Entrance](views/earlier-sign.jpg) | ![Entrance](views/arena-sign.jpg) |
| ![Stand](views/earlier-stand.jpg) | ![Stand](views/arena-roof.jpg) |

## 2026 and 2126 at matching camera coordinates

| 2026 | 2126 |
| --- | --- |
| ![Gate](views/gate-1.jpg) | ![Gate](views/gate-1.1.jpg) |
| ![Arena](views/arena-sign.jpg) | ![Arena](views/arena-sign.1.jpg) |
| ![Sky Field](views/track-bend.jpg) | ![Sky Field](views/track-bend.1.jpg) |

## Other angles

| From the library side | After the slope |
| --- | --- |
| ![North facade](views/arena-north.jpg) | ![Coffee](views/coffee.jpg) |

| Film at 9.8 seconds | Film at 16.6 seconds |
| --- | --- |
| ![Running bend](views/t-9.8.jpg) | ![Bayu](views/t-16.6.jpg) |

## Frame timing

At 1920 × 1080 in the desktop QA renderer, the software-only ANGLE / SwiftShader backend averaged **0.19 serialized frames per second** over five GPU readbacks following two warm-up frames. The test measures complete CPU-rendered frames with the film pass and a synchronous pixel readback, under a headless browser. No Apple Silicon performance result is available. The 60 FPS hardware target has not been demonstrated. See [raw timing data](benchmark.json).
