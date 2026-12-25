# Marked Library link recheck and Melati depot foundation contact

Review base: `99b5cf040bbfaa68a9c5b874ec8b3f5a35eb7cfa`. This is a game-model contact correction, not a surveyed reconstruction.

## User-marked staircase: existing correction retained

The shape in Kai's red-line screenshot strongly matches the Block M–Library hillside link beside the Arena: a single stair flight, a long approximately eastward landing followed by the northward forecourt approach. The existing regression `test/overview-arena-registration.test.mjs` explicitly records the user's marked crossbar as the new foot of the flight and requires the long straight eastward run then northward approach without the former zigzag. This makes the existing implementation a better match than Yum–Rimba or DTAR, although the screenshot itself has no surveyed coordinate. Do not move it again in the absence of a new registration point.

The two authored paths in `src/overview/arena-access.mjs` already have stair foot `[-39.4,-46.4]`, followed uphill to `[-39.4,-52.15]`, an 8.95 game-unit eastward run to `[-30.45,-52.15]` and a straight northward continuation to the Library. The first-person and aerial mesh share `terraceStairs`. Existing walking tread rise is .13976579 game units for a .30 run; the aerial tread rise is .12913 (Lite) / .13644 (Full) due to sampling its own emitted terrain. No coordinates, slope, treads, rail, floor height or building footprint were changed.

New test `test/campus-local-contact.test.mjs` builds the actual Full/Lite walking terrain mesh with existing cuts/parking and the actual Library link writer. All 14 named support surfaces have exact visible mesh contacts on 33,614 interior samples per tier (67,228 total); zero missing contacts, zero terrain poke-through, maximum rendered support error 1.10e-7, minimum terrain clearance .053983 (Lite) / .055419 (Full). This is distinct from the existing bidirectional mover test.

## Proven eight floating depot shells

The actual walking scene's eight small existing closed depot scenery boxes along the Gate 3–Taman Melati approach had raw bottoms at zero and were translated only by the center's game grade. Their west/downhill edges were above rendered terrain. The initial independent screen used 164 exact oriented perimeter sample positions per shell: all eight showed air gaps, with individual maximums roughly .110–.285. There is no authored foundation for these eight boxes. This is evidence of a current model seam, not evidence of real depot dimensions or real ground height.

The correction is limited to `src/melati-streetscape.mjs`: embed the same eight closed wall shells .45 game units downward in the high-relief build; the original wall top, location, dimensions in X/Z, orientation, color/material and all original colliders are unchanged. Door, roof, surrounding road/grass, grade, closed footprint and flat fallback are unchanged. No additional drawable/material/texture, no ground adjustment or new object.

Exact emitted walking terrain contact regression:

| Quality | Depots | Oriented bottom-edge contacts | Previous maximum air | Corrected minimum embed |
|---|---:|---:|---:|---:|
| Lite | 8 | 1,952 | .28408962 | .16591038 |
| Full | 8 | 1,952 | .28528467 | .16471533 |

All 3,904 contacts meet the existing terrain by at least .1647 game units. Comparing the retained flat fallback blueprint also proves each original top, plan dimensions, yaw and facade material stay identical; all Melati local collision records exactly match.

Proposed matched actual game capture (not real photographs): x=-278,z=-53, yaw=-1.36540094, pitch=-.22, 2026, 640×400. This is an independently accepted 1.76 body-height ground pose by the Melati mover on y=-8.32777. It faces the largest previous exposed west corner of the first depot (-273.856,-54.000; building center -270.418,-53.664). Backup pose x=-280,z=-54,yaw=-π/2,pitch=-.18. Body placement is validated in the local source fixture; unrelated full packed browser obstacles and actual screen framing must be checked by the integration agent.

No claim of real-world access, measured elevation, or surveyed footing dimensions. The supplied screenshot's exact ground/control-point position remains unmeasured; existing documented user-marked alignment is preserved.

Focused neighboring regression run: **21/21 passed**, including original two-way Melati route, 10,926 actual standing-column checks per tier (max concrete/foot deviation .00853), the marked Library bidirectional and registration tests, source Yum–Rimba route (12,168 bidirectional movement samples), all aerial closed-wing/structural base tests, all 11 existing walking foundation contacts, and the terrain scene preserving mesh and cuts. Including new contact tests, 23/23 checks pass. Full integrated suite, actual public/owner browser flows and packed matched pictures remain separate integration gates.
