# Gate 3 shared carriageway / footway render seam

**Observed in the actual 640 × 400 Lite second-review Gate 3 capture.**
The white triangular fragments on the roadway are not intended lane markings.
They are portions of the Red Bricks concrete footway which sits on nearly the
same centerline as the initial Gate 3 drive. The red-bricks-avenue walking
route deliberately shares the approach and later leaves the gate3-spur motor
route. Their nominal caps are only 0.011 game units apart (0.006–0.008 at
joints / edge strips). Independent relief tessellation produces different
interpolated heights, so some paving triangles become the topmost material
above asphalt.

The original pose, exact projection and actual source-emitted triangles
identify three visible Lite bright-fragment pixel rays:

| Screenshot coordinate | Before top cap datum | After top cap datum |
|---|---:|---:|
| (190,351) | Footway 0.055 | Asphalt 0.066 |
| (314,307) | Footway 0.055 | Asphalt 0.066 |
| (167,324) | Footway edge 0.058 | Asphalt 0.066 |

The Full view likewise had a concrete fragment at (429,310), now asphalt.
The brown foreground at (387,383) was already asphalt before and is unchanged;
the drain grate (570,343) is 0.090 over asphalt in both builds. These rays
identify material/height, not lighting; there is no evidence for removing the
brown tone or the real drain. The terrain is below the asphalt throughout the
tested region (minimum game clearance 0.0484 Lite / 0.0658 Full), not a
carriageway hole.

## Narrow change

Subtract the existing Gate 3 drive-cap *polygons* only from the Red Bricks
footway's visible paving / edge / slab-joint fragments, so the common approach
has one physical visible top. Retain all exposed footway areas including
the eastward departure, the unchanged road cap and curb/drain, both registered
routes, floor IDs, colliders, building footprints and the terrain profile.
No claimed real-world slope or measured width is added. The prior registered
map-only Gate 3 drive alignment and [official covered walk reference](map-evidence/next-campus-reference-audit-2026-12-25.md#b-gate-3--taman-melati-covered-walkway-duplicate-support-row-in-aerial-model)
remain the source of truth; this is a correction to overlapping game geometry.

## Evidence (production road builder, Full + Lite)

18,408 motorway surface probes per preset. Before: 12,958 overlapping
pavers each, 389 Lite and 139 Full apparent protrusions over .0005
(max .015319 / .007399). After: zero overlapping paver samples, zero
protrusions, zero missing asphalt. All 337 exposed walkway samples per
preset remain supported. 1,500 bidirectional continuous mover steps per
preset (shared entrance and eventual fork) all passed; max per-step rise
.01330. Both 2,520 terrain probe sets have zero holes/soil protrusions.
The visible road cap and player foot height match exactly on all sampled
motor stations. Existing road refinement added fewer faces by 269 Lite and
477 Full, with no global budget increase or capped round.

The [machine-readable proof](qa/SPRINT-GATE3-PAVING-SEAM-2026-12-26.json)
contains the baseline/post-fix measurements and exact screenshot pixel
rays, using the second-review actual QA cut inventory. Run:

    node scripts/qa/gate3-seam-screen.mjs --inventory <QA-gradeSeamInputs.json>
    node --test test/gate3-paving-seam.test.mjs

Actual packed-browser screenshot comparison is an integration gate, not
claimed complete by the headless source proof. Use exactly the same
Gate 3 arrival, viewport 640 × 400 and camera pose; the brown lighting and
drain should remain, the pale protruding triangles should disappear.
