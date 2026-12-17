# Gate 1 public bus stop · KL162

Scope: continue the existing Gate 1 roadside scene. This is a single
roadside boarding spot, not a station complex, bus simulation, or a new
campus area. No work on the opposite stop, no new crossing or bus bay.

## Evidence and fit

- [Kumpool/Kummute's Wangsa Maju service notice](https://www.kummute.com.my/2024/10/11/wangsa-maju-zone-route-stop-updates-enhanced-coverage-for-a-better-ride-experience/)
  identifies the public stop as KL162 TAR UMT MAIN GATE.
- [OSM KL162](https://www.openstreetmap.org/node/9465569674/history/5)
  lists the Arena/campus-side platform at 3.2152228,101.7292347 with
  shelter, bench and bin. It sits next to the mapped [public footway](https://www.openstreetmap.org/way/1259034547).
  The road centerline runs several metres to its south in OSM.
  A nearby May 2024 panorama shows earlier construction and does not
  verify the shape, color or size of the later shelter.
- [OSM KL163](https://www.openstreetmap.org/node/9465560810/history/5)
  is an offset stop for the opposite direction, tagged without shelter.
  It remains untouched. Neither stop is an Arena campus shuttle location.
- The game's existing geographic registration is compressed. Putting the
  exact inverse-mapped pin in game would put it near/inside the recut road.
  Instead fit the waiting area against the campus-side sidewalk, near
  gate-local u=44, v=13.75. Same side and relationship, not surveyed XYZ.
  Shape and colors of the modest one-bay cover are illustrative. This
  is not navigation, live service guidance, or a claim of accessibility.

## Implementation and checks

Continue the original +.155 grade-following path finish from u=38 to 46
with an inset apron for the shelter. Place supports, seat, bin and label
behind the 2.12-wide continuous travel strip. No new vehicle lane,
lights, an obstacle in the travel strip, or new world coordinates.
A shared physical curbside structure prevents hidden obstacles in the
other era; fresh sign lettering appears only in Present. Full/Lite
pavement rays, walking in both directions and a physical bench-blocker
check run from the actual gate assembly. The in-game approach does not
establish a legal real-world crossing.

## Revision 3 — user-marked Arena frontage supersedes the original fit

- User's photos 41963 and 41964 show Gate 1 canopy and Arena drop-off
  together. The red ring in 41964 is appreciably farther along the
  Arena-side public curb, by a short pale cover, fence, roadside trees
  and yellow bus-bay markings. The previous u=44 fit above is superseded.
- The existing model already had a yellow BAS bay on the Arena side of
  the public bend (road stations 12.6–26). Align the stop to that bay,
  at station 19.3. This is model-space registration by visible landmarks,
  not a geodetic survey or real transit guidance. No carriageway,
  BAS paint, Gate 1 or Arena transform is relocated.
- The photo also separates the public road from a rear service drive, but
  the model's Gate 6 drop-off cut through the waiting strip. Refit only
  the nearest four inner points to leave space for the footway and fence.
  Preserve the rest of the service route and existing grade system.
- Replace the duplicate near-gate waiting apron/fixtures with a single
  grade-following path, tapered at the original pedestrian approach.
  Follow the sidewalk to a short pale shelter and low fence. Exact
  dimensions, sign design and furniture are approximate.

