# Player and terrain checkpoint — 26 December 2026

Base: `98f5ac8622ef1cc833e932b02482c30d21c4c260`. This is a source review checkpoint, not a deployed release. Main and the previously shipped `play/index.html` are deliberately untouched.

## Player experience

- A compact walking dock retains **all five actions**, including the previously hidden photo action at 320 px. It leaves the sound/menu buttons reachable and keeps help above the touch joystick. The desktop walking menu is also explicitly available; keyboard Escape remains supported.
- The existing story makes the completed conversation topics visible, gives a coherent pending rendezvous state, distinguishes a future plan from a farewell, keeps focus on a visible option when the choice set changes, and shows the objective in the pause settings. No new plot or character identity is invented.
- Saved local volume, mute and optional atmosphere; existing **native Sound** day/night/rain/train recordings are re-used, and only when a player opts in. Quiet traffic and steps are the default. No new music, synth or external audio provider. Unavailable WebAudio or optional clip fetching never blocks entry.

## Floating aerial foundations

The earlier aerial wing generator placed the shell on the terrain height at the centre, extended its underside downward by a fixed 3.2 game units (2.8 for Library), then assumed contact. The actual terrain has a steep slope under four closed wings. A new exact piecewise-linear contact calculation clips the existing Full and Lite ground triangles to each oriented rectangular footprint, finding the real minimum under it. Only when needed, add a muted, footprint-contained retaining plinth. Do **not** change grade, roof silhouette, footprint, floor heights, roads, first-person colliders or owner edits.

| Existing model wing | Maximum previous air gap, Full / Lite (game units) |
|---|---|
| Block X | 2.267 / 2.036 |
| DK E | 2.751 / 2.693 |
| Block V (north wing) | 2.338 / 2.237 |
| Block V (south wing) | 3.717 / 3.560 |

Both tiers now have no positive gap for all 98 closed generic/library aerial wings, using at least 0.12 game units of contact margin; TTSS has a special irregular facade and was not counted in the generic footprint census. Separate Full/Lite tests found 28 intended member bases per tier (TTSS ground members, Library canopy columns and all five bus-bay supports) already seated within 0.03 game units; no unnecessary fill was added. This is not a cadastral or construction measurement. The existing [official TAR UMT map](https://www.tarc.edu.my/files/international/899D9C4E-463D-40D1-A4D4-73FC692BFDE5.pdf#page=26) establishes building identities and footprint arrangement, not actual foundation depth. The [GEDTM30 source](https://portal.opentopography.org/datasetMetadata?otCollectionID=OT.082025.4326.1) is a ~30 m global elevation grid, inadequate to prove fine local terraces and kerbs. Real foundation treatment at X/E/V still requires local slope photos or a surveyed ground datum; no claim that the added plinth exactly matches an unseen wall.

## Verification and limitations

- Baseline main full suite: 885/886. Sole pre-existing fail exercised removed Noon-era fourth weather button `t3`; updated the regression to verify Night is now `t2`, not restore removed functionality.
- Player story, audio and dialogue focused tests: 13/13. Foundation and reference geometry tests: 8/8 (including two extra special-member checks on the integration branch). CSS/DOM fixture: verified five viewport sizes (320×675, 360×780, 390×844, 844×390, 1280×720) with all five controls visible, 44 px targets, no overlap with Sound/Menu, story card or touch joystick; settings fit and volume slider is reachable. Run `PLAYWRIGHT_PATH=/path/to/playwright CHROMIUM_PATH=/path/to/chromium node scripts/player-ui-layout-proof.cjs`. This is **not** a full game startup proof.
- QA build and pack of player changes before the foundation patch succeeded, with offline file 20,359,117 bytes; about 0.6 MB larger for optional native sound clips. Do not deploy QA builds.
- Full WebGL browser startup on the baseline crashed in this concurrent cloud environment without a page error; this attempted QA URL also lacked the explicit overview flag, so it is not a valid startup benchmark or a confirmed application bug. Retry sequentially on the integrated release, then complete integrated production build and regression.
