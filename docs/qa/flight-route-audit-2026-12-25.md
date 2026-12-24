# Gate 1 / Arena opening: independent scene-data audit

Source baseline `adf4c65` (the head observed during this audit). This documents candidate camera waypoints, not a claim of verified GPU imagery or real-world survey accuracy. Coordinates are game metres in existing X/Y/Z convention. Y is foot height; camera eye is +1.68m. No world geometry or protected modules were modified.

## Existing anchors and actual Arena mark

- `src/gate-alignment.mjs`: default gate approach world XZ `(-11.1718893144, 76.5547628734)`, facing `gateEntranceYaw = .479` rad. Existing manual touchdown `(-15.3963835128, 67.6143127300)` is already a checked ground pad; leave original manual behavior intact.
- `src/arena.mjs` and `src/arena-mark.mjs`: freestanding sign centered `(8.23,43.39)` facing yaw `.246`. The build is actual extruded orange "arena" lettering with TAR UMT glyphs above, not a generated sign image. Before scene-wide grade offset, latest actual Lite emitted group Y is `-.787354616`, sign geometry AABB X `[3.951338,12.479439]`, Y `[-.217355,2.442645]`, Z `[42.129397,44.635208]`. Add current `campusProfile(0,0)` for world Y (the Arena is graded as a rigid group). The correctly composed camera should look at center `(8.2154,1.91,43.3823)` on current high-relief data, or derive center Y from grade at runtime.
- `src/guide-travel.mjs`: existing named `arena-sign` foreground position `(10.93,54.45)`, ground support; a natural low-angle shot of the large letters is distinct from the old rooftop start. Perspective at that XZ aimed at actual sign bounds, aspect 1.6, FOV 60, has approximate horizontal normalized screen limits `[-.43,.46]` for candidate height 0–3m. This is mathematical frame containment only, not a visible-mesh occlusion or beauty verdict.

## Conservative sampled opening candidate

The historical V17 production collider inventory `docs/qa/v17-rebuild/full-grade-inputs.json` (2,791 colliders; 422 supports) and a separately emitted latest source core scene (2,102 colliders from `buildWorld`, `buildArena`, `applyCampusPacks`, highRelief Lite, without DOM textures, ecology or late add-ons) both cleared the following straight segments using the actual `createVerticalMover` with **all** their registered colliders at <= .08m samples (inclusive endpoints). This is not a full current runtime replay; objects from later main construction still need a full check.

| Segment end X,Y,Z | Samples (intervals) | Blocked |
|---|---:|---:|
| Start `-11.171889,0,76.554763` → `-11.171889,10,76.554763` | 125 | 0 |
| `10.93,10,54.45` | 391 | 0 |
| `10.93,3,54.45` | 88 | 0 |
| `10.93,14,54.45` | 138 | 0 |
| `23,32,35` | 365 | 0 |
| `25,36,0` | 442 | 0 |

The conservative union of historical and latest partial colliders also clears the horizontal Gate spawn→Arena foreground line at all Y values `0,1,2,3,4,5,6,8,10` using 401 probes each. Thus prefer a **monotonic, smooth** rise from ground to eye-level logo composition and onward, rather than the unnecessarily rising-then-descending test path. The closer foreground `(10.93,52.5)` is clear at Y `0,1,2,3,6` but use the established named stop when possible.

## Longer flight candidates

The same combined inventory, with a conservative additional 1m radial buffer, allows each segment in this candidate route (sampled at <= .2m):

| Camera X,Y,Z | Subject X,Z (existing modeled landmark) |
|---|---|
| `25,36,0` | Arena `0,0` |
| `32.28,36,-6.44` | DTAR `50.66,-24.82` |
| `-31.76,36,-57.64` | Main Library `-53.38,-72.08` |
| `-38.84,36,-38.17` | Yum Yum `-53.38,-3.06` |
| `-24.11,36,27.88` | Gate 1 `-19.04,53.38` |

A continuous path may use smooth acceleration/easing over these straight, checked legs and blend unwrapped heading (never interpolate naively across ±π). A curve or different waypoint locations need resampling because they can leave the tested corridor. Do not assume that an existing ground stop or a landmark centre can be overflown collision-free: parts of the map register infinitely tall ground-only colliders. For example, direct paths over Yum Yum, Library and the Pool were not clear with all colliders. Rimba and Red Bricks should be treated as candidate future additions until a corridor is established, not asserted as covered.

`main.mjs` currently filters out unbounded colliders from `airMover`, so passing its check alone doesn't demonstrate safety around new structures. Preserve legacy `tourPose()`/manual flight contract and old tests; add a new one-take route mode or explicit new API, include independent opening shot projection and real current route settlement/clearance checks; use actual full runtime first-person/flight capture for occlusion and perceived quality. The old `tourPose` tests explicitly assert rooftop start, monotonically increasing Z and 27s arrival; don't silently relax them to accommodate a different route.

## Implemented and tested candidate

`src/campus-tour.mjs` is the new opt-in 95-second route, preserving historical `arena-tour.mjs` and manual flight. It starts at Gate 1's existing ground support, holds the actual Arena logo at 8.8–11 s, lifts to Arena/Skyfield, then frames DTAR, Main Library, Yum Yum and the return to the main entrance. The route avoids a direct return from `(-24.11,36,27.88)` to the landing column because that crossing hit 88 conservative collision samples. The corrected western dogleg `(-28,36,46)` → existing touchdown column at Y=31.5 → actual mover-established ground has zero conservative hits. Seventh-degree interpolation has zero velocity, acceleration and jerk at joins; actual sampled nominal maxima are 11.65 m/s, 6.06 m/s vertical and .781 rad/s angular speed. There is no discontinuous position change. Normal camera roll is ≤.008 rad and reduced motion suppresses it. The API accepts a caller-owned scratch object.

`node --test test/campus-tour.test.mjs test/arena-tour.test.mjs test/arena-tour-composition.test.mjs` passed 8/8. Tests preserve legacy tests unchanged, check the new path continuity and actual emitted logo frame containment, and independently sweep every segment at ≤.06m using both current headless core and historical V17 full collider inventories. Each sample is tested with the normal capsule and four extra 1m offset probes. Full current browser runtime and screenshot proof (particularly external scene mesh occlusion) are still required before calling the new tour visually accepted. No claim is made that Rimba, East Campus, pool, or interiors appear in this candidate.
