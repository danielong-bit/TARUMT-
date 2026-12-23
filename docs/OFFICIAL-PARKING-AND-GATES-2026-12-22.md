# Official site plan: physical parking and gates

Source: user-supplied *TAR UMT Kuala Lumpur Campus Map*, 27 July 2026, p. 1. The graphic is a schematic. Its parking parcels and legend establish plan position, shape and use, not surveyed grades, exact marked bay counts, entry permissions or occupancy.

**Fifteen grey fills** carry parking symbols: staff (red P), student (blue P), motorcycle (black). The display-list index in `src/campus-packs/official-parking.mjs` identifies each original vector unambiguously; 192 and 193 are separate fills within one map district. Polygons use the existing 1900-wide schematic-to-world transform, never the Gate 1 driveway rotation.

| PDF fill | Place | What changed in the game |
|---|---|---|
| 23, 891 | Northern staff lot; Block D/PA staff lot | Registered surfaces and representative bays |
| 180, 185, 356 | North of Arena / south of UA; hostel road; East Campus approach | Registered surfaces; existing roads and buildings take visual precedence |
| 192, 193 | East perimeter and Sri Rampai approach | Two separate registered surfaces, not one arbitrary rectangle |
| 195, 354 | Southern motorcycle lot; north-west of Block K | Motorcycle-width vs. student-car-width illustrative markings |
| 3, 171, 174, 602 | C/B; TTSS/CITC; pool/UA west; library staff | Existing access/architectural context retained. Physical coverage is **not** claimed for the full source polygons. Library/pool approaches have photo-fitted geometry. |
| 894, 896 | Pockets by blocks C and D | Existing teaching-building footprints overlap the schematic lots. Do not pave through a building or draw an as-built outline. Resolve footprint conflict using a better reference. |

The nine registered parcels are not raised boxes or atlas textures laid across the scene. The actual walkable terrain is split into ordinary soil and a locally shaded terrain batch. Each triangle is drawn once. A position-registered material supplies bitumen and representative bay paint. Existing roadway, pool deck, steps, structures, trees and the lamp base on lot 185 are not deleted or painted over. The original ground profile/collision stays unchanged; localized existing terrain faces are refined for visible contact. The map consumes the same registered polygons. No cars, new traffic permissions, gate arm systems or automatic parking-space counts are inferred from the plan.

**Measured:** 11,591 points on actual rendered lot geometry in each preset, maximum surface-to-mover difference 0.02039 m Lite / 0.02101 m Full. Additional local terrain refinement faces: 1,150 / 502, respectively. The mask uses 1,356,800 R8 texels before mipmaps. All original street-mesh budgets stand. The culling integration test proves the rendered parking tiles retain their sampler and every surface triangle after subdivision into terrain cells. This matters: an earlier candidate discarded the parking child when tiling; the real renderer census caught it before release.

**Gate checks:** physical marker posts for Gates 2, 4, 5 and 6 already exist. Each marker clears existing lane geometry; Gate 5 also has an existing distinct hostel entry. No duplicate kiosks or invented gates were added. The four named approach fixtures follow the existing road curves and were exercised at ground level in both directions/eras before publishing. A separate nine-route fixture walks four metres within each newly registered parking area; these short checks are not proof of a continuous drive between every lot and every gate.

Reproduce: `node --test test/official-parking.test.mjs test/frame-budget.test.mjs test/refine-road.test.mjs test/campus-roads.test.mjs`. Run the packed QA game with `scripts/campus-regression.cjs` for gate/lot walks and the actual sampler-aware full scene census for exposed surface coverage. Schematic boundaries differ from exposed parking when buildings, lanes, vegetation or existing authored surfaces are in front.

## V17 – secondary entrance frontages (recovered build)

The original signed map markers remain. The additional physical openings are separate, built in the local frame of the existing walking/driving corridor, never by moving the map pins or terrain. Gate 5 retains its narrower hostel footway rather than creating an invented vehicle road. Gate 6 is a separate on-campus service entrance **interpretation**, around 21.8 m from the schematic pin; the model does not block the public Jalan Malinja carriageway. The official security table identifies Gate 4 with CECE and Gate 5 with the Hostel; absence of Gate 6 from that table does not establish opening hours or closure. Gate hardware, colors and landscaping are not surveyed reconstructions.

| Gate | Modelled threshold X,Z (m) | External G-map camera X,Z | Asphalt/paving triangles | Largest centroid-to-campusProfile separation |
| --- | --- | --- | ---: | ---: |
| 4 · CECE | 98.2743, 64.1805 | 107.1168, 61.2000 | 364 | 1.317 cm |
| 5 · Hostel | 193.1377, −136.4974 | 183.9499, −136.9726 | 420 | 1.305 cm |
| 6 · service | 63.7344, 40.8397 | 75.3950, 48.0400 | 312 | 1.371 cm |

Each checkpoint has two piers, a spanning lintel, signs on both faces, a raised verge-side barrier and an off-axis windowed guardhouse. Apron quads sharing the original roadway are omitted rather than placed above it. Column/booth foundation depths use the lowest corner elevation. The dedicated geometric tests raycast both signs and actual opening, walk both directions across a 9 m threshold trace with the new colliders, and check every apron triangle. They do not on their own certify all adjoining campus roads: use the full scene audit and first-person captures for release.
