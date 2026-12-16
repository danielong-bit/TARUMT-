# Gate 2 | Taman Bunga Raya and Jalan Malinja 2

V7 component for TAR UMT Kuala Lumpur, 13 December 2026. **Game reconstruction, not wayfinding, a survey or a complete street inventory.** The campus-facing junction, one short section of street and its visible exterior character are the scope. No private interior, address number, face, vehicle plate, private sign or photograph is included.

## What changed

The road no longer ends at the edge of the Gate 2 apron. A public walking route continues past a pale corner house and a residential notice on the left, a raised stone edge and blue-green railing on the right, yellow transverse paint, shade, drains and terrace rows. Walk back down and the covered CITC drive faces the junction. The darker fictional timeline adds wet gutters, verge grass and vines to the same footprint. A sealed yard and building share one barrier per frontage; they have no modeled room or usable door.

The **quantity and arrangement** of the 30 terrace shells and 16 anonymous parked compact vehicles are illustrative. One- and two-storey renewal, paint, tile, zinc, awnings and grilles are varied rather than reproducing individual homes. The terrain is not an observed street survey. The initial direction is approximately 138° southeast. The real road gradually bends more easterly; this shortened scene holds the initial tangent. Distant greenery screens the non-playable continuation, not a claimed real-world dead end.

## Evidence and limits

- The supplied 27 July 2026 Kuala Lumpur campus location plan sets the diagram frame, the CITC/Gate 2 relationship and Taman Bunga Raya side. Compare the [TAR UMT 2026 general guide](https://www.tarc.edu.my/admissions/img/e-brochure/General%20Guide%202026.pdf#page=15) and the [official programme FAQ](https://cpus.tarc.edu.my/programme-faq) for accommodation context. The plan is not to architectural scale.
- In [the public-road panorama at Gate 2, looking southeast](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=3.2136472%2C101.7271055&heading=145&pitch=0&fov=83), Google Street View, May 2024, the traffic-calming bars and notice, low pale corner with masonry and grille, and planted higher stone edge/blue rail appear together. [Looking back toward campus](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=3.2136472%2C101.7271055&heading=310&pitch=0&fov=83) ties this to the CITC entrance. [The next street view](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=3.21336%2C101.7272598&heading=146&pitch=0&fov=75) supports side parking, the white dashed centre line and varied awnings and roof colours. Viewpoint links may open newer coverage. These were visual checks only: no photos, crops, panorama pixels, Street View geometry or image textures are embedded or distributed.
- [TAR UMT Arena aerial](https://commons.wikimedia.org/wiki/File:TAR_UMT_Arena_Aerial.jpg), Aiweny, 2026, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), provided broader context for low residential roof layers beyond campus. Reference only, not packaged.
- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/): [Gate 2](https://www.openstreetmap.org/node/5259766142), [Jalan Malinja](https://www.openstreetmap.org/way/39896785), [joining road](https://www.openstreetmap.org/way/775061403) and [Jalan Malinja 2](https://www.openstreetmap.org/way/241417051). Only opening direction and relationship were checked here. Preserve applicable map credits in the host game.
- The campus ground uses Ho & Hengl (2025), [GEDTM30](https://doi.org/10.5069/G9BV7DT1) [v1.2](https://doi.org/10.5281/zenodo.18887460), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), aligned, smoothed, resampled and scaled by the host project. The sampled sequence near the junction (~72.1, 72.6, 73.1, 72.9 m) is a regional check only. A 30 m cell cannot verify the street camber, retaining-wall height or footway. The rise below is a game-fit local adjustment. See the host terrain calibration for the base model and checks.

## Wiring

Copy the five `src/campus-packs/malinja*.mjs` modules and `test/malinja.test.mjs` into the matching V7 paths. No new runtime package is required.

1. In the host height field, import `malinjaHeight` from `./campus-packs/malinja-profile.mjs`. Cache `export const malinjaBase=field.profile(-94.85,140.05)`. After all other local modifiers, return `malinjaHeight(x,z,y,malinjaBase)` from the visible and collision height functions. Preserve null on cutouts. The mask is zero at the junction, so the cached baseline is stable.
2. Use the V7 CITC source. Set `api.gate2Street=true` before creating the campus packs to skip the six V6 background trees previously standing beyond the old Z boundary. Only activate this when the street pack is installed.
3. Use `worldV7={left:-316,right:375,near:-145,far:196}` for ground traversal. The primary profile mask is in local |r| < 20 and 1 < s < 112 (quick reject X outside −113…−3 or Z outside +125…+239). The last stretch and distant greenery are deliberately not traversable. The street shares the existing public ground floor (`ground`).
4. After the legacy grading pass and before batching/collider indexing, call:
   ```js
   import {installMalinja} from './campus-packs/malinja.mjs';
   campusZones.push(...installMalinja(T,api,{baseY:malinjaBase,grade:campusProfile}).zones);
   ```
   The installed groups are vertically positioned once. The optional grade sampler prevents grass breaking through an older pair of long road triangles at the crossing. Materials reuse the host's procedural arrival tree sprays when present.
5. The map landing is exported as `MALINJA_LANDING`: X −86.922624, Z +148.250830, yaw −2.405593, pitch +0.024. Sample the ground at the destination rather than adding another height. `MALINJA_WALKS` holds the four forward routes; run both directions.

Local r increases to the northeast (left looking up the street); s increases southeast from X −94.85, Z +140.05. The fitted eased rise in game units has values 0 at s=5.3, +0.72 at 32.3, +1.10 at 74.3 and +0.93 at 108.3. The steepest modeled centre-line section is 4%. The game ground remains the movement surface. Road paint, kerbs, pavers and stone faces are visible layers, not separate stepping supports. They account for small visual offsets at the junction.

## Reproduction

Run in a source workspace providing the host's Three.js dependency. The separate component checkpoint is not a runnable replacement for the game.

```sh
node --test test/malinja.test.mjs
node proof/grade-check.mjs /path/to/unpacked-v7-game
# Rebuild the host with TAR_QA=1 and pack the offline HTML first.
CHROMIUM_PATH=/path/to/chromium node proof/check.cjs /path/to/offline-QA.html proof/lite --lite
CHROMIUM_PATH=/path/to/chromium node proof/check.cjs /path/to/offline-QA.html proof/full
```

The browser probe requires Playwright and uses an entirely offline local test build, Chromium/SwiftShader and the fast-capture option rather than a physical phone or performance benchmark. It checks exact teleports, movement against the real collision resolver in both directions, two timelines, runtime exceptions and attempted external HTTP requests. Browser proofs are for a separate V7 staging build, not a claim about a later release binary. The grade probe uses the host's terrain grid, road index, grading function and visible paving, with 1,136 downward samples per quality setting. It tests the listed routes plus the joining apron, not every pixel in the city.

Source budgets with the campus spray texture available: 47,332 triangles / 2,883,784 geometry bytes in full, 36,632 / 2,184,404 in lite. Both produce 15 material/cell batches plus five small public-sign planes and 74 collision footprints. Mesh-normal and colour attributes use normalized bytes; position and UVs retain full precision. Textures and renderer overhead are not counted in the geometry byte totals.

