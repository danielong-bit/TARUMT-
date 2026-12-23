# Campus acceptance: V14 baseline versus campus-wide repair

Baseline: deployed Site v14, 13994abccfda8ee476c81bee0cf4034db7be2c27.
This is an audit of the game's actual emitted geometry and mover, not a
survey of TAR UMT or a certification of all hidden structures. Measurements
are in the existing scene's metre-scale coordinate system.

## Measured, evidence-backed repairs

- Foundations: 49 closed footprints, 14,792 physical perimeter samples in two
  quality presets. 17 defective bases repaired; worst baseline 1.296 m, worst
  final sampled gap 0.023 m. The lower SB enclosure, four SG hall sections and
  29 covered-link posts were inspected by another 1,768 probes, no air gap.
- Courts: 191/191 open paint-surface samples had foot mismatch greater than
  .03 m; repaired to 0/191 across nine courts. West pavilion 0.187 to 0.170 m
  step; 1,030 perimeter points per quality tier checked on the five south slabs.
  The triangular fascia marks were proven to be a localized shadow artifact,
  not holes, and corrected using only court material depth casting.
- Vehicles: 75 parked models, 284 tire-contact samples. 13 vehicles / 33
  wheels exceeded .02 m before, 0 after (worst 0.01876 m Lite, 0.01709 Full).
  The moving shuttle: 403 poses / 1,612 contacts, 67 outside tolerance to 0.
  One confirmed static gate-post overlap to zero; three diagonal car collider
  angles corrected. The independent body/obstacle check covered 2,221
  registered solids, 82 known walking routes, 34 footway centerlines, 23 drives
  and 1,388 shuttle positions. The visible-edge audit also checks classified
  curb, rail, fence, trunk and raised pavement triangles.
- Official map: 247 grid cells, 106 features, 66 building/compound groups,
  9 courts, 2 pools, 15 parking fill components and 7 numbered gate symbols.
  Nine previously unrepresented parking parcels now use real terrain shading,
  with measured grade refinement and no additional road triangles. 11,591
  actual parking terrain contacts per preset, worst .02039/.02101 m.
  Exact plan contours including the retained lamp-pad cutout drive the G map.
  Gate 2/4/5/6 markers retained, validated arrival controls added.

## Verification limits

The grade, vehicle and official grid source records are independently
reproducible, and classifications and unresolved rows are retained:
[grade-seam](GRADE-SEAM-AUDIT-2026-12-22.md),
[foundations](FOUNDATION-CONTACT-2026-12-22.md),
[vehicle wheels](VEHICLE-CONTACT-2026-12-22.md),
[vehicle space](VEHICLE-SPACE-AUDIT-2026-12-22.md),
[whole-sheet census](FULL-CAMPUS-GRID-AUDIT-2026-12-22.md) and
[parking/gates](OFFICIAL-PARKING-AND-GATES-2026-12-22.md).

66 building groups have physical geometry; six sit below the conservative 70%
top-view overlap threshold, which does NOT establish exact missing building
walls. The two parking pockets overlapping current C/D architecture are not
painted through the buildings. Four other older photo-fitted lots retain
their existing context rather than claiming whole schematic footprints.
Do not equate unlabelled areas of the PDF, intentionally open lawns, stair-side
edges or occupied upper levels with build defects. The PDF is a schematic, not
a measured elevation/architectural survey. Open-edge residuals need better
reference evidence before inventing new paths or railings.

## Browser verification

V14 baseline: real headless desktop packed game, Full, 89 fixtures walked in
both directions and eras (356 journeys, 425,776 mover increments), 88 arrival
checks; no failed fixture, max step 0.15 m, no JS/console errors. The new
candidate adds gate and lot fixtures. Counts from the final matching packed
game are recorded in the acceptance bundle after the final run.

## Strict gate status

This remains a partial rather than a zero-defect campus acceptance. The
road-bed repair uses classified triangles already present in the scene as the
local height of the same `ground` support, with no global height offset.
The paired Lite comparison is 41,133/41,179 designated face samples outside
3 cm before, 2,320/41,179 after (94.36% fewer). In particular, 1,859 later-built
Rimba east link footway panels, 233 Block C roadside faces and remaining
overlap/fitted-datum samples are still flagged. 14 open perimeter probes
remain for two Block L retaining sides and CITC mezzanine; none are verified
as lost intended stair routes. Full/Lite private prototypes passed 102 routes
and 48 arrivals in both eras before the focused patch was applied.

The final integrated npm suite passed 657/657 (baseline 631), with all
existing performance budgets unchanged. Vite production build and offline
single-file build succeeded; the published-mode HTML contains no QA
window.__campus hooks. Final production SHA-256:
fc75430bbb65bba0da9b28b3f0ca5ce541abc0aa3e5967f73901340caae70e42.
Final QA-mode HTML (same source geometry, software-browser environment):
0d17d187e400c41cef8975435bb10e32f24533f6013e6fb14210bc765c6611ad.

Official map final cell triage: 94 → 113 with at least 70% sampled overlap;
49 → 30 partial/conflicting; 96 no mapped feature and 8 symbol/context only.
The after terrain coverage is 99.7% under mapped samples; all 13 retained
parking-aware terrain tiles re-rendered. These are not percentages of
physical campus likeness. See the feature- and cell-level rows for every
remaining deviation rather than marking those cases as passed.

The actual eye-level Gate 4/5/6 arrival screens show the current numbered
wayfinding posts, not a verified full replica of each physical security gate.
Gate 5's separate hostel portal exists; the gate marker/campus-side path
alone is not evidence of the exact real gate structure. Do not mark gate
architecture as completed solely because the map labels and mover pass.

Independent public-source check: University [security operating table](https://www.tarc.edu.my/dsa/secutiry-services/)
identifies Gate 4 as CECE, Gate 5 as Hostel; Gate 6 is printed on the
[official map](https://www.tarc.edu.my/kl/KLCampusMap.pdf) but omitted from that
table. Neither establishes the gate structure, and omission does not imply
closure. [VTAR's open-day directions](https://www.vtar.edu.my/wp-content/uploads/2026/04/VTAROpenDay2026.pdf#page=1)
corroborate the Gate 4/7 approaches, not façade details.

Final integration headless packed-game replay: both Full and Lite, 102
fixtures each × 2 directions × 2 eras = 408 journeys per quality setting;
429,560 actual mover increments and 96 arrival checks per setting.
No failed fixture or destination, maximum observed vertical movement
increment 0.150 m, no JS/console errors in either run. This sampled every
registered fixture, not every square metre of unmarked space.

Actual eye-height proof: 47 named inspection poses, 11 captures along three
continuous routes, 15,141 extra movement increments, all successful and
console-error-free. G map runtime: 9 physical parking polygons, 23 road
paths and 34 footway paths; Gate 2, 4, 5, 6 ready; actual Gate 2 control
teleported to the verified ground approach. This is a verified repair
checkpoint, not a claim of zero unresolved map or grade items.
