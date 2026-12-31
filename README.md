# TAR UMT KL · 3D Living Campus

[Download the single-file game](play/index.html) · [Playing, corrections and reference sources](docs/CAMPUS-OVERVIEW.md) · [Extended 203-second flight](docs/EXTENDED-CAMPUS-FLIGHT-2026-12-25.md) · [Current official-grid audit](docs/CURRENT-CAMPUS-AUDIT-2026-12-25.md) · [Latest camera and recovery update](docs/MANUAL-LOOK-RECOVERY-2026-12-25.md) · [Reference-based campus details](docs/CAMPUS-REFERENCE-DETAILS-2026-12-25.md) · [Renderer and construction update](docs/RENDERER-CONTEXT-2026-12-25.md) · [Exact overview texture](docs/OVERVIEW-TEXTURE-2026-12-25.md) · [Map and asset optimization](docs/STARTUP-THROUGHPUT-2026-12-25.md) · [Startup readiness](docs/STARTUP-READINESS-2026-12-25.md) · [Era and campus reference update](docs/ERA-REFERENCE-2026-12-25.md) · [Cinematic flight and shuttle](docs/CAMERA-FLIGHT-SHUTTLE-2026-12-25.md) · [Loading and English interface proof](docs/LOADING-ENGLISH-2026-12-25.md) · [Repository map](REPO_MAP.md)

Explore the Kuala Lumpur main campus. Lighting follows Malaysia time by default. The upper-right clock restores automatic lighting after you choose Day, Afterglow or Night. Choose **Walk from Gate 1** or search for a place and select its map pin. Use WASD to walk, drag or move the mouse to look, and L to cycle the lighting presets. Press **M** to find or travel to a landmark and **N** to toggle the route arrow. Press **B** for the aerial view at your location, X for the full campus and “Resume walking” to return. Open the walking menu with Esc or Menu for local volume, optional campus ambience and story preferences. Quiet traffic remains the default.

**Tours** offers a 95-second Gate 1–Arena–DTAR–Library–Yum Yum cinematic flight, an optional 203-second extended route via CITC and Gate 2, the original 27-second Arena flyover, and free flight. The dock also includes **Directions**, **Weather**, **Plan a flight** and **Photos**. Open **Menu** for **How to play**, walking directions, the published shuttle timetable and map reports. The timetable displays scheduled departures in Kuala Lumpur time, not live vehicle arrivals. [Timetable sources and date limitations](docs/map-evidence/tarumt-bus-timetable-2026.md). Model drafts stay local to the overview and do not change the walking world.

Run `npm run serve` to serve the packaged website with its private corrections inbox on `http://127.0.0.1:3000/`. Static and offline copies save reports in the browser and support JSON export. Use `?classic=1` for the original entry.

## Find your first class or meet a friend

Search for **Main Library**, **图书馆**, **Perpustakaan**, **Pintu 6**, **DK 2**, **Bus Stop 2** or **Block L** and press Enter. For a walking route, select **Plan a route here**, choose your starting point and start auto walk. Search for **Wangsa Maju** to open that shuttle timetable. **Orientation** links to the official student information.

