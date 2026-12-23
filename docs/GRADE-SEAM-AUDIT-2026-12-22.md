# Walkable contact, open steps and court footing – 22 December 2026

Baseline is v14, `13994ab`. This is a **model/physics** measurement in scene metres, not a campus elevation survey. The actual packed QA game exposes its final registered supports, cuts and solid colliders. The audit checks the same rules as the walking player. Do not count every floor above bare terrain as a floating building.

| Check | Before | After |
| --- | --- | --- |
| Registered rectangular/player ramp supports | 414 | 422 |
| Ground/registered-floor interior grid probes | 21,283 | 23,684 |
| Open supports below mathematical visual terrain by >0.03 m (apart from declared terrain cuts/replacements) | 0 | 0 |
| Open higher-vs-bare-terrain probes, **not confirmed floating structures** | 12,711 | 14,247 |
| Explicit sloped supports / ends / unobstructed end lanes within 0.18 m | 21 / 42 / 71 | 21 / 42 / 71 |
| Other slope-end lanes obstructed by walls/solids, not passed as walkable | 55 | 55 |
| Contact errors >0.03 m, nine real painted sports grounds | 191 / 191 | **0 / 191** |
| Open perimeter samples over 0.18 m outside explicit stair edges | 30 | **14**, all itemized below |
| West garden pavilion lip (16 over-limit perimeter samples) | 0.187 m | **0.170 m**, 0 over limit |

**What changed:** Five South and three Arena east court support areas place the player's feet on the existing visible deck. The modelled playing surfaces/terrain remain at the same location. Before, a settled grounded player's feet sat 0.049 m below the Arena acrylic and 0.086 m below the south courts. The west pavilion slab and support share one corrected riser constant, rather than changing global player stepping.

**Actual rendered court bases:** A separate check raycasts real production court slabs and the Full/Lite tessellated rendered terrain (not a mathematical ground plane) at intervals ≤0.25 m around five South Court playing-slab footprints. In both tiers the 1,030/1,030 perimeter samples found a base intersecting the soil, no open air underneath, and no ground penetrating the top. West basketball's 240 rim samples each had 0.023 m of embedment. The visible triangular marks were a **shadow defect**: at the exact same camera the marks disappeared when the QA renderer's shadows were disabled. The fix uses backside depth casting for four opaque court material families only; display remains two-sided and posts, roof and fence shadows are retained. No extra support plinth was invented.

**Unknown / excluded, not silently passed:**
- Block L `yum-east` and `yum-east-1`: 11 probes along x ≈ −40.792 beside the road/retaining side; bare ground up to 0.918 m above the lower deck. This is not the designated stair route. A surveyed side opening or additional ramp has not been demonstrated. No invented connection.
- `citc-entry-mezzanine`: 3 probes along the raised deck edge expose the existing 3.46 m drop to the lower level. The stair is elsewhere. Not an instruction to fill in the atrium, and not proof the real rail is complete.
- 94 explicit stair-side/end perimeter samples are separately flagged; the lateral edge of a flight is not automatically an intended entry. Of 50 samples with no open neighbour, 48 are on the Lower Ground library cut and 2 on the east SE stair foot. Grade audit alone cannot certify handrail completeness or architecturally intended access.
- 8 deliberate terrain cuts; date-specific obstructions/layering and the full per-category sample inventory are preserved in [the machine-readable record](qa/GRADE-SEAM-2026-12-22.json).
- This is not a visual pass for every object, an independent survey of TAR UMT, or a 0.03 m certification of every painted decal, car, tree, curb or road.

**Reproduce:** build a QA pack with `TAR_QA=1 npm run build && npm run pack`, configure Playwright and Chromium if they are not installed by default, then run `node scripts/grade-seam-audit.mjs --url 'file:///ABSOLUTE/PATH/release/TAR-UMT-The-Campus-After.html?qa=1&stills=1&fast=1&lite=1' --save-input inventory.json --roads --court-rims --json grade.json`. An exported support inventory can be rescanned using `--input inventory.json`. Run `node --test test/grade-seam-audit.test.mjs test/west-grade.test.mjs`. Never publish a QA-control pack.

## Road and footway contact: corrected, not completely resolved

This scan uses the actual packed WebGL scene and grounded mover. It inspects upward-facing/level-cap candidate geometry at each authored road/footway layer height and compares the actual world-space height of the rendered triangle centroid with the settled player's feet. Stripes, mixed-height/vertical faces, occupied points and points resolved onto other named floors are excluded or separately counted. Distinct triangles overlapping in plan are counted separately, so the count is not a count of separate defects or a statement of square metres. Both columns below use the *same* 66 batches, 86,216 triangles and fitted terrain in one Lite QA pack; only the optional pavement field is switched for the control.

| Tagged layer | Compared | >3cm before | >3cm after |
| --- | ---: | ---: | ---: |
| Carriageways | 19,243 | 19,237 | 295 |
| Footways | 8,160 | 8,125 | 1,902 |
| Raised sidewalk | 7,020 | 7,016 | 21 |
| Paired pavers | 196 | 196 | 0 |
| Standard kerb tops | 6,456 | 6,455 | 10 |
| Lower kerb tops | 104 | 104 | 92 |
| **Total** | **41,179** | **41,133** | **2,320** |

A spatial index is filled from the actual refined and graded structural caps. It does not change ground elsewhere, the visible mesh, any cutout or the outward-facing `ground` support identifier. Explicitly authored higher floors retain priority. A very slow step between adjacent tagged materials recognizes the material boundary, but a steep hill in one continuous material retains its previous slope constraint. Regional hand-fitted heights at Gate 2/Rimba are not overwritten merely because there is another lower triangle.

**The outstanding 2,320 coarse-target deviations, itemized, not passed:** 2,095 samples still have bare-ground feet below an unregistered surface (1,859 at the late-installed `Rimba east / Block C crosswalk`, 233 on the `Block C · photo-matched roadside apron`, 3 on the `Block C · westbound crossing refuge`). 103 are above a different indexed pavement (14 at the CITC threshold and 89 at that westbound refuge); 48 are below higher overlapping indexed pavement; 74 are above/below a separately fitted walk datum (notably Gate 2's apron or Rimba's 0.256 m base-to-terrace offset). The latter groups are neither all verified defects nor all verified intentional. Full/Lite regression traversed each of 102 fixtures forward and backward in each era, and exercised 48 arrivals in each era/tier: no failed movement or ID changes, largest per-stride step 0.150 m. That is **not** a pass of the ±0.03 m road-surface audit. Next targeted work should inspect the late-authored Rimba/Block C/CITC fitters and add proven exterior floor caps at those emitters, not lower all kerbs.
