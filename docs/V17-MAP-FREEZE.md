# Official diagram and frozen V17 geometry
The July 2026 KL schematic is stored as vector-derived feature IDs, world bounds
and a raster mask under `docs/map-evidence`. It is evidence of footprint and
connectivity; it is not a building survey, surface-height scan, or GPS track.

| Feature | Evidence and treatment |
|---|---|
| West of M | Official dotted link #26 meets the existing D-east walk and student-parking approach. The 30.13 m segment is a ground footway, not vehicular access or a new covered building. Leave the alternative line through DK A unresolved. |
| P/Q north turnaround | Official white fill #25 (curve commands 87–88). Emit only its rounded end and short junction to existing pavement. Center (−110.657, −121.871), radius 2.075 m in this game's map frame, not a survey. Do not widen to catch 3 outlying raster centers. G-map uses the same polygon, not a generic cap. |
| C, D | PDF paths 474, 476, 478 and 464, 466, 468 respectively. G-map draws the widths of both actual galleries and center bridge. The previous rectangle was a navigation-zone bound spanning the open courts; the building itself was not doubled or moved. |
| Parking | 12 registered fills retained, with entry throats from the physical curb/road layout. A throat is a connection, not a 13th parking parcel. Stall arrangement and occupancy are design approximations. |

**Reading the 247-cell comparison.** Green is at least 70% matching eligible
samples, not a declaration of 1:1 faithfulness. Orange is a mismatch to review,
not proof of a missing whole building. Keep every cell and its initial
denominator unchanged. F11/F12/G12/G13 include Taman Bunga Raya outside Gate 2;
L11 is on the public arterial and S03 mixes campus parking with a connection
toward Sri Rampai. B03 has exactly one eligible sample at the edge of parcel
354; one pixel can flip that cell's status. None is excluded to raise the score.
See the fresh scan's per-cell and per-feature ledgers for remaining evidence.
