# Living campus shuttle

**Build scope:** One animated present-day coach at the five numbered south bays near CITC. This is ambient transport, not a player-drivable bus, an exact fleet replica, or a live timetable. Existing parked vehicles are kept. No vehicle runs through the abandoned era.

## Evidence
- [TAR UMT International student guide, printed p. 23, bottom right](https://www.tarc.edu.my/files/international/93395742-B78A-46EC-AEF1-30B019E64926.pdf#page=23). Photo inspected: white single-deck coaches, dark wraparound glazing and purple side graphics. Our own simplified 3D body/letters interpret those features; no photo, logo texture or registration number was copied. This is not a claim about the present livery of every bus.
- [Department of Student Affairs routes](https://www.tarc.edu.my/dsa/a/transportation/bus-routes/) and [2026 service schedule p. 3](https://www.tarc.edu.my/files/dsa/CECF7A7A-B0A4-4E38-9506-ECBFB644B1F0.pdf#page=3) establish an actual campus service using numbered stops. They do not establish this game's specific on-campus circuit.
- The **game route** uses the existing asphalt for `bus-loop` and `tun-tan-citc`. It stops with its front nearside door beside modeled Bay 2, moves around the permanently parked coach to the west, makes a continuous turn and returns on the CITC/TTSS drive. The closed circuit, bay choice, single bus, 5.5 s dwell and 4.8 m/s maximum are simulation decisions, not TAR UMT operating data. NPCs can wait near the bus but are not depicted as boarding via a verified passenger simulation.

## Checks
`node --test test/life-campus-bus.test.mjs` exercises the entire circuit on the road index, clearance from parked vehicles, arrivals with no moving/open door overlap, smooth loop closure, adjacent platform clearance, pedestrian yielding, four tyre contacts against sloped grade, wheel rotation, era switches and disposal. Wheel contact uses the same campus grade and road skin (.066) as the road render; asphalt tessellation may differ locally.

Separate integration check against the prior actual Lite QA scene: 2,627 world collision objects; 1,084 route stations spaced by 0.16 m, each with 55 footprint probes over the 2.34 × 7.72 m body. Zero static collision hits and zero off-asphalt probes. This verifies the modeled travel envelope, not the real campus schedule or exact bus dimensions. The moving bus yields to a player standing ahead, but is not a new moving rigid body or boarding platform in player physics.
