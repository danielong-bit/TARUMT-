# TAR UMT · The Campus After — V34

Walk from Jalan Malinja through Gate 2 past CITC and all five campus bus bays to Yum Yum. Explore the same Setapak campus in 2026 and 2126.

**[Download the offline game](play/index.html)** with GitHub’s Download raw file button. Open the saved HTML file in Chrome or Edge with WebGL 2 enabled. The cover is a live view of the game.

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

## The last roll · Story mode

Choose **Start story** to follow a new mystery from Pintu 2 to Yum Yum, or **Free roam** to
explore the campus on your own. Follow the compass to five stops and photograph each gold
paper crane. At the right viewpoint press **E** (or **Open camera**); switch years with
**T** and search the viewfinder. Select **Photo mode** in the scene settings for a
camera-first version that does not require 3D graphics.

Each print unlocks part of a journal. At Yum Yum, switch to 2126 and put the photographs
in chronological order to reveal a message and choose one of two endings. Progress and
unlocked endings save on this device. Nothing leaves the browser.

In the 3D walk, **J** opens the journal; a touch button is also shown. The gold **Auto-walk**
button offers optional hands-free travel. It uses the collision-tested path, can be stopped,
and never replaces normal movement. If you stray from the route, the compass points back
or the button returns you to your last checkpoint. The existing **G** campus guide, **P**
pause, and **T** era controls remain available. Free roam, flights and the cinematic are
unchanged.
