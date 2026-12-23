# Two navigation repairs: court–bus approach and Gate 5 residence

These are repairs to the game's existing routes, **not newly surveyed campus positions**. No campus datum, roads, named destinations, checkpoint fixtures, global slope limit or player radius changed. All coordinates and distances below are game units.

## Basketball courts ↔ internal bus bays

In the pre-fix running desktop WebGL build, walking the `court-to-bus` fixture toward (−73.76, 66.72) stopped near x −72.76. The reverse-side `bus-to-half` approach toward (−73.76, 83.30) stopped near x −74.55. The smooth transition from the bus pad into two existing court grades exceeded the mover's 0.8 rise/run limit: this was ground, not an invisible solid.

Only the two east-side crossing strips are refitted. The pad beneath the shelter, seats, posts and kerbs stays at −2.56; the two approaches meet their existing court-side height and taper back into the untouched bank between paths. The stepped/regressed profiles now remain under 0.75 rise/run over the tested lanes (including ±0.31 lateral offsets). This establishes in-game traversability, not the physical slope, accessibility rating or exact stair layout at TAR UMT.

## Gate 5 hostel approach

The last section of the existing `gate-qr-residence` fixture crosses the desk of the modeled west-wing parcel kiosk. The live mover stopped near (247.34, −120.06). A 3 × 2 kiosk at (249.2, −119.8) was added directly on the existing line between (223.10446, −121.11232) and (259.112, −119.566). It originally intersected the solid itself, even before accounting for the 0.31 player radius.

No inspected source fixes the real parcel kiosk's coordinates. Preserve the longstanding transit fixture rather than claiming an undocumented real-world detour. Move the whole inferred game fixture just 2.25 units north to (249.2, −122.05), including the plinth, frame, roof, sign and existing collision. The serving face is toward the path; the shelter, courtyard and all housing blocks keep their coordinates.

**Game clearances:** the unchanged player radius has 0.683 extra clearance along the final transit segment. The kiosk roof's north edge remains 0.261 units south of the nearest shelter slab edge. Kiosk roof to nearest modeled residence main-roof footprint: 4.62 units. The nearest polylines in `campus-road-plan.mjs` clear the new kiosk roof by over 22 units for the registered hostel-to-court walk and 37 units for the hostel-south road, after subtracting route widths and shoulders. The separate transit fixture through the courtyard is the path the kiosk had blocked. An authoritative ground photograph/floorplan locating the desk would allow a physical placement check; no photo-likeness claim for the kiosk is warranted.

## Reproduce

- `node --test test/bus-court-grade.test.mjs test/hostel-kiosk-route.test.mjs test/campus-height.test.mjs test/south-clearance.test.mjs test/gate-transits.test.mjs`
- The court tests sample the actual grade and run the production vertical mover in both directions. The hostel tests instantiate the real full and lite kiosk geometry and solids, check the aligned solid is still closed, and walk the last approach there and back at centre and ±0.4.
- Matched photographic poses in game (present, daylight, ground support, 1280 × 720): court-to-bus (x −69.4, z 66.6, yaw 1.76, pitch −0.20); hostel kiosk (x 246, z −116.6, yaw −0.535, pitch −0.095). A rendering shows the visible placement; it does not itself prove route continuity. Keep browser route results separate.
