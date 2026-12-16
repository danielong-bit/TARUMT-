# Heritage Kitchen · public courtyard and dining room

Walk the dry edge of the pool from the Sports Complex, enter through the open paired gates and turn left at the doorway below the little tiled hood. Both shaded seating areas and the dining aisle return to the same gate. The western Club House wing and the serving counter are closed. No service spaces, upper floor, rear route or pool entry have been added.

## What the references establish

The July 2026 KL campus plan supplied for this project places the **Heritage Kitchen** label at the pool-side end of the Club House. The [university’s food and beverage directory](https://www.tarc.edu.my/dsa/food-and-beverage/) identifies the venue. Four DSA photographs inform the build:

- [Frontage](https://www.tarc.edu.my/files/dsa/heritagekitchen/6810D8B2-4804-4FCA-88BA-80E1194F9DE7.jpeg): yellow gable, black sign, metal fence, tree and hanging lanterns, with a green roof to the right in the image.
- [Covered seating](https://www.tarc.edu.my/files/dsa/heritagekitchen/50BA170A-9AC3-41DC-B78E-E7EDA8934974.jpeg): tiled roof, orange posts, timber benches, paved ground.
- [Dining room](https://www.tarc.edu.my/files/dsa/heritagekitchen/292E806C-E56B-40FD-8F8D-2BE98AD228AC.jpeg): cream walls, dark window grilles, wooden chairs, overhead grid and lamps.
- [Front counter](https://www.tarc.edu.my/files/dsa/heritagekitchen/43A53557-8607-4CF8-9866-BD46C4BA9359.jpeg): wood-panelled counter with a deep overhang. The closed shutter is a game boundary, not a claim about the venue’s opening status.

The plan is **not** an interior survey. The game fits a compact version into the eastern 18 × 13 units of a previously solid 32 × 13 unit block, not into the pool’s existing dry route. The entrance faces the game deck for playability. Actual compass orientation of the frontage, distances, seating count, interior arrangement, doorway positions and roof dimensions are unverified. Do not use this model for real-world wayfinding. The vines in the alternate timeline are fictional.

All meshes, lettering and textures are generated locally. No source images are embedded. The two zones share the old clubhouse grade; no new world random draws, room transitions or runtime network requests are needed.

## Reproduce the route checks

From the game source:

```sh
node --test test/heritage-kitchen.test.mjs
node scripts/campus-pack-smoke.mjs test/heritage-walks.json test/pool-walks.json test/sports-ground.json
node scripts/road-sight-audit.mjs . --routes=test/heritage-walks.json --routes=test/sports-ground.json --routes=test/pool-walks.json --strict
```

The unit suite grades the scene, uses the physical mover, covers standing and crouched traversal in both quality tiers, asserts blocked positions including water and the sealed wing, and checks the exterior waypoint plus a 0.8-unit step and return. Append `--lite` to the last two commands to repeat the composite checks at lower detail. These tests verify the game fit, not its geographic precision.