[**Join the public campus**](https://tarumt-campus.onrender.com/#public) · [Open the game](https://tarumt-campus.onrender.com/) · [Phone and voice guide](docs/CAMPUS-FRIENDS.md) · [Host on HTTPS](docs/CAMPUS-FRIENDS.md#host-on-https)

Tap **Friends → Join public campus** to meet other players at Gate 1. Leave the nickname blank to play as a guest. No room code or sign-up is needed. Each group has up to six players. Public audio goes through the game server by choice. Use **Mute** beside a name to hide that player's new chat, waves and voice.

A red dot marks unread chat until you open the conversation. A teal microphone is on. When your device picks up sound, a mint ring pulses around the mic and the room button reads **Speaking · Mute**. The ring stays still with reduced motion enabled.

To stay with specific friends, tap **Friends → Create private room → Copy invite**. Send the invite privately, choose nicknames and meet at Gate 1. The free service can take a moment to wake. After a network interruption keep the tab open for up to 30 seconds. Rejoin voice before turning the microphone back on.

Two to six players can walk to the Library and Yum Yum, see each other, wave and use room chat. **Listen** and **Turn mic on** are optional. If direct voice fails, both players can select **Server audio → Use server audio** and then turn the mic back on. This forwards audio through the game server without recording. Phone voice requires HTTPS.

For self-hosting, use Node 22.12+ and run `npm ci` then `npm run friends` on one host. Open the same server address on both devices. See the [student model and startup comparison](docs/STUDENT-STARTUP.md) for download sizes and playtest results.

Anyone with the code can join. Student identity is not verified. A downloaded HTML file or a static hosting service can only run the solo experience.

<p>
  <img src="docs/qa/campus-friends/gate-1.png" alt="Two players meet at Gate 1" height="376">
  <img src="docs/qa/campus-friends/chat.png" alt="Room chat with one voice connection" height="376">
  <img src="docs/qa/campus-friends/complete.png" alt="The group reaches all three stops" height="376">
</p>

## Yum Yum Cafeteria

Search for **YumYum canteen** on the map, choose **Walk from here** and follow the aisle beside TAR Mini Mart to the food stalls and Juiceee kiosk. [See the in-game views and TAR UMT photo references](docs/YUM-YUM.md).

[![View across the Yum Yum dining hall](public/map-previews/yum-yum.webp)](docs/YUM-YUM.md)

## Previous releases

### TAR UMT · Living Campus — V17

Frozen V17 release (2026-12-23). [Play offline](play/index.html) or open the hosted Living Campus. See the [V17 official-grid results](docs/map-evidence/V17-grid-summary.json) and [DTAR evidence](docs/qa/v17-dtar/summary.json). This release passed 683 automated tests; the map still has 30 partial-match cells.

---

### TAR UMT · The Campus After — V34

Walk from Jalan Malinja through Gate 2 past CITC and all five campus bus bays to Yum Yum. Explore the same Setapak campus in 2026 and 2126.

**[Download the offline game](play/index.html)** with GitHub’s Download raw file button. Open the saved HTML file in Chrome or Edge with WebGL 2 enabled. Choose the original menu under Tour for the classic game cover.

Choose **Gate 2 · CITC → Yum Yum**. Start on Jalan Malinja, turn left into Pintu 2, pass the CITC canopy, follow the campus road to the zebra crossing and enter the shuttle-bay walkway. Walk from BUS 5 to BUS 1, follow the road beside the courts toward parking, and continue through Block C and the western stairs to Yum Yum. Press **N** to toggle directions or **G** to see the orange route.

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
| V · K | Open Friends · room chat while walking |
| N | Show or hide the current route arrow. The default route leads to Yum Yum |
| B · F | 3D overview · report a map issue |
| M | Open the campus map or resume walking. G still works |
| T | Change era while walking or during a guided flight |
| L | Toggle the entry lighting, including in flight |
| C · 0 · P | Crouch · mute · pause |
| Manual flight | Start airborne. WASD to fly, Shift to boost, Space/E to rise, Q to descend. Hover above the Gate 1 marker and hold Q to land. Touch players can use the joystick and Rise/Lower. |
| Automatic flight | Take the 95s Gate 1 campus circuit, the optional 203s CITC and Gate 2 extension, or choose the original 27s Arena roof flyover. Select time, weather, speed or era from the tour controls |
| Play 20s film · optional 4K | Run the live cinematic camera. Escape ends it early |

Both flight modes start with the same lighting and era as walking. The initial tour weather follows the Afterglow setting. Choose a different weather and time during the flight, or use **Reset** to return to the entry lighting and 2026.

## Rendering

The game draws the campus in Three.js r185. The sky, sun and shadows change with elevation. A shared planar reflection target covers puddles and the wet athletics track. The full desktop path includes exposure, screen-space shading and light shafts. Lite mode keeps the sky and fewer plants and skips the planar reflection and film passes. The user's reduced-motion setting holds the branches, sky and ripples still.

The overview draws only the terrain tiles and tree crowns that can enter the camera view. The complete terrain stays available for picking. In first person the renderer also checks the bounds of static objects against the camera, the water reflection and the sun when shadows refresh.

When walking or flying, a sustained run of slow frames lowers the internal pixel count in steps. It restores detail after sustained recovery. Append `?native=1` to request fixed resolution at up to 2× pixel ratio or `?lite=1` for the lighter path. The optional 3840×2160 film setting is independent of adaptive resolution.

## Loading screen

The [opening animation](src/loading/tar-umt.svg) reveals the original [Gate 1 logo](src/assets/gate-tar-umt.webp) above the [Kuala Lumpur skyline](src/loading/skyline.svg). SVG masks reveal the crest, letters and university name, then show the complete original image. Vite embeds the artwork and [screen styles](src/loading/loading.css) in the HTML ahead of the game bundle, including in the offline edition and exported map drafts.

A paper plane loops under the title as a shuttle stops at Pintu 1 and the Arena lights switch on. Tap the ginger cat by the kerb to say hello.

The loading screen prepares the walking world and its default entry graphics before displaying the first aerial view. The shuttle never delays entry. Tap to skip the remaining animation once the campus is ready. Use × or Escape to cancel a pending walk. Reduced motion shows a still campus and emblem. Photo, satellite and report panels keep their own small loading indicators.

## Owner Studio

The private site uses ChatGPT Sites access controls. Sign in as the site owner, then click **STUDIO** or **Menu → Owner dashboard**. The model editor, satellite alignment and draft import/export are available in this build. Drafts stay in the studio browser. Export a backup before switching devices. Publishing changes to the public map requires a separate release.

For a private build, run `TAR_OWNER=1 npm run build && npm run pack`. Keep this artifact on the owner-only site. For a public release, run `npm run build && npm run pack` without the owner flag and copy the resulting HTML into `play/index.html`. The build flag selects features. Access control comes from the hosting policy.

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
