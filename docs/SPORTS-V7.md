# V7 | Arena Sky Field and Block UA

This is a **compressed, offline architectural walking model**, not an access map.
On campus, the Sky Field is for approved users; a university sports event on the
roof does not imply unrestricted public access. The west stair, porch circulation,
signs, heights and interior layouts are game reconstructions. Neither the
supernatural timeline nor the game's unrestricted walking hours are real.

## Walk it

- **Sky Field:** from the middle of Bayu Walk, look west for the overhead
  SKY FIELD sign. Follow the small GAME ROUTE sign to the brick stair. Walk up
  the alternating flights, following the floor numbers to 6, then leave through
  the opening. The route works in reverse. There is no door interaction,
  elevator simulation or need to teleport. All side exits on L1–L5 stay shut.
  The named map arrival is also on the track, facing the football pitch.
- **Sports Complex (Block UA):** walk beneath the red gable through the green
  gate. Turn left to the sports counter or look over the barrier at the
  badminton hall. Follow the sign to the right for the dry pool-deck circuit
  and the Club House. Staff rooms, booked courts, water and UA's roof are
  not playable. This building is separate from the Arena.

## Evidence and interpretation

- [University launch](https://tarc.edu.my/news/highlights/highlights-news/tar-umt-arena-soft-launch-new-milestone/):
  six-storey building, football field and eight-lane 400 m track.
  [University event coverage](https://www.tarc.edu.my/news/highlights/highlights-news/tenth-tarcian-run-targets-ten-thousand-runners/)
  and [the subsequent 2026 report](https://www.tarumt.edu.my/news/highlights/highlights-news/fan-ten-stic-turnout-for-spe-tarcian-run-2026/)
  identify the rooftop Sky Field. [Run information](https://www.tarc.edu.my/files/tarc/subpdf/96351E3A-3729-40F4-AF6E-75CD200E89E2.pdf)
  also describes ascending six levels.
- [University Sky Field rules](https://www.tarc.edu.my/files/dsa/7BE77EC5-DA21-4AD7-92AE-3717934D5004.pdf)
  refer to exit staircases and the field and track's shared use. The facility
  is reserved for students, staff and alumni; guests require a request and
  approval and may have to pay. [PAM project entry](https://www.pamawards.org.my/projects/tar-umt-arena)
  and [the architect's account](https://www.edgeprop.my/content/1916748/tar-umt-arena-scores-new-ceiling-innovation)
  establish the raised pitch/podium, ceremonial stair and escalators, **not**
  the exact route or dimensions modeled here.
- The aerial and ground photography in [GreenRE issue 13, pp. 20–22](https://www.greenre.org/wp-content/uploads/2025/08/Issue-13-July-2025-13_compressed.pdf#page=20),
  [university sports image](https://www.tarc.edu.my/files/dsa/62F40905-763B-4058-BCE4-7EB80A230EB4.png)
  and [additional aerial](https://edufair.fsi.com.my/img/sponsor/2/cover_1778661288.jpeg)
  informed the red oval, straight sprint extension, green pitch, one-sided
  stand, rim and tall net. These are not survey measurements.
- The supplied July 2026 KL campus map distinguishes UA, pool and Club House
  and shows a west-side forecourt and stepped southeast wing. The
  [official virtual tour](https://www.tarc.edu.my/kl/virtual-tour/sport-complex/)
  embeds a Google Maps panorama west of the building pin, supporting the
  approach direction. This does not establish the current doorway position.
- [Student Affairs facilities](https://tarc.edu.my/dsa/a/sports-facilities/sports-facilities/)
  identify nine ground-level badminton courts, squash and gym facilities, and
  three rooftop tennis courts at UA. The [2026 General Guide, p. 12](https://www.tarc.edu.my/admissions/img/e-brochure/General%20Guide%202026.pdf#page=12)
  shows aqua surrounds and blue playing areas. Their spacing, nets and linework
  are schematic. UA’s roof is scenery only; the additional pickleball layout
  listed there is not drawn over the tennis surfaces. [Earlier university exterior photo](https://www.tarc.edu.my/files/dsa/FD5E1F76-6A3D-4693-8F04-6AB855B4A632.png)
  shows the pale frame, brown horizontal screens, red gabled porch and green
  gate. [University brochure, p. 46](https://www.tarc.edu.my/files/admissions/D64FBD4E-ADAA-4875-B4EF-680E5D226339.pdf#page=46)
  informed the timber-coloured court floor and painted markings.
  [University booking information](https://www.tarc.edu.my/files/dsa/91108B4F-3717-4EA8-A7F9-63F8620309F6.pdf)
  distinguishes the sports counter from the Club House. The modeled grouping
  of the courts, counter, signs and bench is illustrative; hiring, rates,
  squash, gym and memberships are not simulated.

All added meshes, textures, signage, foliage, field lines and nets are generated
locally. No source photographs, live maps, Google tiles or network calls are used
to render this module.

## Geometry, collision and integration

| Quantity | Model value (game units, **not metres**) |
|---|---:|
| Original Arena oval footprint | 61 × 86 |
| Slab / walk support, relative to Arena pad | 20.50 / 20.53 |
| Pitch, width × length | 24 × 37.5 |
| Eight lanes, width each | 0.54 |
| Lane 1 centre line, analytical / 64-chord approximation | 147.829 / 147.759 |
| Return flights / individually modeled treads | 12 / 114 |
| Largest step rise | 0.188375 |
| Roof-net perimeter segments | 64 |
| Supports, stair and roof together | 103 |
| Former west core reused for the stair | 4 × 5, centred at (−23, 12) |
| Block UA's original envelope | 35 × 24, centred at (75.48, −115.6) |

- `src/sports-plan.mjs` exports the local levels, loop geometry, stair waypoints,
  `SKY_ARRIVAL` and `UA_ARRIVAL`. Resolve the support by **id**, not a fixed
  world height. The Arena stays rigid on grade anchor [0, 0]; UA sits on its
  sports pad. The first two return flights use the explicitly tagged stair
  slope exception; terrain slopes retain their independent lower limit.
- `src/arena-vertical.mjs` clips only the shaft aperture from flat slab skins,
  interpolating UVs. The new stairs have separate landings, solid walls,
  non-slip treads, handrails and a continuous movement surface. Arena-specific
  vertical ranges stop old ground obstacles from projecting through the field.
  Outside colliders are not globally shortened. The 64 guard volumes share
  endpoints with the V6 net. Stands, masts and goals have their own bounds.
- `src/arena-apron.mjs` fits the exterior tile and the column feet to the
  existing campus grade. A shared line at z = 32 keeps the inner Bayu paving
  flat. The adjoining lower east soffit is set back locally for headroom;
  neither the upper deck nor the DTAR approach changes elevation. This is a
  model fit, not a claim about the physical building's foundation.
- `src/sky-paint.mjs` composites track, turf and linework on the original plate
  instead of floating layers. `src/sky-field.mjs` supplies the physical details.
  `src/ua-sports.mjs` replaces one generic UA block; the world retains its
  previous random sequence. The pool continues to use the original wet and dry
  footprints with a [partial silver canopy](CLUB-POOL.md).

## Reproduce checks from the game root

```sh
node --test test/arena-apron.test.mjs test/sports-v7.test.mjs test/ua-sports-v7.test.mjs test/bayu-v6.test.mjs test/club-pool.test.mjs test/pool-canopy.test.mjs test/sports-state.test.mjs
node scripts/sports-proof.mjs
node scripts/sports-proof.mjs --lite
node scripts/campus-pack-smoke.mjs test/sports-ground.json test/pool-walks.json
node scripts/campus-pack-smoke.mjs test/sports-ground.json test/pool-walks.json --lite
```

The proof script uses the local-datum procedural scene and real vertical mover
to check the climb, descent, both directions on every lane and an opaque
triangle sweep along the approach and stairs. It is not a hardware benchmark
or a substitute for the graded, packed game. `test/sports-angles.json` stores
named camera positions as [name, x, z, yaw, pitch, era, support id, FOV];
era 1 is the fictional aftermath, not a real-world evening photograph.
