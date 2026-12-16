# TAR UMT · The Campus After — V11 Last Light

Offline first-person campus walk for the desktop. The main building, its public concourse and its playable rooftop are in the same Three.js scene. This release continues the owner's V7 source, retaining its Malaysian campus, terrain, teaching districts, movement, sounds and map. The fictional 2126 timeline reuses the 2026 walking surfaces. No runtime network or external projects are required.

[中文游玩说明](docs/START-HERE-中文.md) · [Route evidence and approximations](docs/v9/REFERENCE.md) · [Playtest gallery](docs/v9/PLAYTEST.md) · [V7 archive](docs/README-V7.md)

## Last Light

Choose **Arena L6** with Afterglow on, then press **T** to stay on the bend and jump forward a century. The two images below come from the same in-game camera at standing height. [See the V10 view from this spot](docs/v11/before.jpg).

| 2026 · After rain | 2126 · The abandoned stand |
| --- | --- |
| ![Sunset reflected on the track](docs/v11/arena-2026.jpg) | ![Pink flowers spilling over the stand](docs/v11/arena-2126.jpg) |

The roof and street share one planar reflection target. A stadium-shaped mask derived from the lane dimensions confines reflections to the rubber track. Mipmapped procedural noise breaks the surface into wet patches. Seven lamps under the canopy fade as flowering branches take over the east stand. The flowers, rainfall effects and lighting are artistic choices. Reduced motion holds the branches, petals, sky and ripples still.

Reflections require the full desktop renderer and add a second scene pass on the roof. Lite mode keeps the changing sky, lamp glow and a lower count of flowers and petals. The captures above use the full renderer with the faster QA shadow settings at 1024 × 576. They are documentation only.

## Afterglow

Start at Gate 1 for the flowering canopy, windblown petals and wet road, or choose Arena L6 to see the sunset from the bend. Press L to compare the original lighting from the same position. T changes the year independently. The flowering trees are an artistic interpretation of Setapak. The layout and walkable routes are unchanged from V9.

The sky uses procedural cloud layers and a crescent. The shadow light and solar disk share a direction that shifts with elevation to frame the rooftop. Desktop film mode adds depth-sampled shafts and cool shadows. Lite mode drops the post pass and reduces flower density. Reduced motion freezes the clouds and petals. The original generated trumpet-tree spray is bundled as src/assets/tabebuia.webp. No reference footage or landscape photos are used as backdrops.

## Open

Download [play/index.html](play/index.html) with GitHub’s Download raw file button and open it locally in Chrome or Edge with WebGL 2. Choose **Enter Gate 1**, **2126 · After the rain**, or **Arena L6**. The latter starts on the home bend at roof height. On a mouse-locked browser, Escape releases the pointer. Drag to look when lock is unavailable.

| Control | Action |
| --- | --- |
| WASD or arrows · hold Shift | Walk · run |
| Mouse or drag | Look |
| L | Toggle Afterglow or use the checkbox on the start screen |
| T | Switch eras in place |
| G | Map, travel to a named stop or return to the last spot |
| C · M · P | Crouch · mute · pause |
| Play 20s film · optional 4K | Play a moving camera path in the live game. Escape ends the film early. |

Use 4K film on a capable GPU. Its actual render buffer is 3840×2160 even on smaller screens. Normal film mode fits the window up to 1920×1080. The output frame rate depends on the GPU. On slower machines use a smaller window or append `?lite=1` to the file URL before loading. Touch controls remain available. This build was tested on desktop Chromium, including the lightweight renderer.

## Build and test

Use Node 22.12+ and the lockfile. Three.js is pinned by the lockfile to r185. The normal build omits debug controls. The game is a single HTML file after packing.

```sh
npm ci
npm test
npm run build
npm run pack
# Output in release/TAR-UMT-The-Campus-After.html
```

The renderer, geometry, procedural finishes, map, simulation and lighting caches are in src and lighting. The cover displays the real 3D scene. The concept in docs/v9/target.png is an art reference only. The art pipeline uses a frozen original rain-tree spray with transparency, instanced on shaped, wind-animated branch geometry. The raw PNG lives in assets-source. Run `node scripts/check-art.mjs` to check the frozen inputs. A substitute 1536×1024 RGBA branch can be encoded with `magick assets-source/rain-tree.png -quality 84 src/assets/rain-tree.webp` before the build. The existing V7 surface swatches, Gate 1 GLB and baked scene inputs are versioned. Canvas textures are regenerated from deterministic seeds on load. The original source package did not include editable authoring files for every V7 asset.

### Lighting

Run from the project root on a POSIX system with a C++17 compiler. The packed files are already included. Re-run the expensive middle step when changing static geometry, receivers, area parameters or sun directions.

```sh
node lighting/verify-surface-scene.mjs
BAKE_THREADS=6 node lighting/surface-bake.mjs
node lighting/verify-surface-scene.mjs
```

The C++ BVH integrator uses 768 paths per receiver and up to five diffuse bounces. Both eras use 21,168 floor texels and 2,907 active six-lobe directional probes each. The high resolution charts cover Gate 1 and Bayu Walk. They do not extend to every building or the roof. See lighting/surface-report.json for the statistics and hashes. CPU integration samples representative material colours. Later wind, dust and animated plant details are excluded from static visibility. The WebGL 2 path combines indirect light, soft solar shadows, screen-space occlusion, light scattering, local planar puddle reflections, exposure history, bloom and grading. The temporal history is for exposure. Full temporal image accumulation and WebGPU HDR are outside this build.

### Reproduce browser checks, stills and moving trailer

Playwright and Chromium are optional tools. For a system Chromium set CHROMIUM_PATH to that executable. Run the following in a development copy. The first command installs test tooling only. The last two commands restore a normal distribution build.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
PRODUCTION=1 node scripts/campus-smoke.cjs
TAR_QA=1 npm run build
npm run pack
PROOF=docs/v9/offline.json node scripts/campus-smoke.cjs
FPS_REPORT=docs/v9/benchmark.json node scripts/benchmark.cjs
DIR=takes W=3840 node scripts/campus-stills.cjs release/TAR-UMT-The-Campus-After.html gate-1 gate-1.1 arena-sign arena-sign.1 arena-north track-bend track-bend.1 t-16.6 library library.1 rimba rimba.1 bayu
python3 scripts/location-cut.py locations.mp4 takes
node scripts/capture-trailer.cjs release/TAR-UMT-The-Campus-After.html movie
python3 scripts/trailer-foley.py movie/ambience.wav
ffmpeg -i movie/native-silent.mp4 -i movie/ambience.wav -c:v copy -c:a aac -shortest movie/trailer.mp4
npm run build
npm run pack
```

The two Python film scripts require NumPy and FFmpeg with ffprobe, libx264, drawtext, DejaVu Sans and Liberation Serif. The location cut holds eye-level game views, with explicit cuts and an independently generated ambience. Its matched Gate 1, Arena and roof frames come from V9. The unchanged Rimba, Library and Bayu views can be reproduced with the same named stops. The moving version runs from the menu. Its separate offline export script renders all 480 positions in WebGL. It is very slow on software graphics. No game background uses any still or video.

The benchmark forces SwiftShader and serial readback. It is a controlled CPU measurement. The target of 60 frames per second on Apple Silicon remains unverified. The optional 4K stills use the fast capture profile with reduced shadow samples. See docs/v9 for run data. Earlier lighting notes, reviews and survey matrices are preserved as versioned background. Their release status and figures refer to earlier builds.
