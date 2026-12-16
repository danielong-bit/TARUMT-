# Cyber Centre · public study spaces (V7)

## What changed

The original entrance canopy and Fort Margherita Café terrace are still at Gate 2. With vertical movement enabled, the entrance is open. Walk past the triple-striped inner glazing to the daylit atrium. Each side has an open computer lab; the far end has two small group-study spaces. Turn left in the entrance lobby for the stair, half landing and upper gallery. The upper walk passes two training labs and a classroom behind the orange-framed windows at the far end. The three training layouts and the number of computers are illustrative, not an official classroom inventory.

This supersedes the **exterior-only CITC** statement in the earlier arrival notes. Earlier classrooms, the Block C workshops and the representative DK 2 lecture theatre are separate places. The small study spaces here are **not** relabelled as specific numbered tutorial rooms.

The walk is an original game reconstruction, **not** a campus floor plan, survey, access guide or live desktop. All geometry and display art are generated locally. No tour file, photo, third-party viewer, student data or online service is embedded. The unlit displays and foliage in the second era are fictional.

## Public visual evidence and limits

- The supplied **July 2026 Kuala Lumpur Main Campus map** locates the Cyber Centre near Gate 2 and the café. It establishes the building and site relationship, not the layout inside. The older [official exterior virtual tour](https://www.tarc.edu.my/kl/virtual-tour/cyber-centre/) and arrival notes informed the frontage.
- The [School of Architecture facilities page for the 2024 visit](https://sites.google.com/tarc.edu.my/2024ridexternalexaminervisit/facilities-resources) embeds **TAR UC CITC Tour .mp4**. The media file dates from January 2021, so the images and labels are archival. Review 00:12–00:24 for the entrance and atrium, 00:42 for radial clusters and wall desks, 01:02 for discussion spaces, 01:20 for the first-floor computer labs and orange frame, 01:37–01:50 for teaching arrangements, and 01:59 for the entrance-side stair and glazed partition. The tour’s temporary pandemic procedures are not represented.
- The [2026 Cambridge A Level brochure, p. 8](https://www.tarc.edu.my/files/cpus/B7645FA1-A212-427D-9D7E-00950A971CD2.pdf#page=8) includes a labelled Cyber Centre lounge image. The publication year does not date the image. Other classroom images on that page have no confirmed room number.
- A [public Google Maps photo reproduced by SAYS](https://says.com/my/tech/taruc-is-looking-to-build-an-e-sports-arena-on-its-setapak-campus) corroborates the skylight, grey-striped tile edges and coloured seating. Its period and article subject do **not** establish a current esports facility here.
- The [international handbook, p. 9](https://www.tarc.edu.my/files/international/899D9C4E-463D-40D1-A4D4-73FC692BFDE5.pdf#page=9) documents a ground-level student service. The precise position and shape of the game counter are inferred.
- Exact dimensions, desk counts, relative room order, glass doors, stair flights, level heights and the continuous upper loop are a fit to the existing game shell. The high window band above the walkable floor is scenic only. No private areas or unverified additional floors have been created.

## Engineering and verification

The original site origin is `[-123.42,122.74]` (x,z). The local u axis points toward decreasing z and v points toward increasing x. All indoor contacts and supports use the same `gradeAnchor`. Local walking levels are +0.10 and +3.56; each of the 20 treads rises 0.173. These are game units, **not real measurements**. A half landing separates the flights. There is no floor-switch trigger. Legacy consumers without `api.support` retain the sealed shell. The optional `api.gate2Street` removes six obsolete tree groups only when the V7 street replaces them.

Map tests use an explicit support, not the highest floor at a point. The gallery arrival is x −109.74, z 122.09, yaw π/2, pitch −0.19, support `citc-east-gallery`. The closer x −110.26 is a *photo angle*, not a safe map spawn; a full stride forward would meet the parapet. Obtain Y from the selected support rather than storing an absolute height.

Run these commands in the game source directory:

```sh
node --test test/arrival-blocks.test.mjs test/vertical-motion.test.mjs test/citc-v7.test.mjs
```

The V7 regression uses 13 walks in both directions at two player heights, two detail levels and five offsets. Additional checks cover the first stride and return from each landing, the bounded surfaces, both floor regions, wall gaps, physical props, triangle validity and batch budgets. The V6 suite tests only the **non-vertical fallback**.

For optional offline Chromium testing, install Playwright separately and supply a local Chromium with `CHROMIUM_PATH` if needed. Build a **QA-only** HTML first, not the public release:

```sh
TAR_QA=1 npm run build
npm run pack
node scripts/citc-browser.cjs --input --after
node scripts/citc-browser.cjs --input --lite --quick --after
```

Use `--motion` to skip stills. `CITC_HTML`, `CITC_QA_DIR` and the comma-separated `CITC_VIEWS` can override the file, output folder or photo poses. The motion test traverses every segment without room-to-room jumps. The input test uses one starting placement, then drives the real keyboard or emulated two-finger touch controls up and down the stairs, switching timeline and crouching along the way. Fixed-timestep software rendering is not a frame-rate measurement or a physical-device test.
