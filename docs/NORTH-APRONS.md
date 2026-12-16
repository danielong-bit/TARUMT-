# North hillside • walkable render seams

The physical ground and the drawing used to disagree. A wall was lifted at its centre while each window and strip was lifted again at a different ground height. Near X and Y this left entire panes in the sky. On Q a downward view showed the grass through the bottom of a building.

This pass changes the **rendered shells**, not the hill beneath them. The terrain sampler, collision footprints, walk supports, public access and map positions are unchanged. The north-facing comparisons are first-person game views, not real-world surveys. The existing closed map envelopes keep the same number of rooms and floors; no new doors or playable interiors were added.

## What changed

- Q and R (both paired wings), S, W, X, Y and its return, K and its return, both PA wings, and DK C/D/E: sixteen existing closed boxes. The companion DK patch, if included, adds DK W/X/Y/Z and three paired southeast hall shells. Fernhouse, the hostel and VTAR are not in this correction set.
- Place each shell's roof, opaque windows, trim and signs on one vertical datum. The supporting ribbed skirt is a graphical treatment of a compressed hill, not an assertion about the university's construction. Thin air-conditioner boxes no longer extend past the player's collision radius. A closed hall with a high retaining wall has a fixed transom rather than a misleading doorway in midair.
- Draw a narrow segmented rim following the existing height field. It retains the old slab transform and footprint for deterministic tree placement. No collision shortcut, ground flattening or runtime network access. On straight lengths the inner and outer edge are coalesced together, bounding twist and sample error. Embossed mullions supplement the textured sash only at eye-level glazing; low or buried skirt posts are culled.
- The X/Y bend is steep on the compressed game terrain. Test the upper shoulder and lower shoulder independently. A straight line between arbitrary points across that slope is **not** guaranteed walkable.

## Try it on PC

Choose **G → Library**, follow the exterior north between the lawn and the DK west side, then head west through the covered Q/R corridor. For another angle choose **G → Sports Complex** and walk east past the veranda, south beside the dry pool edge and downhill around the lower corner of X. The narrow W–DK E pass is open in both directions. These are game routes, not campus directions.

## Repeatable checks

```sh
node --test test/north-aprons.test.mjs test/fern-guesthouse.test.mjs test/campus-infill.test.mjs test/sc-tutorial.test.mjs test/se-studios.test.mjs
node scripts/campus-pack-smoke.mjs test/north-apron-walks.json test/fern-public-walks.json
node scripts/road-sight-audit.mjs . --routes=test/north-apron-walks.json --routes=test/fern-public-walks.json --strict
```

Repeat the last two commands with `--lite`. The ungraded smoke harness is only a baseline; the first suite separately probes the actual graded triangles and checks player clearance against the installed shell instances. `test/north-apron-walks.json` contains seven game-space routes and sixteen deliberately blocked coordinates. For the complete game the PA fixture prepends `approach`, beginning at the DK6 raised support. The exterior-only smoke harness, which does not implement DK6, starts at its ground section.

The desktop comparison runner, when provided, expects two local builds compiled with `TAR_QA=1 npm run build` and `npm run pack`, plus a Node environment with Playwright Chromium. Run `node north-pc.mjs <before-QA.html> <after-QA.html> <output-dir> <source-dir>` beside `north-lens.json`. The runner opens G, walks each route using the game's own movement solver, captures 13 matching 1.68-eye-height viewpoints and reverses each trip. It does not directly write coordinates. The default is Lite; use `LITE=0` for a full-detail check. Keep QA hooks out of distributed game HTML.
