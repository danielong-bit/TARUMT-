# Library · the lower through walk

The campus diagram is compressed. These coordinates are a game fit, not
directions through the real university. No additional rooms, gates or storeys
are opened.

**Walk it.** From the Block D side, skirt the south wall of the library.
Continue around the east end of the stepped brick planters. At the lower
junction turn west for the two flights into the library. Alternatively stay
on the flat branch past the bottom of the steps, follow the short bend
between the north planter and the end of DK Z, then follow the lecture
link north for the Q/R route. Both walks can be retraced. G → Library
places you on the lower forecourt, slightly west of the junction.

**Why this changed.** A line left over from the earlier flat library crossed
both raised planters. The G map and tile mesh shared the bad line, while
two Gate 1 walking fixtures still tried to enter the planters. Moving only
the player marker would not fix the tile path. The route now uses the
existing south approach and a narrower, curved north continuation. The
west edge still uses the Block D walkway. The original Level G stairs, walls
and collision volumes remain in place.

**What is verified.** The official [Library facilities gallery](https://library.tarc.edu.my/services-facilities/facilities)
and [display/exhibition page](https://library.tarc.edu.my/services-facilities/displayexhibition-space)
support the Level G lounge and exhibition area. They also identify uses of
other floors, but not a continuous, current staircase route. The model does
not make the Library upper floors or LG playable. No photographs were used
as geometry or textures.

**Recheck.** Run the following from the game source directory:

```sh
node --test test/library-through.test.mjs test/library-entry-grade.test.mjs test/gate-transits.test.mjs test/campus-roads.test.mjs
```

The focused test instantiates the raised library and the adjacent lecture
shells. It follows the same centre lines and both 0.70-unit offsets in both
directions, asserts the blocked planter positions, and checks each stair
support in order. For end-to-end checks, replay `gate-d-library` and
`gate-qr-residence` in `test/gate-transits.json` on the graded game build.
A flat obstacle test alone is not sufficient.
