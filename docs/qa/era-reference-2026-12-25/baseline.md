# Production first-era switch baseline (2026-12-25 MYT)

- Exact packed SHA-256: `6d33a1702790ddc4af6bbfa4253f5b302b7f75c418c8d80c0b020960cee6c10b`
- ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver); desktop 960×540, normal production RAF; no QA flags. Trusted T key (all four phases). App-owned fence completion measured; no forced sync or image readback in any timed window. Separate actual post-completion PNGs. Not display FPS or physical GPU performance.
- Startup 163.541s page time (165.388s wall). All four switches completed, zero recorded errors.

| Transition | UI feedback ms | Changed film submission s | First changed app fence s | Settled film submission s | Settled app fence s | New programs | Texture calls / known bytes | Buffer calls / known bytes | Longest task ms | UI rAF p95 / max ms | GL submission samples/s |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| first2126 | 13.2 | 3.602 | 16.680 | 29.317 | **39.762** | 30 | 12 / 197,632 | 566 / 4,845,490 | 3603.0 | 16.8 / 3583.2 | 0.100 |
| return2026 | 3.6 | 0.109 | 11.952 | 19.457 | **24.654** | 0 | 84 / 1,658,880 | 23 / 66,672 | 138.0 | 16.8 / 8633.0 | 0.122 |
| repeat2126 | 0.5 | 0.088 | 6.469 | 17.588 | **27.111** | 0 | 1 / 0 | 18 / 75,432 | 231.0 | 16.8 / 3616.6 | 0.110 |
| repeat2026 | 33.2 | 0.128 | 9.194 | 15.531 | **20.261** | 0 | 86 / 1,675,264 | 23 / 66,672 | 335.0 | 16.8 / 1399.9 | 0.148 |

First T created **30 new programs in draw-active rAF samples; zero in zero-draw/idle samples** (26 by first blend=.425, 4 more by settled blend=1), 60 shader compiles and 566 buffer calls (4,845,490 known data bytes); first crossover actually submitted during first long task, with app fence waiting a further 13.079 s. Main thread longest task 3.603s; despite UI rAF p95 16.8ms, effective GL submission cadence 0.100 per second. Warm repeat 2126 creates no new programs and submits first changed film in 87.8ms, yet takes 27.112s to settle on software rendering. This establishes separate first-use shader/resource cost and sustained GPU/render burden. JS heap sampled 254MB used /269MB total throughout. The shader/resource count is scoped to actual measured transition windows; known bytes omit uploads with unavailable explicit source byte lengths.

Evidence: initial-2026.png, first2126.png, return2026.png, repeat2126.png, repeat2026.png; same unchanged walking camera; live NPCs/time-dependent weather may vary. Raw JSON and full trace retain frame stamps, actual film endpoint uniforms, app-owned fence events, input and resource calls, and slow GL calls. No claim that every GPU resource is resident.
