# Campus-wide follow-up · 22 December 2026

Baseline: upstream main `f8dce97bae7f89d25b08325124d1d9841fdcd184`, plus the separately delivered December 22 pool reconstruction. The earlier swimming-pool water, liner, perimeter screen and parking fixes remain in this cumulative build. The previous pool proof is in [POOL-RECONSTRUCTION-2026-12-22.md](POOL-RECONSTRUCTION-2026-12-22.md).

## Visual evidence and scope

- Gate 1: The [30 June 2026 photo](https://commons.wikimedia.org/wiki/File:260630_-_Main_Entrance.jpg) shows a narrow, two-section navy wayfinding board. The prior two printed overlays used untransformed local coordinates while their backing was in gate/world space. Attach the painted face and support posts as one grade-anchored assembly, keeping the position, gate, road and entrances. Destination text was not resolvable; graphic ink lines are a visual approximation, not claimed real wording.
- Red Bricks: [the official entrance photograph](https://www.tarc.edu.my/files/dsa/85E6AB1D-E151-444B-A06F-6F46C999A4E5.jpg) shows three dark projecting fittings above the red fascia. Represent their visible silhouettes in the existing geometry batch, not imaginary light throw or wiring. No new global illumination, collision or ceiling beam.
- Fernhouse: see [FERNHOUSE-FRONTAGE-2026-12-22.md](FERNHOUSE-FRONTAGE-2026-12-22.md). Correct the window grouping and curved fern rooftop lettering from university photographs; no invented rooms.
- Heritage Kitchen: [the official restaurant entrance photograph](https://www.tarc.edu.my/files/dsa/heritagekitchen/6810D8B2-4804-4FCA-88BA-80E1194F9DE7.jpeg) shows the restaurant sign suspended below the shelter behind the fence rather than mounted on the yellow dining-room gable. Existing sheltered bay retained; no fabricated entrance.
- Main Library: [Library handbook p.21 (PDF p.22)](https://www.tarc.edu.my/files/library/AA7044F0-9296-4E40-AEAF-F598270F4C02.pdf#page=22) shows an ivory service counter, black diagonal fascia band and two lines of gold lettering. The old game displayed a flat silver counter with a large blue banner. Fit the visible cue onto the existing counter footprint and collider. Preserve seating, lobby circulation, the non-playable stairs, and the established split-level uncertainty. The handbook does **not** establish unseen floor dimensions.

All dimensions not explicitly measured are approximate modeled fits. Photographs are evidence for visible details, not precise geodetic coordinates. V11 atmosphere, terrain datum, culling, movement architecture and existing era assets remain the design baseline.

## Reproducible validation

`TAR_QA=1 npm run build && npm run pack` generates an instrumented QA-only export. Separately rebuild without TAR_QA for production. `scripts/campus-regression.cjs` exercises the actual loaded browser mover with every JSON walk route fixture and all registered map destinations, both directions and eras, Full and Lite separately. It reports individual failures rather than treating a partial run as a pass. It uses a separately installed Playwright/Chromium, with a software WebGL path. It is not a GPU FPS test.

## Navigation findings (actual game runtime)

The baseline run covered 89 route fixtures. Six failed in both tiers and eras. Four fixture IDs were affected by two genuine game problems: excessively steep basketball-court-to-bus approach grades, and a modeled parcel kiosk blocking the hostel route. The other two were obsolete Library itinerary coordinates crossing an existing solid planter; the supported curved lower sidewalk already existed and was tested as the correct route. The original blocked path is retained as a negative-control test. See [COURT-BUS-AND-HOSTEL-ROUTE-2026-12-22.md](COURT-BUS-AND-HOSTEL-ROUTE-2026-12-22.md) and [NORTH-LIBRARY-ROUTE-QA.md](NORTH-LIBRARY-ROUTE-QA.md).

| Tier | Era | Before routes (each direction counts once) | After | Map destinations after |
|---|---|---:|---:|---:|
| Full | 2026 | 166/178 | 178/178 | 41/41 |
| Full | 2126 | 166/178 | 178/178 | 41/41 |
| Lite | 2026 | 166/178 | 178/178 | 41/41 |
| Lite | 2126 | 166/178 | 178/178 | 41/41 |

**664/712 → 712/712** directional route traversals, **164/164** destination placements plus out-and-back movement, no browser or network errors in either final tier. 48 baseline failure signatures resolved and none introduced. Of those 48, 16 correspond to the two legacy itinerary corrections, not a physical game change. QA export SHA-256: `452ad5208f01ba320aee28863f869c51ee586a8d6fb39341cdda329a0046cd99`. Raw reports are in the separate proof archive.

## Rendering and startup

The pool normal maps previously were omitted by first-view upload and environment/normal shader slot differences were not represented by the idle warm-up key. Corrected the warm-up slots and shader grouping without changing V11 lighting. A counted renderer using actual pool meshes preuploads 2/2 normal maps (previously 0/2, 163,840 bytes), and a controlled material fixture queues 4/4 distinct variants instead of 1/4. These are instrumented upload/queue counts, not measured GPU FPS or latency.

Matched screenshots: before and after same 1000×640 camera, Lite, 2026, offline Chromium SwiftShader. The five visible local improvements were individually inspected. Software shadows are angular; GPU shadows and FPS were not measured. Several *parallel* capture attempts crashed in the constrained cloud environment, then passed in serial. Actual campus reference fidelity is not equivalent to browser route coverage. The remaining unverified building interiors/terrain survey and physical kiosk position are not claimed complete.

## Production artifacts

- `npm test`: **571/571** tests passed, including the pool regression suite. No pre-existing test removed or threshold weakened. The old Library fixture is retained as a blocked negative control.
- `npm run perf:check`: **22/22** checks passed in the isolated serial run.
- `npm run build` and `npm run pack`: both passed. The production `play/index.html` and distributed HTML are byte-identical (7,222,694 bytes, SHA-256 `db975455dd610b58e125bf459165ce5dbd2ee3e2c33807eb98cd5898b071f592`). The QA export is separate and not included in production.
- Normal production entry smoke: opened the offline packed file (QA hook absent), clicked Enter, opened G map, arrived at Heritage Kitchen, exercised WASD and T; no console/network errors. This is a smoke check of entry and inputs, distinct from the full route measurements.
