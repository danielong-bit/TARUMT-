# Next checkpoint: exact overview render culling

Date: 2026-12-25. Source baseline: `adf4c65` (overnight camera branch working tree). This is a read-only feasibility study, not an implemented or benchmarked GPU optimization. All counts below come from the actual source generators/geometry and Three.js frustum mathematics in Node. No browser, GPU timing, screenshot, or claim of a delivered FPS improvement is included.

## Priority 1 — individually cull overview cars, retain the existing six batches

Sources: `src/traffic.mjs` (`trafficRoutes`, `traffic`), `src/overview/model.mjs` (`life`), `src/overview/camera.mjs` (`placeCamera`, `draw`). The overview creates 46 cars across six InstancedMesh batches. Every car has 856 triangles: 39,376 triangles submitted when all are drawn. The batches are `frustumCulled=false`, so the current path submits off-screen cars, even though their phases and dimensions are independent of the camera.

Offline experiment: use the actual `campusPlan().roads`, `traffic(T,scene,...,true,false)` geometry and instance matrices at times 0, 30 and 60 seconds; test each model geometry's transformed bounding sphere using Three `Frustum` with the exact perspective from `entranceFrame(960,540)`, eight yaw directions at 45-degree intervals. The complete scene was not rendered.

| View | Current cars | Conservatively visible cars | Current triangles | Potential submitted triangles |
|---|---:|---:|---:|---:|
| Opening (three sampled times) | 46 | 19–20 | 39,376 | 16,264–17,120 |
| Orbit mean (24 samples) | 46 | 23.71 | 39,376 | 20,294 |
| Orbit range | 46 | 13–41 | 39,376 | 11,128–35,096 |
| Full campus home frame | 46 | 46 | 39,376 | 39,376 |

The mean submitted triangle reduction would be 48.5% **for the traffic system alone**, not the whole scene. All sampled views still use five or six nonempty batches, with no new draw calls, materials, textures or vertices.

Proposed implementation:

1. Pass an optional camera argument exclusively in the overview model's `life(time,camera)` call to the existing traffic updater. The first-person path has no camera argument and retains exactly the present behavior.
2. Use the actual current `camera.projectionMatrix * camera.matrixWorldInverse` after `placeCamera`. Compute each variant geometry's bounding sphere once and test it after applying the car's actual upright/slope transform. Reuse a matrix, sphere and frustum; no per-car allocations are needed.
3. Skip only the `setMatrixAt` submission of a car proven outside the frustum. Evaluate all route clocks and all current transforms identically; do not remove actors, freeze traffic, alter collision/road contact or impose distance LOD. Overview traffic does not cast shadows or participate in first-person puddle reflection passes. Retain `frustumCulled=false` on batches and the count-compaction behavior. The per-car bound must be conservative.
4. Add tests on deterministic route poses, moving cars entering/exiting the view, exact transforms for every accepted instance and unchanged first-person traffic. Profile only against the identical browser/render preset, same orbit, zoom and camera samples and compare matched rendered images; do not report triangle-count savings as FPS savings.

## Priority 2 — tile existing indexed overview terrain for real frustum rejection

Sources: `src/overview/landscape.mjs` (extent `[-500,-352,1060,704]`, terrain geometry at 368 × 244 cells in full mode), `src/overview/landscape.worker.mjs` (transferred unchanged grid/attributes), `src/overview/model.mjs` (one terrain mesh), `src/overview/perimeter.mjs` (`terrainLevel`), `src/overview/camera.mjs` (terrain raycast and captured-photo point lookup). Current full terrain submits 179,584 triangles per visible draw.

Offline experiment: sampled `campusProfile` at the actual 369 × 245 terrain vertices; constructed conservative per-tile bounding spheres from all cells' real vertex positions, then tested the same opening and orbit camera frusta and the existing full campus framing at 960 × 540. Every estimated tile includes both complete original triangles for each selected grid cell.

