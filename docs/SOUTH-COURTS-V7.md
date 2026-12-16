# TAR UMT Kuala Lumpur · South Courts

**Walking route.** From the main entrance, turn toward the nearest pale arched shed. Enter between its short porch posts, then follow the sideline past the gap in the benches. The next long roof spans two volleyball courts. Walk around the end of each net, not through it. The western basketball court opens toward the bus-stop footpath; the smaller single-basket court lies beyond it.

## What the photographs establish

- [Student Affairs sport facilities](https://tarc.edu.my/dsa/a/sports-facilities/sports-facilities/) lists two basketball courts, 3×3 basketball and two volleyball courts. Its [facility tariff](https://www.tarc.edu.my/files/dsa/B800473D-7F79-4887-BF5F-2FE1406AD779.pdf#page=1) provides additional context on covered facilities.
- The [university's caption identifying a sheltered basketball court by the Main Gate](https://tarc.edu.my/news.jsp?cat_id=56EBCDAD-D3D4-4D3B-8AC4-44CAF115AE1E&fmenuid=63470210-0077-4156-8326-47DE252878A7&news_id=3A646EE0-4F3E-402C-9C14-9D75EDE4EF36), the [June 2026 entrance photo](https://commons.wikimedia.org/wiki/File:260630_-_Main_Entrance.jpg) and the [Arena aerial](https://commons.wikimedia.org/wiki/File:TAR_UMT_Arena_Aerial.jpg) informed the court beside the entrance. The existing near-gate barrel vault and the diagram symbol are interpreted as the **same** court, not a sixth court in front of a locked hall.
- [2024 TARC Education Foundation Business Review, PDF p. 51, printed p. 55, section c](https://www.tarc.edu.my/pubinfo/pubimg/TARC%20EF%20Business%20Review%20Report%202024.pdf#page=51): the Volleyball Court 2 renovation photographs show adjoining curved roof sections with blue/white, faded pink and darker surfaces. The indoor view informs the slate playing surface, red apron, high ribs, daylight strips, open sides, tiered seats and referee steps.
- [TAR UC international brochure, basketball photograph on PDF p. 3](https://www.tarc.edu.my/files/international/190C3AF4-A1A1-4857-A790-C7ACBC80A108.pdf#page=3): blue-green floor, multiple line colours, coloured steel, red rims and clear boards. This is a historical material reference, not a claim that both basketball halls currently share every detail.
- The supplied July 2026 KL campus diagram supplies relative positions, not surveyed dimensions. Its west-side 3×3 symbol has a single basket. The model leaves this court uncovered rather than inventing an additional canopy.

No external photo, university drawing or third-party mesh is embedded. Fixtures, court paint, roof seams, trusses, fence and cord masks are generated locally. The time-shifted weathering, fallen leaves and slack nets are fictional.

## Geometry and limits

In the V7 terrain build, Basketball 1 is fitted to the north–south court strip immediately west of the oblique Gate 1 approach. It does **not** rotate with the drive. The shell has an 8.16 × 14.40 post footprint, a 9.56 × 15.70 roof, a 4.28 eave and a 6.93 crown in game units. The original 6.64 × 14.26 painted lane, west bleacher openings and a short covered east-side walk fit between volleyball and the entrance. The full western court, two volleyball courts and the open 3×3 were not moved.

The centre (−39.93, 58.70) is about 6.4 game units south of the [registered pitch](https://www.openstreetmap.org/way/751220100). A literal overlay would intersect the modeled bus bend and volleyball eave. See [Block L registration and limitations](BLOCK-L-REFERENCES.md#court-side-approach). These dimensions, court colours, relative heights, planting and pedestrian link lengths are game fits, not survey or regulation dimensions.

Post, net, hoop, bleacher and screen collision follows the rendered fixtures in both timelines. The older flat-scene test fixture keeps the 13.10 × 14.40 Gate-local envelope to exercise backward compatibility. Do not use that frame for V7 screenshots or map travel.

## Reproducing the checks

From the game root with its existing dependencies installed:

    node --test test/south-vault.test.mjs test/south-grade.test.mjs test/south-clearance.test.mjs
    node --test test/south-courts.test.mjs test/street-v3.test.mjs test/gate-rotation.test.mjs
    node scripts/campus-pack-smoke.mjs test/south-routes.json
    npm run build && npm run pack

The first command tests the registered court, real acrylic floor, bus-lane clearance, two-way travel from the foyer, three court approaches, grade and Aftermath geometry. The flat-scene regression fixture contains twelve paths totalling 477.06 m one way. Checks run in both directions, through both geometry tiers, plus 13 solid controls and a separate six-track Gate 1 check. A triangle-vs-swept-box check tests the new court geometry, including both timelines, for a 52 cm wide body between y=0.293 and y=1.78 m. Use the openings between bus shelters 1–2 and 3–4 to reach the stop footpath. The routes include the gate camera pocket, gate lanes, side opening, bus walk, both volleys, both basketball halls and the 3×3 approach. The checks do not claim every location on the campus was surveyed or a specific device frame rate.

For matched offline QA stills, use 900 × 506, eye height 1.68 m. Each line gives x, z, yaw, pitch (radians), vertical field of view (degrees):

    South volleyball       -51.85000   78.06000  -0.074    0.100   60
    West basketball        -67.20000   73.22000  -0.280    0.076   59
    Basketball 1 north     -38.66000   42.20000   3.006    0.146   60
    Gate side opening      -28.60000   54.20000   2.125    0.090   60
    Basketball 1 interior  -39.49000   58.70000   0.000    0.164   60
    Toward Block L         -37.40000   54.00000   0.214    0.013   60
    Main gate sightline     -5.45000   75.13000   0.559    0.104   31.72

For a reverse view from Block L, use (−42.48, 17.45) on support `yum-foyer` with yaw −3.06684, pitch +0.02307. Its central sightline reaches the north end of Basketball 1 across the bus approach.
