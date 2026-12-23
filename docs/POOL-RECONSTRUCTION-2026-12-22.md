# Swimming pool and western parking boundary — December 22, 2026

Baseline of this scoped change: `f8dce97bae7f89d25b08325124d1d9841fdcd184`. It retains existing campus placement, terrain profile, weather, post-processing, era controls and walkable campus routes. No new swimming mechanic is introduced.

## Evidence and decisions

| Source | Observed | Implementation |
| --- | --- | --- |
| [TAR UMT General Guide 2026, p. 12](https://www.tarc.edu.my/admissions/img/e-brochure/General%20Guide%202026.pdf#page=12) | Main blue lap pool, separate learner pool, partial white barrel roof, low side awning, red-brown boundary with pale piers, dark parking surface and yellow bays | Keep both existing mapped basins and partial canopy; learner pool has three marked lanes; west perimeter wall, ornamental palms and nearby parking strip |
| [TAR UMT General Guide June 2025, p. 12](https://www.tarc.edu.my/admissions/img/e-brochure/General%20Guide%20JUN%202025.pdf#page=12) | At deck level: visible submerged markings, pale coping, stainless-steel ladder, blue columns and white arch truss | Retain the existing canopy and ladder; lower the water below the pale, low-relief coping and refine markings |
| [May 2025 MCKL swimming competition](https://mckl.edu.my/pykett/wp-content/uploads/sites/5/2025/06/Event-2-3-1024x683.jpg) | Dark blue lane marks below rippled surface, fine floating lane separators | Water optical depth, animated small waves, thinner ropes; keep lane count |
| [Pool-level visitor image](https://pub-324c0cf66889420490ee81879bdb7ebf.r2.dev/listings/tar-umt-swimming-pool-kuala-lumpur/gallery-2.jpg) | Slotted pale drainage grate, wet stone tiles, blue steel posts, red-brown perforated screen and stepped spectator seats | Drain pattern, representative three seating tiers under the west awning, retaining existing dry circulation |
| [2013 archive photograph](https://commons.wikimedia.org/wiki/File:KL_Main_Campus_Sports_Complex.jpg) | Earlier aerial supports the reddish wall and light piers; older canopy condition superseded by recent images | Wall materials corroborated; do not restore obsolete roof layout |

The geometry is **map-scaled**, not surveyed. Depths, exact wall position/height, seats and near-wall bay spacing are fitted estimates. The photographs establish the wall, not an exact vehicle or pedestrian entry into the pool. Its western position is inferred by the learner-pool side and canopy; the extant Sports Complex/UA entry and west footpath remain clear. Only the photographed near-wall parking strip is represented; the full car park footprint and second lot remain unverified. Swimming, actual underwater cameras, and a new entrance are out of scope.

## Root cause and rendering

Previously an opaque textured plane sat 13 mm above an unbroken paving slab, producing a flat solid-looking basin. The new deck has actual cutouts and liner floors/walls below the waterline. The two terrain cuts reuse the current terrain worker and are identical in its speculative list and the authoritative list. The underlying grade profile remains the same. No walk support is created inside the water.

The single-pass opaque water-surface shader estimates view-dependent refraction through the liner, depth color, dynamic normals, small capillary waves and Fresnel reflectance. An analytical canopy reflection supplements the existing cached sky environment. This is not physically exact transmission or a full scene reflection pass. Lights, fog, grading and tone mapping are inherited; shadow attenuation and a soft analytic canopy shade are modified only for the water shader. Both full and lite retain one water mesh per pool and no additional per-frame scene capture. The pool's original five drawable meshes are retained; new batched wall and graded parking apron are separate.

## Reproducible verification
- `node --test test/{club-pool,pool-canopy,pool-grade,pool-water}.test.mjs`
- `npm test`, `npm run perf:check`, `npm run build`, `npm run pack`
- QA-only build: `TAR_QA=1 npm run build`, pack to a separate temporary HTML. Never distribute the QA bundle as production.
- Same camera on the dry deck: (77.42,-81.77), yaw .64 / pitch -.14; and (63.22,-91.65), yaw -1.57 / pitch -.17. Check both eras and movement around each basin. Compare parking from (46.8,-91), yaw -1.57. Compare two frames without camera movement to verify water animation; software WebGL image proof is not a hardware FPS benchmark.
- The optional `scripts/pool-check.cjs` drives the QA-only packed build with the same route solver and two locked camera frames; run with Playwright installed separately, `CHROMIUM_PATH` as appropriate, and `PROOF_DIR` to capture proof. Set `LITE=1` for the Lite tier. The script uses an offline browser and checks both eras, UA path, parking access, wall collision, and both water basins.

## Final verification record

- `npm test`: **559/559 passed**, including the 13 pool-related tests (the existing tests were not weakened).
- `npm run perf:check`: **22/22 on the isolated rerun**. Two prior attempts during cloud workload showed transient timing misses in unchanged weather/vegetation microbenchmarks; no thresholds changed. This is not a GPU-FPS claim.
- Final Full and Lite browser checks, offline: six physical route fixtures in each era in both directions, **48 route traversals** total. Maximum position residual approximately 1.84e-12 world units. Both pools reject walking/teleport; attempts from both sides of the parking boundary stop at x≈51.68 and x≈52.72 respectively. The existing parking-to-UA detour and UA-to-pool entrances remain clear. No WebGL console or unexpected network errors.
- Fixed-main-camera sample: baseline 208 draw calls / 297,980 triangles; final 214 / 295,373 (Full, same eye pose and settings). No new reflection-camera pass. Actual PC FPS was not measured.
- Real temporal proof from two captures at identical camera and era: Full water ROI 22.44% of pixels changed by more than 4 RGB levels; selected static dry-deck ROI 0.00%. Lite: 32.79% and 0.00% respectively. This demonstrates animated optics rather than a static texture.
- Software WebGL with PCF 1024 shadow filtering was also exercised in a temporary QA build, no errors. Production shadow quality/settings are unchanged.
- Production packed HTML launched offline from normal entry, G opened the guide, Heritage Kitchen map arrival closed it, WASD and T input exercised; no console/network errors. Production has no `__campus` QA hook.
- Fresh extracted source archive: offline npm dependency install, Vite build and pack reproduced the identical playable file. SHA-256: `3957565d795cbeb081cd5dff5e28b746a7c6f0fc5f2f7d2e05adc0ce10e60c50`.

Remaining fidelity limits: exact façade elevations, as-built depths, parking-lot extent, and the complete Club House/Sports Complex architectural dimensions are not surveyed. Their existing building shells were not arbitrarily rebuilt. The current result is a photo-supported improvement in the V11 visual style, not a claim of 1:1 photographic reproduction. True GPU performance should be checked on the user's PC.

## Parking access and wayfinding (December 22, later pass)

The [TAR UMT General Guide 2026, PDF page 12, pool aerial](https://www.tarc.edu.my/admissions/img/e-brochure/General%20Guide%202026.pdf#page=12) shows the marked car park, a red-brown barrier with light piers on the learner-pool side, and planting inside. It does **not** establish a through-gate in that wall. The game therefore keeps the wall solid, instead of cutting an invented shortcut into the basin enclosure. The parking-side direction plaque and flush pedestrian strip are **inferred game wayfinding** to the existing public Block UA portal, not a photographic reproduction of an observed sign or a surveyed path. The walk continues across the existing UA entrance, turns by the sports counter, follows the existing pool corridor and reaches the dry deck. No change to the real-building identification, global terrain, canopy or water restrictions.

Reproduction: follow `POOL_PARKING_WALK` in `src/campus-packs/pool-layout.mjs` from parking (46.8, −91) to deck (77.42, −81.77); both use the `ground` walking support. `node --test test/pool-parking-entry.test.mjs test/pool-grade.test.mjs test/pool-water.test.mjs`: **7/7 passed** (Full and Lite unit route, eight-point arrival support and clearance test, wall remains solid, terrain and water checks). Offline packed Chromium/WebGL Lite, via normal collision/movement solver: **2,306 samples per era** across the continuous out-and-back trip, present and 2126 (4,612 total); largest horizontal miss 0, largest vertical change between adjacent samples 0.01625 game units, returned on ground. This measures continuous navigation, not the surveyed location of the actual campus entrance or hardware frame rate.
