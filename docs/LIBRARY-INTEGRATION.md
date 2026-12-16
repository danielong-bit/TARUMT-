# Playable Library pack · TAR UMT KL

No external runtime files except the six modules in **src/**:

- `campus-library.mjs`: public installer and entrance/centre constants.
- `library-kit.mjs`: deterministic instancing, geometric profiles, two distance tiers, world transforms and collision.
- `library-entry-grade.mjs`: the raised Level G deck, terraced approach and two flights of eight walkable risers.
- `library-exterior.mjs`: east entrance, layered façade, glazing, palms and planters.
- `library-interior.mjs`: i CHILL, Sunnydae café, lounge, study loop, desk and two seasonal states.
- `library-art.mjs`: procedural surface maps, lettering, optional packed local diffuse data, shader adapter.

Replace the old **solid** library primitive in `buildWorld` once:

```js
import {installCampusLibrary} from './campus-library.mjs';
// At the exact former bld('LIBRARY · SUNNYDAE',...) call:
const campusLibrary=installCampusLibrary(T,a,{preserveV5Seed:true});
```

This one insertion is shared by ordinary rendering, game collision and offline structural capture. Do not add it a second time through another holder. The optional compatibility flag burns the former block’s 60 random window choices; otherwise the pack does not sample the world generator. Keep all six files together. No additional renderer tick is necessary. `context.libraryAnchor` can reposition the whole module. The local coordinates `[u,v]` map to game coordinates `[-53.72+v,-72.08-u]` by default. The Level G exterior landing is at `[-37.22,-72.08]`; the map arrival is at the lower forecourt `[-31.707,-72.08]`. No known southern entrance is claimed; the public-facing approach from Block M goes around to the east.

## Testing in a merged checkout

Copy the supplied test to `test/library-v6.test.mjs`, the optional replay/capture scripts to `scripts/`, and `lighting/library-report.json` to `lighting/`.

```sh
node --test test/library-v6.test.mjs
node --test --test-concurrency=1 test/*.test.mjs
node lighting/verify-surface-scene.mjs
TAR_QA=1 npm run build && npm run pack
# With Playwright Chromium available (CHROMIUM_PATH is optional):
node scripts/library-detail-qa.cjs release/TAR-UMT-The-Campus-After.html proof/library-desktop --route=scripts/library-detail-routes.json
# For a distributable file, rebuild without TAR_QA:
npm run build && npm run pack
```

Only the private unmodified-V5 staging helper `library-integrate.mjs` is intended to replace the literal old primitive; do **not** apply it over a root integration that already has a custom holder. The global V5 scene hash check is meaningful on this module+V5 alone. A larger campus expansion can of course alter other areas of that capture.

## Optional independent diffuse replay

```sh
node scripts/library-bake.mjs --verify
# Intentional edits to baked geometry: rerun without --verify, inspect the report
# and update the SHA-256 fixture after review.
```

C++17, Node and the parent project’s own `lighting/surface.cpp`, `lighting/surface-bake.mjs` and their normal project inputs are needed **only for replay**, not to play. The single-threaded replay uses a fixed seed and the same 768-path, five-diffuse-bounce BVH integrator used by V5. It captures the actual generated Library geometry at desktop detail in both timelines. The existing campus bake is not replaced. The two charts are 40×29 samples each; the single-height directional slice has 11×8 points at eye height 1.635, each with six signed-axis hemispheres. Together: 2,592,768 launched paths. The display can sample both charts locally with no new global lamps; lite mode uses the dominant directional lobe instead of blending three lobes. The static 17 lamp groups approximate fixture clusters and are disabled in the Aftermath. A little analytical local direct lighting, fixture sheen and generated contact shading supplement the bake. This is neither per-pixel path tracing nor a measured lighting survey.

The capture deliberately omits translucent glazing, labels, outside buildings, external trees and moving effects; procedural albedo maps are represented by material reflectance. Near edges, occlusion and diffuse tint are therefore estimates. The counter, amenity graphics and book spines are authored set dressing. To disable the optional payload replace the one generated `export const libraryBake=…;` line with `export const libraryBake=null;`; the shader retains the artistic local direct-light fallback. No network or filesystem reads occur at runtime.

## Verification scope

The executable path is the same collision controller on phone and desktop. The QA harness first positions the player **only at the road approach**, then advances in increments no longer than 8.4 cm; a blocked segment or slide fails the run. It separately uses instrumented eye-level stills at known coordinates to compare appearance and rejects invalid camera positions. These are real offline game frames, not imported pictures, and not evidence of physical-device frame rate. No video, accounts, publication or campus website changes.
