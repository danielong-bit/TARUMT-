# Work Package D · verified split-level evidence, geometry gate

The existing playable entrance/i CHILL, Sunnydae and Level G routes are
retained. This is an evidence checkpoint, not a new playable LG or upper
floor. It separates verified uses and vertical relationships from an
unverified fitted floor plan.

| Level | Verified public-facing evidence | What it does not establish |
|---|---|---|
| Entrance / G | [i CHILL official page](https://library.tarc.edu.my/services-facilities/i-chill-study-space); Waiting Lounge, discussions and loan services in the [current handbook](https://drive.google.com/file/d/1y5uQ-2Z6yVkqQbU5SqVUq7sqhGUwmPSU/view) and [facilities gallery](https://library.tarc.edu.my/services-facilities/facilities). | No new admission rules or permission to open the modeled closed rooms. |
| LG | Official facilities: audio-visual room, R.E.A.D., PCs; [collections](https://library.tarc.edu.my/about-us/collections) identifies serials. | No floor slab outline or doorway offsets. |
| 1A | Current handbook printed pp. 11–12: CS/Finance/Law. Facilities: Zone A and Presentation Room. | Not a combined Engineering floor; no placement for individual stacks or doors. |
| 1 | Current handbook: Engineering. | Not a verified continuous route from any exterior entrance. |
| 2A | Accounting/Business, Zone B; official collections put Past Years Examination Papers at 2A. | Do not move exam papers to Level 2 based on brief shorthand. |
| 2 | Level 2 study carrels and bookable enclosed individual rooms. The official video separately labels Chinese Collection. | Carrels and enclosed Q-style rooms are different, not interchangeable. |

Sampled storyboard frames from the [university Library Tour](https://youtu.be/x1kxZqL4EMQ)
show at ~00:45 a lift beside the stairs; ~01:50 and ~02:05–03:05 lower
reading seats and G Waiting Lounge across the same green parapet; ~03:15
the Level 1A sign; ~04:35 a lift beside an open turn landing; ~05:05
Level 2A and ~05:55 examination papers; ~06:30 Level 2 and ~07:05 individual
rooms. The sampled stills establish real adjacent spaces and visible
sightlines, not a continuously surveyed route, complete stair sequence,
every bearing, or exact elevations.

Current model dependency: `src/library-entry-grade.mjs` registers one
Level G support over a solid plinth; `src/library-exterior.mjs` includes a
solid upper envelope and full slab. Simply making the decorative stairs
walkable would send the player into a collision volume or the envelope.
The next defensible structural step is a contained G↔LG section using a
photo sequence or plan that fixes the stair head, foot and turn in the
campus frame, not a whole-floor replacement. Retain existing G supports
in the meantime. The narrow G lift fix below does not change geometry or access.

## D1 scoped repair: existing Level G lift

In both detail modes, a straight approach from local u −3.802, v −6.90
allowed the .31-radius player volume to come within .198 of the visible
door jamb. The official tour frame at about 00:45 supports the silver lift
beside the stair, not a currently open route through it. The fix fits one
local collider to the model's closed door recess, preserves three reachable
landing points and lets the player retreat. The physics result is
independent of any uncertain split-level geometry.

The official [getting-started schematic](https://view.genially.com/5fa919678224a710119a2a2e)
also separates the footprints of LG/1A/2A and G/1/2, with the main entrance
on the G/1/2 side. It is not a survey and does not give a door-to-door path.
