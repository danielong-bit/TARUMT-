# East Campus · tutorial example

**A playable illustration, not a room survey or real directions.** No room
number, actual route, floor, access permission or present-day use is asserted.

## Why here, and how certain?

- The supplied July 2026 campus diagram identifies SC. TAR UMT’s
  [Student Affairs page](https://www.tarc.edu.my/dsa/food-and-beverage/)
  places Casuarina Café in SC. Compare the University's
  [convenience bay](https://www.tarc.edu.my/files/dsa/54D4726E-60B3-41F9-B94F-174F34CB103A.JPG)
  and [canteen](https://www.tarc.edu.my/files/dsa/3EE9594E-03BC-40FB-84C3-37AADB7E0233.jpg)
  photographs. Those references support the ground-floor setting.
- In the [institutional chronology, 24 February 2016](https://www.tarc.edu.my/content.jsp?cat_id=FDAA0D41-8967-4EAD-BE89-9BE26F147C47&fmenuid=A7DBD1FD-B180-4949-B625-C2241680A116)
  TAR UC records a mixed-use East Campus building with food service, a store
  and tutorial rooms. **Matching that historical description to SC is an
  inference.** The [2024 aerial, printed page 55](https://www.tarc.edu.my/pubinfo/pubimg/TARC%20EF%20Business%20Review%20Report%202024.pdf#page=51)
  shows building masses, not a section, a floor plan or the precise stair.
- The university's [room-rental gallery](https://spacerent.tarc.edu.my/event-halls),
  *Academic & training facilities*, contains two views of a classroom with
  yellow/orange molded chairs mixed with blue, cream and red, grey desks,
  frosted window strips, pink lower walls, fans, louvred lights, suspended
  projector, screen and whiteboard. **The photographs are not identified as
  SC.** They inform the furniture and finishes, not the location.
- The position in the existing upper shell, west return stair, 24 steps,
  4.21 game-unit level, room proportions, entrance and 32 seats are design
  choices. The chairs, tubular legs and fittings are original geometry. No
  third-party pixels, documents or network calls are used at runtime.

## In the game

Select **East → Casuarina Café**. The first visit still reaches the original
ground entrance. Follow the walk to the west end, go up the two flights,
turn onto the gallery and enter the first open door. The second visit,
**SC · Tutorial example**, places you facing the screen from the rear aisle.
This is an alternative in the same map row, not a second marker.

The old Casuarina footprint, labels and ground routes are retained. Only on a
high-relief build with `api.scTutorial` set, the café blockers have an upper
cap, the upper shell gives up two bays, and the floor and stair contacts are
inserted. The gallery and room captions follow contact IDs, not X/Z, so the
café below keeps its own label. The visit is added only when the named
support is installed. The ordinary travel controller validates pad, stride,
reverse and previous spot.

## Check

```sh
node --test --test-concurrency=1 test/sc-tutorial.test.mjs test/east-terraces.test.mjs test/east-casuarina.test.mjs test/campus-infill.test.mjs test/guide-travel.test.mjs test/east-planting.test.mjs
```

The tests grade the transformed triangles against the same ground profile as
the mover. They check both tiers, standing and crouching, uphill and downhill,
side offsets, the landing at the reversal, door, central and side aisles,
underpass, both café paths, desk and guard collisions, the old road/footway,
all eight map collar points, the 0.8-unit out-and-back stride and a return to
step 15. The floor strip is 0.010 above the deck; the existing ground-floor
pavement and café tile remain separate from bare terrain. These are offline
geometry checks, not proof of a surveyed staircase, browser frame rate or
complete current building coverage.
