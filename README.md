# TAR UMT KL · 3D 校园

[下载单文件游戏](play/index.html) · [游玩、纠错与资料来源](docs/CAMPUS-OVERVIEW.md)

从雨后的吉隆坡主校区出发。选「从正门步行」直接进校，或搜索地点、点击图钉选择入口。WASD 移动，拖动转向，L 切换白天、黄昏与夜晚。按 B 返回当前位置的鸟瞰，按 X 看全校，点「继续步行」回到原地。

「导览」里有路线、天气、航拍、模型编辑和相册。「更多选项」里有校园数据、地图纠错与帮助。编辑草稿只保存在本机鸟瞰视图。

Run `npm run serve` to serve the packaged website with its private corrections inbox on `http://127.0.0.1:3000/`. Static and offline copies save reports in the browser and support JSON export. Use `?classic=1` for the original entry.

## Previous releases

### TAR UMT · Living Campus — V17

Frozen V17 release (2026-12-23). [Play offline](play/index.html) or open the hosted Living Campus. See the [V17 official-grid results](docs/map-evidence/V17-grid-summary.json) and [DTAR evidence](docs/qa/v17-dtar/summary.json). This release passed 683 automated tests; the map still has 30 partial-match cells.

---

### TAR UMT · The Campus After — V34

Walk from Jalan Malinja through Gate 2 past CITC and all five campus bus bays to Yum Yum. Explore the same Setapak campus in 2026 and 2126.

**[Download the offline game](play/index.html)** with GitHub’s Download raw file button. Open the saved HTML file in Chrome or Edge with WebGL 2 enabled. Choose the original menu under 漫游导览 for the classic game cover.

选择 **Gate 2 · CITC → Yum Yum**。出生点在 Jalan Malinja，向左转进 Pintu 2。经过 CITC 门廊后，沿校内车道走到斑马线，进入校巴站长廊。从 BUS 5 走到 BUS 1，沿球场旁的路转向停车区，经 Block C 过道和西侧楼梯到 Yum Yum。按 **N** 开关方向提示，按 **G** 看橙色路线。

[Reference photos, route fit and known limits](docs/CITC-STREETVIEW-WALK.md) · [Performance and checks](docs/V34-CHECKS.md)

| Pintu 2 from Jalan Malinja | Covered campus bus bays |
| --- | --- |
| ![Looking toward the CITC canopy from the street](docs/v34/gate.jpg) | ![Walking toward BUS 1 from BUS 5](docs/v34/bays.jpg) |

Both pictures are eye-height captures from the playable scene with the interface hidden.

## Controls

| Control | Action |
| --- | --- |
| WASD or arrows · hold Shift | Walk · run |
| Mouse or drag | Look |
| N | Show or hide the walking directions to Yum Yum |
| B · F | Aerial overview · report a map issue |
| G | Campus map, marked walking route and travel points |
| T | Change era while walking or during a guided flight |
| L | Toggle the entry lighting, including in flight |
| C · M · P | Crouch · mute · pause |
| Manual flight | Rise with Space or E, fly with WASD at cruising height, descend with Q over the landing point |
| Automatic flight | Fly from the Arena roof to Gate 1. Select time, weather, speed or era from the tour controls |
| Play 20s film · optional 4K | Run the live cinematic camera. Escape ends it early |

Both flight modes start with the same lighting and era as walking. The initial tour weather follows the Afterglow setting. Choose a different weather and time during the flight, or use **恢复默认** to return to the entry lighting and 2026.

## Rendering

The game draws the campus in Three.js r185. The sky, sun and shadows change with elevation. A shared planar reflection target covers puddles and the wet athletics track. The full desktop path includes exposure, screen-space shading and light shafts. Lite mode keeps the sky and fewer plants and skips the planar reflection and film passes. The user's reduced-motion setting holds the branches, sky, petals and ripples still.

On busy frames the game lowers the internal pixel count in steps. It restores detail after sustained recovery. Append `?native=1` to request fixed resolution at up to 2× pixel ratio or `?lite=1` for the lighter path. The optional 3840×2160 film setting is independent of adaptive resolution.

## Loading screen

The [opening animation](src/loading/tar-umt.svg) reveals the original [Gate 1 logo](src/assets/gate-tar-umt.webp) above the [Kuala Lumpur skyline](src/loading/skyline.svg). SVG masks reveal the crest, letters and university name, then show the complete original image. Vite embeds the artwork and [screen styles](src/loading/loading.css) in the HTML ahead of the game bundle, including in the offline edition and exported map drafts.

A paper plane loops under the title as a shuttle stops at Pintu 1 and the Arena lights switch on. Tap the ginger cat by the kerb to say hello.

The first campus view opens when the first frame is ready and the logo has appeared. The shuttle never delays entry. Tap to skip the remaining animation once the campus is ready. Use × or Escape to cancel a pending walk. Reduced motion shows a still campus and emblem. Photo, satellite and report panels keep their own small loading indicators.

## Build and test

Use Node 22.12 or later with the lockfile.

```sh
npm ci
npm test
npm run build
npm run pack
# Single-file output in release/TAR-UMT-The-Campus-After.html
```

For the offline browser check, make Playwright and Chromium available to Node. Use `CHROMIUM_PATH` to select an installed executable. This check uses the same collision and support data as gameplay.

```sh
TAR_QA=1 npm run build
npm run pack
node scripts/malinja-check.cjs
# Return to a production build before copying the playable file
npm run build
npm run pack
cp release/TAR-UMT-The-Campus-After.html play/index.html
```

The saved game embeds the geometry, map, procedural finishes, textures and existing lighting data. The baked charts cover Gate 1 and Bayu Walk. The street and gate additions use the game's real-time sun, shadows and ambient lighting. This repository includes the existing lighting cache and report. It does not contain the original offline baking tools.
