# TAR UMT · Living Campus — second acceptance round

Prior verified deployment: Site V15, source 33b072ba98fce534315cceced6e20f13bd320b5c.
The baseline report, 58 actual eye-height renders and raw measurements were
delivered separately. This round does not delete/redefine the .03 m ground
or .02 m tyre tolerance.

## Additional work

1. Precisely register actual late-emitted road/footway caps, not paint,
   walls, or a blanket terrain offset, through the existing roadPlayerBed.
   Physical shapes and road grades remain otherwise unchanged. The independent
   exact triangle test verifies cap heights and ignores vehicle/rail/fascia
   layers. Previously unregistered Rimba east/Block C and Rimba roadside
   and Yum crossing surfaces become known player contact surfaces.
2. The official PDF identifies Block B/C (#3), TTSS/CITC (#171), Pool/UA (#174)
   parking. Only independently confirmed bare-ground interior rectangles
   are paved. Full official shape remains the reference polygon, not the
   as-built polygon. No building, photo-fitted drive, pool deck, road or
   landscaping is removed to inflate the map overlap score.
3. All 75 parked vehicles and the moving shuttle were independently
   rechecked; the original nine and three added clipped parking rectangles
   have no sampled vehicle or bus body overlaps. Parking is not populated
   by guessing. Refer to the independent machine-readable record under
   docs/qa/round2-vehicles.

### Coordinates for the confirmed parking repairs

The original diagram coordinate ranges, with X=(u-725)*0.34, Z=(v-625)*0.34:

| PDF path | Region | Physical patch diagram bounds | Scene X / Z bounds (m) |
|---|---|---|---|
| 3 | Block B/C | [427,693]–[491,713] | X -101.32…-79.56, Z 23.12…29.92 |
| 171 | TTSS/CITC | [397,831]–[419,907] | X -111.52…-104.04, Z 70.04…95.88 |
| 174 | Pool/UA | [773,293]–[845,387] | X 16.32…40.80, Z -112.88…-80.92 |

The paired residual export under docs/qa/round2-grade gives actual mesh/owner,
triangle index, X/Y/Z, foot and profile heights, signed delta and evidence
classification. The map residual CSV contains the physical world bounds for
each incomplete reference-feature/cell combination. Those bounds are not a
claim that every partial cell represents a missing built structure.

### Remaining schematic-vs-model low-overlap comparison

| Reference area | PDF world center X,Z | Model center/origin X,Z | Difference | Sampled overlap |
|---|---|---|---:|---:|
| Central hostel | 255.61,-129.36 | 255.61,-129.17 shelter | 0.19 m | 29.6% |
| Gate 1 court | -35.01,57.39 | -39.49,58.70 playing-center | 4.67 m | 45.8% |
| Block V | 91.93,-34.04 | 90.10,-34.34 roof-kit center | 1.86 m | 57.2% |
| Block C | -88.70,2.29 | -88.40,-0.34 wing-assembly origin | 2.64 m | 63.5% |
| Block D | -115.66,-38.22 | -114.58,-39.78 wing origin | 1.90 m | 60.7% |
| TTSS | -149.56,75.36 | -149.80,77.44 arrival-bounds center | 2.10 m | 69.4% |
| Heritage Kitchen | 82.59,-78.06 | 83.64,-73.34 main ridge center | 4.84 m | 44.4% |

Centers/origins are not always equivalent anchor types. The TTSS arrival
bounds and Heritage main ridge are not surveyed compound roof centers; the
hostel center already aligns while its open shelter lowers overlap. Gate 1
court is fitted to a local photographic entrance and cannot be shifted solely
to optimize schematic overlap. None of these seven rows is silently labelled
a verified zero-discrepancy reproduction. Corrections to unverified structure
or terrain require corroborating reference geometry.

The pre-fix independent visible-surface inventory found 330/330, 456/456 and
1,739/1,739 sampled interiors respectively as exposed laterite, 100% inside
the official parking feature with no other nonvegetation/transport primitive.
Correctly registered physical asphalt added 1,123.63 model-square metres
(147.97 + 193.28 + 782.38), leaving the occupied/photo-fitted surrounding
surface intact; no fabricated vehicles or bay count. New parking material
is visual finish on the terrain itself, not a floating overlay.

## Measured road/vehicle repairs on the final frozen V16 source

Road audit initial 41,133 of 41,179 raw ground-vs-face samples were beyond
3 cm; V15 2,320; late cap repair 138; final curb and paint repair 113.
The final scanner compared 41,162 eligible samples (classification of paint
changed the sample denominator). All 113 raw discrepancies are lower faces:
the independent vertical ray pass proves a genuine upper surface within
3 cm of the actual foot for each of them. Counts: 50 real higher paved caps,
12 Rimba main tiles, 42 Gate 2 interlocking bricks, 6 Jalan Malinja upper
pavement, 3 Gate 2 edge bricks. No >3 cm higher omitted triangle was hit
within the ±0.43 m proof window. 10 Gate 2 curb positions now have zero
same-face mismatch to the measured precision; 15 CITC paint-strip locations
now max .02949 m. 113 lower-face deltas are still recorded; the number of
observed **actual top-surface contact defects is zero in this sample set**.
This is not a survey or a continuous guarantee for every untested surface.
The distinct 14 exposed Block L/CITC perimeter probes are still documented
and are not treated as verified designated path breaks.

Final vehicle audit: 75 parked actors, 284 wheel footprints, zero outside ±20
mm in Full/Lite; Full -12.08 to +17.09 mm, Lite -12.08 to +18.76 mm. Moving
campus shuttle 403 poses x4 =1,612 footprints per tier, zero outside ±20 mm;
1,388 sampled chassis positions no intersection. All 105 live fixture
centerlines have zero parked vehicle obstruction; minimum clearance 1.012 m.
All 12 terrain-painted lot polygons have zero parked bodies and zero sampled
shuttle body intersections. 17/17 dedicated regressions passed. The
complete final source-hash-checked evidence is in docs/qa/v16-vehicles.

Integrated npm test: 662/662 passed, no skips, no failures. Production
Vite and single-file pack completed. No QA game hooks in production HTML.
Production HTML SHA-256 0041ac1b38e3cb68fe5cee553822e2dd2f53e5cfe6114532e64ce0e8dcd51c3a.
Exact QA packed SHA-256 7718be6e242371df660fbc33470ad869524953124fcbdd5062f27edd2c898ac4.

## Final whole-sheet WebGL replay

The four-pass capture of the actual combined frozen source submitted 2,397
real present/common meshes. Coverage uses the same original 247-cell sheet,
106 reference features and calibrated X/Z transform as V14 and V15:

| Category | Before V15 (V14) | V15 | V16 |
|---|---:|---:|---:|
| Cells with >=70% eligible geometric evidence | 94 | 113 | 114 |
| Partial/conflicting eligible cells | 49 | 30 | 29 |
| Empty/unmarked on official diagram | 96 | 96 | 96 |
| Context or symbol only | 8 | 8 | 8 |
| Terrain below mapped samples | 99.7% | 99.7% | 99.7% |
| Registered model parking parcels/cores | 0 new official parcels | 9 | 12 |

Exposed specific material across the whole official polygon, not merely the
new clipped patch: B/C 0 to 38.9%; TTSS/CITC 0 to 12.5%; Pool/UA 9.6 to 41.9%.
Within the three newly registered hardstand cores (exclude exact boundary
pixels) 310/310, 380/380 and 1,645/1,645 previously bare points now render
actual parking asphalt. Inclusive-boundary visible counts are 318/330,
380/456 and 1,645/1,739. Remaining differences are exactly boundary pixels
in this core subset; there is no claim all of the large official source
polygons were resurfaced. 14 real parking-shader terrain draw meshes; no
invalid GPU capture pixels. Three census regressions passed after recapture.

29 cells remain below the overlap triage threshold; the full positional
and pixel sample records are in docs/map-evidence. The schematic's missing
elevation and facade/entrance detail is not evidence to arbitrarily shift or
create a building. No whole official building group lacks physical geometry,
but there remain specific footprint discrepancies, unresolved C/D pockets
and unverified Gate 4/5/6 structural forms. This is explicitly **not** a
100% real-campus acceptance; it closes demonstrated grade-contact defects
and additional confirmed land-surface omissions.

### Fourteen perimeter candidates

Independent lateral motion using the actual 422 registered supports and
2,662 solid obstacles clarified the earlier 14 candidate drops. The 11 Block L
candidate coordinates at X -40.792 fall on the lower hall y=-0.718 beneath/in
the 1.22 m Estates upper platform (upper datum .332, adjacent road .200;
.918 m lower-to-outer-road delta). This is not an intended direct stair
connection; the actual routes use the designated stairs and approaches.
The three CITC candidate points at X=-110.862, Z=118.12293,117.38390,116.64488
have 3.460 m mezzanine/ground separation. Actual lateral mover on the upper
storey stops without any fall; the reverse mover remains on lower storey.
These are separate overlapping levels, not forced edges to be flattened.
CITC real railing completeness is not established by this check. Exact 14
records and mover results are preserved separately. No arbitrary new opening
or bridge was created.

The 11 Block L retaining-side points were further independently checked by
11,321 production-mover states on a .10 m grid. Nearest reachable normal
lower-floor points are 1.300–2.009 m from the candidates. They lie beneath
the actual Estates slab/guardrail envelope; the lawful route uses the
separate staircase. Three CITC points remain separate mezzanine/lower floor
with zero fall when attempting the outward move. These fourteen candidates
are not broken designated through-routes; visual real-world railing detail
and 94 other stair-side/50 no-neighbour cases are not certified by this
bounded check.

Final actual packed replay: 105 route fixtures; both directions and both
eras, 420 journeys **per** quality setting, 840 total, 430,160 movement
increments per setting, 860,320 total, 96 arrival checks per setting.
Zero route or arrival failures, max step .150 m, zero console errors.
Final 50 actual eye-height inspection views and 11 captures along continuous
routes, all successful with no drift >.003 m or console errors. Desktop
Chromium WebGL software rendering was used, not a real hardware FPS claim.

Final G-map browser check: actual rendered list of all 12 registered parking
polygons exactly equals the emitted authoritative mask plan; 23 roads,
34 footways. Gate 2/4/5/6 approach arrivals all ready. Actual player
clicked the Gate 2 menu control and reached (-92.6,129.44) on ground,
with no page/console errors. These are verified approaches, not fabricated
gate facades.