| Tile dimensions in terrain cells | Total tiles | Opening visible triangles / calls | Eight-yaw mean triangles | Full home visible triangles / calls |
|---:|---:|---:|---:|---:|
| Original unpartitioned mesh | 1 | 179,584 / 1 | 179,584 | 179,584 / 1 |
| 32 × 32 (~92 m) | 96 | 78,848 / 40 | 79,328 | 159,744 / 82 |
| 40 × 40 (~115 m) | 70 | 84,480 / 28 | 86,176 | 166,080 / 56 |
| **48 × 48 (~138 m)** | **48** | **93,696 / 21** | **91,504** | **172,800 / 41** |
| 64 × 64 (~184 m) | 24 | 109,056 / 14 | 106,592 | 179,584 / 24 |

Suggested first benchmark: 48-cell tiles. The orbit mean is ~49% fewer terrain triangles, but the extra calls may be slower on CPU-constrained renderers, and the full home view benefits very little. This is why the no-extra-calls traffic optimization comes first.

Preserve exact visual geometry: reuse the original position/normal/UV BufferAttributes and material/texture; retain each original cell's index triangles verbatim, winding and diagonal inclusive, with no vertex duplication or resampling. Create a separate index buffer and compute bounds using only that tile's actual indexed vertices; `computeBoundingSphere()` on the shared, campus-wide position attribute would incorrectly defeat culling. Keep the original terrain geometry accessible, but out of the visible render pass, for `terrainLevel`, precise editor/camera raycasts, photo point registration and worker metadata. Confirm hidden-pick behavior against the actual Three version; do not swap it for a coarse plane. Disposal/draft rebuild must preserve shared attributes while a live tile uses them. No new material variants, independent colors, seams, or changed shader math. Validate full coverage/no duplicate or missing index triangle, tile bounds containing every referenced vertex, same raycast and terrain heights, same-camera imagery and realistic orbit timings across full-home, entrance and close landmarks. Fall back to the single mesh if actual timings regress.

## Lower priority — globally merged architecture and city soups

Sources: `src/overview/model.mjs` (`geo`, `outside`, `batch`), `src/overview/pavement.mjs` (`curbs`), `src/overview/district.mjs` (`districtStages`), `src/overview/perimeter.mjs`, `src/overview/grove.mjs`.

Executed the real geometry generators with no-op drawing context (no rasterization) and counted their explicit triangle arrays. Architecture's non-indexed `geo` contains 44,322 triangles including 20,796 curbs. Surrounding city `outside` contains 18,113 triangles. Separately, the building/amenity box generators return 7,868 boxes (94,416 triangles) before the other landscape blocks; these already use 72 m instancing cells. Exact vegetation instance count depends on the painted grass/exterior mask and was not measured; full crown geometry is 180 triangles per plant and already grouped into 72 m cells. The imported Gate 1 GLB has 28,100 source triangles in 11 primitives, already independently frustum-culled. A student GLB contains 30,718 source triangles in 10 primitives, with up to five close actors, but the existing 64 m switch keeps this detail out of the normal distant orbit.

| Cell size (m) | Architecture orbit mean triangles (current 44,322) | City orbit mean triangles (current 18,113) | Combined approximate orbit draws |
|---:|---:|---:|---:|
| 72 | 33,848 | 8,128 | 50–81 instead of 2 |
| 144 | 38,110 | 10,703 | 22–34 instead of 2 |
| 180 | 37,767 | 11,981 | 16–25 instead of 2 |

These bins assign each full original triangle by centroid and bound all three vertices. Even at 72 m, the combined savings average only ~20,458 triangles and add dozens of calls. Keep both soups unchanged unless actual timings/visibility show a better tradeoff. If tested later, partition the existing per-triangle position, normal, color and `nightNear` attributes without duplicating vertices or creating new material variants; check coplanar ordering and all night-window/curb silhouettes in comparison captures. The terrain and exact vehicle culling are better first experiments.

## Transition evidence follow-up
The new overview fence coalesces actual draws, and handoff waits for previous GPU work. The loading overlay still receives its first-frame notification on submission, not necessarily completed software-GPU display. If final profiling reveals a visible blank/frozen gap after the overlay disappears, make the software-only notification fire after the first actual fence retires, preserving the current loading animation and cancellation logic. This is a proposed measurement-driven refinement, not a claimed current defect.
