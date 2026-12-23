# Block C / Yum Yum road — supplied Street View comparison
User supplied a Google 2019 street-level photograph plus the corresponding
game view on 22 Dec 2026. This matches the existing northbound student-parking
road between Block C (west) and the open Yum Yum west frontage (east).
The reproduced game view at x=-70.91 z=16.5 facing north confirmed the mismatch.

## Evidence and implementation boundaries
Visible in the photograph: parked cars in a left-side pocket, a low red ribbed
roof by the parking area, a much higher red roof across the far approach, open
cream-pole shelter on the right, a roadside drain and palms, and sloping banks.
Use these relationships rather than treating the screenshot as a surveyed plan.
The current map's road centerline and block and room anchors remain unchanged;
the photo is not sufficient to measure the actual east face setback of Block C,
the exact staircase height, or the floor under the high roof. Do not invent an
elevated walking bridge or alter the existing stairs based on roof appearance.

- Four parked cars in an inferred empty south apron, off the traffic lane and
  the existing Block C crossing; curb opening links the parking patch to road.
- The previous roof interpretation was superseded by the reverse 2026 photo; see correction below.
- Strengthened existing west Yum Yum canopy fascia; unchanged stair geometry,
  collision and grade. A shallow drain and a palm on the grass verge.
- All new ground geometry is tied to current grade. No replacement terrain,
  global visual changes, or movement system edits.

Validation: 605 automated tests passed, including the prior two-way Yum
Yum–Rimba route (12,168 samples) with the new colliders. A desktop WebGL QA
run captured matched viewpoints, then traversed the actual player mover from
the road to Rimba and back in 1,912 incremental movements with no blocked
sample and no unexpected browser errors. Both builds passed.
This is a focused photo fit, not a surveyed reconstruction; the left Block C
façade setback and real right-hand stair dimensions still require stronger
location/elevation evidence.

## Correction from reverse Street View (2026), received at 17:56 MYT
The high roof is NOT a second roof farther along the road. Both camera views
establish that it is the taller central portion of the same crossing: directly
over the crossing between the low Block C and Yum Yum shelters. Remove both
speculative separate roofs previously placed in the roadside module, including
the low parking-side roof. Refit the existing cCross shelter in its own module,
using extended existing columns at their established footprints. No second high
roof, no extra standalone roof at the parking pocket, no deck, and no terrain
change. The width/clearance estimates are not measurements. The precise real
parking footprint, staircase elevation and Block C façade setback are still
not surveyed; parking remains an inferred apron, not claimed as an exact match.

Correction QA: 605/605 tests, build and pack passed; two opposed desktop views
show the same tall portion directly above the crossing. The full QA mover
completed 1,912 road-to-Rimba/return samples without position error. The
configured high roof center equals cCross, and exactly one shared high canopy
mesh is present. No underlying road or walk-support geometry was changed.
