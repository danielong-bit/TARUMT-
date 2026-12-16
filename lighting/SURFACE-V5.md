# V5 · gate apron and Bayu Walk lighting

The game combines real-time Three.js lighting with a **local, offline diffuse bake**. Normal play does not compile C++, download lighting, or trace 768 rays per display pixel. The shipped atlases are already embedded.

## What was sampled

| Layer | Extent in game coordinates | Sampling, per era |
| --- | --- | --- |
| Gate 1 floor | X −35…−3, Z 41…69 m | 96 × 84, one texel per ⅓ m |
| Bayu Walk floor | X −10…10, Z −21…39 m | 60 × 180, one texel per ⅓ m |
| Gate 1 volume | X −33…−5, Z 43…67 m | 15 × 6 × 13 candidate locations |
| Bayu Walk volume | X −8…8, Z −19…37 m | 9 × 6 × 29 candidate locations |

Each volume uses 2 m X/Z spacing and six heights, 0.43, 1.55, 2.67, 3.79, 4.91 and 6.03 m. Closed box, cylinder and sphere interiors are checked in the object's local frame (including instance transforms), with 18 mm clearance. The two timelines share the union of rejected locations. This leaves **2,542 of 2,736** locations active. This is not a general inside/outside classifier for arbitrary triangle shells.

- **Floor:** 18,864 × 768 = 14,487,552 primary paths per era. Each texel casts down to the highest eligible near-horizontal receiver at its X/Z centre. Heights range from −0.032 to 0.318 m. The path origin is offset 0.05 mm above that actual triangle, not at camera height. The charts cover named walking surfaces, not a UV unwrap of walls or every mesh.
- **Volume:** 2,542 × 6 signed axes × 768 = 11,713,536 primary paths per era. Each signed axis has its own cosine-weighted hemisphere. The runtime samples the three appropriate signs for a surface normal, weights them by squared normal components and interpolates in XYZ. Masked locations are zero RGBA; interpolated RGB is normalized by the valid coverage, with fallback to the campus field where coverage is low.
- **Total:** 52,402,176 primary paths across both eras, exclusive of shadow rays and continuations. No denoiser or inferred missing surface samples. The maximum diffuse depth is **five**: an escaping path may finish sooner. The per-depth path counts and luminance in `surface-report.json` record nonzero fifth-bounce energy in all four integrations.

## Geometry and light

`surface-scene.mjs` calls the same world, arena and ecology builders used by the game, including real indexed/unindexed and instanced triangles. The C++17 tracer in `surface.cpp` builds a binned surface-area-heuristic triangle BVH. The shared extraction contains 177,719 triangles; the Present adds 10,282 and After adds 35,326. The endpoints use different sun vectors, powers, sky colours and three Present-only local point lights, whose positions, ranges and decay come from the Arena builder. Direct sunlight and point lights are **not** added at the primary receiver: the renderer already supplies them. Only their shadow-tested indirect contributions and sky are integrated into this cache. Data are linear estimates of diffuse irradiance divided by π, scaled to RGB8 for distribution. The floor alpha channel records cosine sky visibility.

The captured scene is intentionally local. It keeps nearby opaque geometry in X −65…45, Z −53…99 m, not the entire campus. The remote west connector added to the Gate 3 route after the V5 capture is omitted from replay; it lies more than 26 metres outside both floor charts. No photo backdrops or replacement box hulls are used for the local architecture. Canvas-driven foliage details and random decorative placements may differ from browser generation. Transparent glass, cutout leaf/net cards, moving/deferred elements, water and reflection shaders are not traced. Terracotta screens use solid triangles. Material colours are approximate diffuse reflectances: base and instance tints, vertex colours, and selected procedural texture means, not filtered browser texture samples. This is not a measured sky, path-traced specular/refraction, or a complete path-traced frame.

## Runtime

`src/lighting-v5.mjs` wraps the existing `createSpatialFill` entry point; no second fill should be installed. Floor and non-floor shader variants are distinct. The 2D floor atlas is bilinear, clamped to texel centres and feathered over the last 1.5 m. It replaces the coarse grid term, with up to 18% modulation of the artist's hemisphere light using measured visibility. The 3D volume atlas is trilinear; non-floor opaque standard materials use the local estimate at up to 76% weight with a 12 cm normal bias. Timeline interpolation uses the same blend as the campus grid. Existing direct lights, shadows, reflections and post-processing remain separate. Other locations retain the old campus grid; Lite retains the camera-local fallback and does not allocate either local GPU atlas.

## Rebuild and verify

Run from the project root after installing the locked Node dependencies. The reference build uses Node 24, Three r185, little-endian Linux and a C++17 compiler. The following commands do not modify the distributed game:

```sh
node --test test/lighting-v5.test.mjs
node lighting/verify-surface-scene.mjs
node lighting/verify-integrator.mjs
BAKE_THREADS=2 node lighting/surface-bake.mjs --verify
```

The first checks the shipped data, sample budgets, lobe order, height/timeline packing, shader adaptation and disposal. The second rebuilds just the scene inputs and compares SHA-256, lamps and probe occupancy. The third tests analytical open sky, a black/white ground, a blocked ceiling, lamp bounce, depth and worker-count determinism. The last recompiles, retraces and compares both output files byte for byte without replacing them. Reproducibility is expected on the same toolchain; floating-point libraries can differ across platforms. To deliberately refresh both caches after a scene edit, omit `--verify`. Set `CXX` or `BAKE_THREADS` as needed (default: g++, three workers).

For the shipped V5 data, retracing with two workers reproduced the four-worker build byte for byte. SHA-256:

```text
a6d7844686346f3bfc7c605449f000c808859e38ca05bc4f714c310fc96781ad  surface-data.mjs
8b77a01333d55e54de28dfbed84471fe37d43e5156f000d243d95a6fa8df1484  surface-report.json
```

Optional browser QA requires Playwright and Chromium, which are not runtime dependencies:

```sh
CHROMIUM_PATH=/path/to/chromium node lighting/browser-lighting.cjs --geometry-only
CHROMIUM_PATH=/path/to/chromium node lighting/browser-lighting.cjs --samples-only
CHROMIUM_PATH=/path/to/chromium node lighting/browser-lighting.cjs --geometry
```

Each command builds an isolated temporary QA page. Reference results from Chromium with WebGL2 on SwiftShader:

- **Geometry only:** browser triangle positions before batching versus the offline stream. The shared set matched 176,199 of 177,719; Present-only matched 10,282 of 10,282; After-only matched 32,206 of 35,326. All unmatched baked triangles belonged to 76 shared and 156 After-only decorative Arena shrubs. The browser also had the 12 triangles of the remote west connector. The comparison uses pairs of 32-bit fingerprints on Float32 coordinates quantized to 1 mm, preserving multiplicity. This checks mesh correspondence, not identical textures, pixels or physical survey accuracy.
- **Samples only:** 30 directional GPU samples and 24 floor GPU samples (216 RGBA channels total) matched independent CPU references with zero byte error. Directional cases covered signed axes, oblique normals, intermediate timeline values, invalid probes and two partially covered sample points. The floor test ran the injected shader block on a known grid and hemisphere, including both chart centres, bilinear interpolation, the four edge fades, timeline blending and out-of-bounds/height fallback.
- **Geometry and render:** the geometry comparison plus five rendered views (Gate and Bayu at both endpoints, Gate at 50%). All shader programs linked; the floor and volume samplers were both active, with no reported GL errors. Set `LIGHT_QA_OUT` to an existing folder for game-frame JPEGs. These checks are not a native GPU performance benchmark.
