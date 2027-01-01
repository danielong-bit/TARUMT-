# TAR UMT repository map

This is an index to the existing implementation, not a proposed replacement structure.

| Area | Entry points |
|---|---|
| Browser startup and scene ownership | `index.html`, `src/main.mjs`, `src/loading/`, `src/startup-view.mjs`, `src/startup-readiness.mjs`, `src/renderer-context.mjs`, `src/graphics-recovery.mjs`, `src/build-stages.mjs` |
| Hidden-era preparation and transition | `src/era-materials.mjs`, `src/era-transition.mjs`, selective phase warm-up in `src/startup-view.mjs`; local readiness, actual GPU completion and cancellation |
| Walking, terrain and collisions | `src/campus-height.mjs`, `src/campus-dem.mjs`, `src/vertical-motion.mjs`, `src/world.mjs`, `src/campus-packs/`, `src/render-cells.mjs` |
| Camera rendering performance | `src/frame-policy.mjs`, `src/manual-look-time.mjs`, `src/frame-budget.mjs`, `src/static-world.mjs`, `src/clip-visibility.mjs` |
| Existing visual direction | `src/afterglow.mjs`, `src/last-light.mjs`, `src/film.mjs`, `src/age.mjs` (preserved) |
| Auto/free flight | `src/campus-tour.mjs` (95s Gate 1 and optional 203s extended route), `src/flight-menu.mjs` (menu), `src/arena-tour.mjs` (legacy 27s route), `src/arena-flight.mjs` (manual movement), `src/tour-weather.mjs` |
| Aerial campus and tools | `src/overview/portal.mjs`, `src/overview/camera.mjs`, `src/overview/gpu-fence.mjs`, `src/overview/model.mjs`, `src/overview/prepared-terrain-texture.mjs`, `src/overview/citc-roof.mjs`, `src/overview/arena-curtains.mjs`, `src/overview/plan.mjs` |
| Place search and auto walk | `src/overview/place-search.mjs`, `plan.mjs`, `navigate.mjs`, `scripts/bake-paths.mjs`, `scripts/qa/auto-walk.mjs` |
| Friend rooms, chat and voice | `src/friends/`, `scripts/serve-campus.mjs`, `scripts/friend-rooms.mjs`, `scripts/qa/friends-benchmark.mjs`, [hosting and privacy](docs/CAMPUS-FRIENDS.md) |
| Shuttle data and UI | `src/overview/bus-schedule-data.mjs` (dated published source data), `bus-schedule.mjs` (MYT/date selection), `bus-schedule-panel.mjs` (view), [official evidence](docs/map-evidence/tarumt-bus-timetable-2026.md) |
| Reference corrections and local fixtures | `src/citc-setback.mjs`, `src/overview/plan.mjs`, `src/overview/perimeter.mjs`, `src/melati.mjs` |
| Live campus | `src/campus-life.mjs`, `src/life-campus-bus.mjs`, `src/campus-cats.mjs` |
| Campus Chaos Phase 1 | `src/sandbox/state.mjs` session and events, `characterAdapter.mjs`, `animationController.mjs`, `guardModel.mjs` rig and fallback, `gate.mjs` Gate 1 fixture, `interaction.mjs` and `hud.css` walking HUD. Integrated in `src/main.mjs`. Tests in `test/sandbox.test.mjs`. |
| Campus Chaos Phase 2 | `src/sandbox/body.mjs` first-person gait, `handModel.mjs` baked running, relaxed, prop and handset grips, `kitModel.mjs` clothing and handheld props, `studentCard.mjs` fictional card illustration, `kit.mjs` and `kit.css` temporary controls, `characterAdapter.mjs` hand sockets, `footprint.mjs` Gate 1 blockers, `src/vertical-motion.mjs` wall sliding. Tests in `test/embodiment.test.mjs`. |
| Campus Chaos V1 · Gate 1 | `src/sandbox/chaos.mjs` coordinates `checkpoint.mjs` entry/guard AI, `escort.mjs` follow camera and grip, `witness.mjs` single-frame JPEG, `voices.mjs` Web Audio, and `phone.mjs` / `phone.css` local Confessions and Wardrobe (I). All actors use CharacterAdapter. Tests in `test/chaos.test.mjs`. |
| Campus Chaos Phase 4 | `src/sandbox/crowd.mjs` handles Gate 1 walkways, sprint impacts and reactions. `lostPhones.mjs` manages dropped items, recovery and bins. `streetProps.mjs` builds the meshes. `crowdCapture.mjs` shares the existing witness camera and local Confessions feed. Tests in `test/crowd.test.mjs`. |
| Teh Ais | `src/sandbox/kit.mjs` selects the bag (2) and starts Drink (3). `drink.mjs` updates the sip and remaining portions. `body.mjs` positions the straw and `kitModel.mjs` animates the fill. See `test/drink.test.mjs`. |
| Campus Chaos Phase 5 | `src/sandbox/phone.mjs` routes the apps. `phoneSystem.mjs` owns simulated ETAs, messages and preferences. `timeMachine.mjs` connects the lock screen to walking and overview lighting. `delivery.mjs` handles orders and catches, with models in `kitModel.mjs`. `gallery.mjs` copies one frame on request and keeps up to 18 photos in memory. Tests in `test/{phone-os,phone-time-machine,delivery,gallery}.test.mjs`. |
| Phone shell | `src/sandbox/phoneShell.mjs` owns the hardware, optional transparent `handOverlayUrl`, gesture routing and wallpaper state. `phoneShell.css`, `phoneHome.css` and `phoneIcons.mjs` style the device, Gate 1 preset previews, Home, dock and search. |
| Student phones | `src/sandbox/campusApps.mjs` / `campusApps.css` provide the launcher and simulated student services. `src/assets/tarcapp.png` is the [TARCApp store crest](https://play.google.com/store/apps/details?id=app.tarc.edu.my). `tarc-services.png` and `confessionhub.png` contain only the icon sprites and avatar from the supplied references. `studentScreen.mjs` draws campus time and simulated attendance, food orders or Tile Dash on a canvas shared by the 3D handset and inspection view. `kit.mjs` exposes View phone (R), `lostPhones.mjs` emits `foundDevice`, and `phone.mjs` handles inspection and Confessions photo enlargement. |
| Verification and packaging | `test/`, `scripts/perf-audit.mjs`, `scripts/perf-browser-profile.cjs`, `scripts/campus-tour-runtime-proof.cjs`, `scripts/extended-production-smoke.cjs`, `scripts/perf-era-profile.cjs`, `scripts/campus-reference-proof.cjs`, `scripts/reflection-pass-census.cjs`, `scripts/pack.mjs`, `play/index.html` |

Use the tested existing terrain and collision interfaces. Changes to an aerial map draft do not mutate the walking world. The offline build is generated, not hand-edited.
