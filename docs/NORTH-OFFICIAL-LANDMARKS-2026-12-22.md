# North/west campus: official-map placement check

**Evidence:** user-supplied `KLCampusMap (2).pdf`, p. 1, PDF creation date 27 July 2026; public source [TAR UMT Kuala Lumpur campus map](https://www.tarc.edu.my/kl/KLCampusMap.pdf). Inspected coloured vector footprints separately from names (the names sometimes extend outside the roof). North here means the top of that sheet, not a new geographic datum.

## Registration and what we kept

For comparison *only*, the PDF point grid can be registered to the game's legacy drawing grid by approximately 1.27 legacy units per page point in both axes. This reproduces both PA wing centres, the north Q/R wings, S and W within 0.2 **game units**. Apply the existing `world.mjs` transform `[(px-725)*.34,(py-625)*.34]` once. This is a plan-to-game check, **not** survey accuracy in metres; do not apply it to GPS or replace terrain or Gate 1 coordinates. Values below are rounded, and different anchor types are not conflated.

| Object / comparable anchor | Projected drawing X,Z | Actual scene X,Z | Decision |
|---|---:|---:|---|
| Q north wing / R north wing | −89.2,−123.2 / −52.6,−123.2 | −89.1,−123.2 / −52.5,−123.2 | Retain paired bars, south companions and four existing links. |
| PA west / east wing centres | −160.0,−91.1 / −145.2,−91.1 | −160.0,−91.1 / −145.2,−91.1 | Retain both and the two cross-links. |
| P / N roof centres | −125.2,−100.1 / −85.0,−74.3 | −125.5,−100.6 / −85.0,−74.1 | Retain: P above-left of N; N left of Library. |
| Library overall footprint / assembly anchor | −53.3,−71.5 | −53.7,−72.1 | Retain between Q/R and M, east of N. Roof centre and assembly origin not perfectly equivalent. |
| M / V overall envelope centres | −53.9,−43.9 / 91.9,−34.1 | −54.4,−44.9 / 90.1,−34.3 | Anchor retained; fix roof shapes, not terraces. |
| S / W roof centres | 39.5,−73.9 / 87.2,−53.9 | 39.6,−74.0 / 87.0,−53.9 | Retain, different sides of Club House. |
| UA overall envelope / scene cover bounds | 75.0,−115.1 | 75.5,−115.6 | Retain north of the pool. |
| Main / learner water centres | 70.0,−94.4 / 59.1,−85.8 | 70.0,−91.8 / 59.8,−86.8 | Same order. No move justified from schematic offsets (2.6 / 1.2 game units); preserve photo-fitted basins and parking divider. |
| Club House main west bar / game Club House | 66.1,−73.9 | 62.7,−73.4 | Same south-side position; do not collapse neighbouring Heritage Kitchen into this separate footprint. Exact shared wall not established. |
| Fern House diagonal middle link | 111.9,−104.7 | 111.9,−104.7 | Retain diagonal alignment between lower return and upper front. |

**Confirmed graphic mismatch:** M and V used a single unbroken slab for the full height. Both diagrams explicitly show two long bars connected by two narrow crosspieces, not one solid roof. For M the page bounding rectangle is (411.7,365.9)–(480.2,414.8) PDF points, with bar inner edges at y=382.2 and 398.5. For V it is (745.0,390.3)–(822.5,436.2), inner edges y=406.7 and 419.9. The new upper geometry rescales those four disjoint rectangles into **each existing** shell envelope. It neither changes the world registration nor imports a new campus plan. Resulting high-level coverage: M 366.96 / 513 square game units (71.53%); V 322.98 / 435 (74.25%). Under the previous caps there was no open sky down to a lower roof/terrace between these bars.

**Unknown:** storeys served by these links, pupil access, doors, internal stairs and actual roof finish. Neither the official virtual tour landing page nor other results inspected established an identifiable elevated or street-level view of these specific M/V links. The earlier [official guide, campus plan p. 26](https://www.tarc.edu.my/files/international/93395742-B78A-46EC-AEF1-30B019E64926.pdf#page=26) is not a measured floorplan either. Do not infer a new playable passage. Ground-storey shell, collider, hillside apron and grade are preserved; the lower terrace and slightly shorter link caps are visual approximations. Deck/basin depths and building heights were not surveyed.

**Tests:** `node --test test/north-wing-plan.test.mjs test/hillside-footing.test.mjs`. Projection/occupied area, opening at three probe positions, both cross-links meeting both wings, ground envelope unchanged, and the existing skirt/terrain/contact regression. These are not photographic verification of the full campus.

## Secondary check: UA and the Club House/Heritage group

* UA already has **two** physical volumes, not a missing wing. `ua-sports.mjs` constructs the main roof at (75.48, −117.9), 35.62 × 20.02, and a genuinely lower southeast return at (86.915, −105.9), 12.35 × 4.81 at its roof. There is also a matching 12.13 × 4.60 southeast-return collider distinct from the blocked central court. The larger rectangular **zone** from `block-ua` includes open concourse; it must not be rendered as a surveyed rectangular roof.
* The diagram's west Club House bar (PDF 696.7–751.3, 309.8–332.2) and tall east bar (751–773.2, 278.2–344.5) cover the greater Club House/Heritage grouping. In the game the Club House is west of the already modeled `Heritage Kitchen` enclosed east dining space (bounds 79.55…87.74, −79.39…−66.94), with an accessible west courtyard (69.74…79.55, −79.94…−66.94) and two open canopy roofs. The PDF groups them; do **not** stack a new solid block on the photo-fitted restaurant, or draw its entire courtyard as a roof. Extrapolating the pink bar north to z≈−92.4 crosses the active deck (east edge x≈84.85); there is not enough information to infer a second enclosure or fill the pool access. A current elevated view showing the pool's east edge and the kitchen's entire roofline would resolve this.
