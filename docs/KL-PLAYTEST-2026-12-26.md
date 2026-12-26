# KL campus playtest · 26 December 2026

Baseline `f6fec30`. The public game is the single file `play/index.html`. Launch the private Worker separately for Owner Studio. The packaged game has no access to that editor.

## Places to check

- Walk through Gate 1 and look along the orange Arena sign. The one-way lane, boundary and crossing gaps share a plan with the aerial map. The overview simplifies the final bend. The first-person paving connects to the larger portico and the Wangsa Maju shelter. Across the 35 m approach to the bend, the largest calculated left-to-right height difference is 5.19 cm.
- Enter Yum Yum under the Open Day display. Walk through the Mini Mart door, turn between the checkout and shelves, and return to the stalls. The shop fit-out is an interpretation. We kept the dining footprint for the reasons in [the Block L evidence notes](YUM-YUM-SERVICE-LIFE-2026-12-26.md). The stall staff serve food and waiting students have distinct poses. The existing skinned finger joints now follow walking and conversation gestures.
- Open **More → Campus shuttle timetable → Start at Bus Stop 2** with Living campus enabled. The game loop and published timetable are separate. Approaching the platform extends a normal 18-second stop to 30 seconds total, once per visit. Use **U** or tap to board when the door is ready, **V** to change seats and **U** to alight at the stop. The sound cue respects ambience, mute and volume.
- With First Lunch enabled, press **J** or tap the objective to preview the Library or Yum Yum. The map waits for confirmation before moving the player.
- In the private build, start at **/admin** or use **Studio** while walking. Open a report, select a nearby model, edit and return. Inbox filters, the selected report and undo history should survive the trip.

## Model checks

| Per rendering tier | Lite | Full |
| --- | ---: | ---: |
| Guided routes, each walked both ways on three lines | 59 | 59 |
| Position checks | 337,404 | 337,404 |
| Blocked moves | 0 | 0 |
| Paired pavement and terrain samples | 166,464 | 166,460 |
| Soil above the pavement by more than 1 mm | 0 | 0 |
| DTAR bank pairs with terrain through the road | 0 / 436 | 0 / 436 |
| Largest absolute DTAR sole-to-road difference | 8.16 mm or less | 8.16 mm or less |
| Court perimeter gaps or burial over 3 cm | 0 / 1,030 | 0 / 1,030 |
| Sampled foundations with open air underneath | 0 / 11 | 0 / 11 |
| Parked vehicle contacts outside ±3 cm | 0 / 440 | 0 / 440 |
| Shuttle wheel contacts outside ±3 cm | 0 / 1,612 | 0 / 1,612 |
| Static collider intersections along shuttle sweep | 0 / 1,388 | 0 / 1,388 |

The route replay exports the actual registered geometry from each QA scene. Run `node scripts/qa/campus-walk-replay.mjs lite lite-inventory.json walk-lite.json` with the matching `gradeSeamInputs()` export, then repeat with `full` and its own inventory. The mover takes steps no longer than 9 cm along the route, at its centre and 30 cm either side. Failed traversals stop at the first obstruction. Terrain comparisons only apply where both meshes exist. The foundation sample includes M, N, V, DK A, P, DK B, Club House and Towers 1–4.

## Release checks

- `npm test` and `npm run perf:check` cover 941 tests and 22 performance guards. The seven new test files supplement the existing suite.
- `scripts/bus-ride-regression.cjs` ran in both QA tiers. The coach boarding test also sweeps over 4,800 feasible starting positions on a 5 cm grid.
- `scripts/owner-browser-check.mjs` exercised the local Worker with test reports, including reopening during a pending save. The public page separately exercised a visitor report. No live account or real visitor reports were used.
- `scripts/player-ui-flow-check.cjs` checks the packaged public game in Chromium with network access disabled. Mobile results describe simulated viewports. These checks do not establish a frame rate on a physical phone or survey the campus beyond the sampled geometry.
