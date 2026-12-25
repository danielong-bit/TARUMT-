# Scoped road transition repair — review branch, 26 Dec 2026

Base: integrated review commit `1ad2209e7b5e0ff1bd86596c9a830f82968e472d`. Not merged to main, deployed, or a civil-engineering survey. The prior [road screen](qa/SPRINT-ROAD-GRADE-SCREEN-2026-12-26.json) found four centerline outliers in the existing authored network. Inspecting the **emitted** pavement independently confirmed that the high local gradients were real in-game slopes, not missing collision or a painted marking mistaken for a bump. The prior DEM versus fitted profile investigation pointed to short authored terrace/pad transitions; changing mesh height uniformly would not fix the knee shape.

## Reference constraints

- [TAR UMT official KL Campus map, page 1](https://www.tarc.edu.my/kl/KLCampusMap.pdf), directly opened and visually inspected: East Campus perimeter and SB access branches are separate from building footprints and marked pedestrian facilities; Block A access, TTSS and Arena courts retain their authored relationship. It is a schematic, not a surveyed elevation drawing.
- TARC Education Foundation, [Business Review Report 2024](https://www.tarc.edu.my/pubinfo/pubimg/TARC%20EF%20Business%20Review%20Report%202024.pdf#page=50), printed pp. 54–55 (PDF pages 50–51), downloaded from the university and visually inspected. The photos of newly surfaced TTSS/CITC paths in p.54 show continuous asphalt access and lane markings. The six East Campus photos in [p.55](https://www.tarc.edu.my/pubinfo/pubimg/TARC%20EF%20Business%20Review%20Report%202024.pdf#page=51) show the curved perimeter vehicle road with a separately terraced teaching area, marked parking, rails, banks, and actual sloping paved vehicle access by the faculty. These support keeping a natural hill with a smooth vehicle surface, rather than interpreting the steep authored terrace break as a deliberate speed hump. The photos do not establish a precise spot elevation, gradient, exact date of a road segment, or the precise Block A bend; do not trace a different image as a surveyed road profile.
- [TAR UMT DSA vehicle entry and parking guidance](https://www.tarc.edu.my/dsa/a/vehicle-entry-pass/application-for-vehicle-entry-pass-car-and-motorcycle/) establishes ordinary vehicle use in both campuses and at the Arena. Independently, the [KL campus description](https://www.tarc.edu.my/kl/index.jsp) explicitly describes its hilly surroundings. Thus roads need continuous driving and walking contact, **not global flattening**. [GEDTM30](https://portal.opentopography.org/datasetMetadata?otCollectionID=OT.082025.4326.1) cannot resolve these micro-level kerbs/terraces by itself.

The fix is a game-model continuity correction to provably abrupt transitions produced by fitted local grading. No new surveyed road dimensions, external images, road shape, building relocation, parking or stair locations, or real-world speed-hump claims are introduced. Existing route curves, curb geometry, elevations at strip endpoints, and all fixed building ground footprints are retained.

## Implementation

Five bounded, lateral-feathered road strips share the same baseline game profile: East Campus outer road's two terrace changes, SB front, the Block A drop-off 90-degree bend, Arena east. Each longitudinal Hermite span samples the exact original endpoint height and derivative for its lateral section. The drop-off also keeps an exact authored corner height and a short smooth bend plateau to prevent a knee when changing heading. The outer shoulder fades the **difference**, not the entire elevation. The patch is applied at the common grading profile and as a relative adjustment after original footing/cut rules, so walking support, road rendering, vegetation/fixtures, traffic, and terrain keep their established datum. The existing grade field, macro DEM, East teaching terraces, stairs, and road map remain unchanged. No new mesh or texture allocations.

## Quantitative evidence

[Before/after actual cap contact](qa/SPRINT-ROAD-TRANSITION-CONTACT-2026-12-26.json) tests both render tiers, five sites, each centre and two lateral offsets, sampling at 0.5 central station intervals (actual horizontal separation for peak grade; second difference remains a heuristic, not a road design limit). The additional East south seam was revealed after the first East transition was smoothed. Values use game-space units; peak grade shown across the checked local interval, not real street measurements.

| Local transition | Baseline worst peak grade | Candidate worst peak grade | Baseline worst second difference | Candidate |
| --- | ---: | ---: | ---: | ---: |
| East Campus | 52.86% | 12.75% | 0.1941 | 0.0200 |
| East Campus south | 49.59% | 11.47% | 0.2046 | 0.0190 |
| Block A drop-off | 38.83% | 28.96% | 0.1927 | 0.0474 |
| SB front | 40.80% | 21.59% | 0.1240 | 0.0192 |
| Arena east | 40.89% | 12.37% | 0.0732 | 0.0228 |

- 978 actual Three.js asphalt-cap rays (489 per tier) and separately indexed player/vehicle contacts; no missing hits or blocked moves in either direction. Actual rendered road-bed vs player index maximum measured discrepancy 0 game units at sampled locations; vehicle surface maximum difference 0.0229 game units (vehicle sampling includes raised paint/overlapping cap).
- Emitted adaptive terrain triangle lies 0.0465–0.1281 units below the road cap at all sampled locations, zero ground pokethrough. This check does not cover unrelated props or visual browser output. Existing separate building-base audit is unaffected.
- Maximum actual per-step player rise on these sampled walking lanes is 0.0382 vs baseline 0.0534 game units. Footing movement remains reversible; the underlying incline still exists.
- [After mathematical road screen](qa/SPRINT-ROAD-GRADE-AFTER-2026-12-26.json): all 24 road lines and 6,181 eligible centreline sample stations have zero previous `>0.055` second-difference flags (baseline 12 flagged stations). Actual local cap proof supersedes mere profile sampling; no assertion that all campus roads are survey-correct.
- The ground profile is unchanged across every sampled actual building wing footprint. All other authored route centreline samples are unchanged except a neighbouring East café walkway's feathered shoulder (≤0.034 game units). No adjacent sampled new ground slope reaches the existing walk lockout threshold.

Reproduce: `node scripts/road-grade-screen.mjs`; `node scripts/qa/road-transition-contact.mjs --baseline` and `node scripts/qa/road-transition-contact.mjs`; `node --test test/road-transition-grade.test.mjs`. The probe uses the actual road writer, grade tessellator, terrain mesh, vehicle pavement, player bed, and vertical mover without opening Chromium; actual browser drive/walk visuals and integrated full-suite/build rerun are separate gates.
