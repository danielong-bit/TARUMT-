# DTAR / staircase movement correction (2026-12-26)

## Observed first, no invented real-world height

The second review QA runtime (application source 77be0b6) reproduced a stair
corner problem and a separate approach problem. From actual first-person
ground at (58.413,-10.095), y=4.638670, a move (+.05,-.05) of 0.07071 game
units skipped from ground to south step 4, y=4.970612. The sequential fallback
consumed the normal step limit twice, via step 5: total rise 0.331942 instead
of the stated per-substep limit of 0.235. From actual southern center
(59.97,-9.35), walking north by .06 repeatedly stopped at z=-9.770, y=4.4859:
the lowest existing tread is y=4.845612, a >0.35 lip. The north center
(59.97,-40.29) reached the hall at z=-34.890. None of these are surveyed
dimensions; they are measured in-game. The old synthetic overlapping-pad
counterexample remains documented; sampled current campus pad boundary
ground showed no analogous >.07 jump in the 2 mm edge screen, so there is no
broad grade-field rewrite.

## Narrow corrections

* The diagonal-only commit 8833a2b shares a single original substep ascent/
  descent budget across the fallback axes. Direct movement and per-axis
  collision/continuous slope checks remain intact. A legitimate next substep
  may still step onto the next riser.
* The DTAR south toe is a bounded gameplay-fit correction. Keep all five
  existing side treads, doors, hall, safety collision and grade anchor.
  Insert a 3.1 × 1.55 game-unit paved approach at the modeled stair foot,
  taper the grade with a Hermite span whose lower endpoint and tangent match
  the original verge, and feather it sideways. Existing higher ground is
  never lowered. North blend reaches only the existing lower-tread zone, with a lateral feather into its bordering bank. The
  production road/walk-bed indexes exactly the emitted paver cap triangles;
  there is no separate invisible ramp/collider. The new grade fit is outside
  all motor road footprints with a .3-unit buffer. No building footprint,
  imposed real-world stair count, or parking geometry is changed. This is a
  steep short bank approach for the game, not a measured or claimed
  accessible real-world ramp.

## Evidence and regression gates

Actual second QA inventory: 436 support records, 2,826 colliders, 8 cuts.
Using this inventory plus the current road producer's deterministic
pavement reconstruction (late extra authored caps omitted), the diagonal
screen before the toe correction tested 465,678 distinct XZ points, 604,260
valid support poses and 7,251,120 moves. The old mover had 69 height-budget
violations, max rise .3319424 and max drop .2557173; the shared-budget mover
had NONE, max rise .2350057 and max drop .2548958 including its EPS. Exactly
69 move outcomes changed; zero outcomes inside the prior budget changed.
Five distinct transition pairs included DTAR north/south, Yum east and East
SE. See `docs/qa/SPRINT-DIAGONAL-STAIR-SCREEN-2026-12-26.json`.
85 targeted movement, stair, East, West, Library, DTAR, and Rimba tests passed
against the diagonal-only change.

New south toe source acceptance: 21,792 terrain samples, center slope
0.3271, full paved footprint peak 0.3737, surrounding shoulder peak 0.7481
outside the central paved path, still under the existing 0.8 continuous
movement limit. No overlap with any motor road or 0.3-unit padding.
Full and Lite each verified 2,380 actual source-emitted mover samples,
standing and crouching at five legal lateral offsets, 600 exact visual
paver contacts (error <.003), 910 rendered stair contacts plus ten exact
shared tread edges within mesh/support float tolerance, max single movement
rise/drop 0.18755. All five stairs and hall are visited and return to ground;
original narrower door leaves still block bodies at ±1.05. The existing
West/Library/East physical paths are preserved. These are deterministic
source mesh checks; packaged browser verification is a separate gate.

`scripts/qa/dtar-stair-runtime.cjs` uses the actual packed game's QA-only
mover, traces both centers and two legal side offsets, checks all five
steps and reversible travel; `DTAR_BASELINE=1` expects the original defects.
`DTAR_SHOT=1` adds a ground-eye actual WebGL image. No QA/owner artifact
should be released to players. The dense screen script
`scripts/qa/diagonal-step-screen.mjs` takes the actual QA
`window.__campus.gradeSeamInputs()` JSON and an output path. Optional
`BASELINE_MOVER_MODULE` compares the original mover (save its module beside
its original imports) against current mover on the same grade/scene.

## Integration regression repair

The temporary DTAR refinement rectangles had globally inserted X/Z grid axes
through the unrelated west grounds and pushed remote meshes toward the
terrain budget. In ff7b0c7 the Block L walk failed at
(-58.2981928,6.39): .072041248 gap against .072 limit. The Block V shell
foundation interpolation failed .1252 against .09. The b8b5514 baseline
passed both. Removing these global axes restored the original Block L
worst gap .058595756, minimum rim gap .1269141476, 724 rim and 1,906 walk
samples, exactly the baseline. Full/Lite 11 foundation checks and the new
DTAR paver contacts passed again with unchanged tolerances.

The toe is also applied after (not fed into) the existing road-transition
endpoint fit. Thus the correction cannot propagate into road shoulders
outside the small stair verge. All old road differential checks use the
same independent toe adjustment on both sides, leaving the prior road
transition definition intact. Existing adaptive terrain resolves the toe
without additional global grid lines.

Terrain budget tests: Lite 64,324 vertices / 3,596,474 bytes / peak sampled
interpolation error .04418; Full 93,815 / 6,365,116 bytes / .03855, one draw
with authored cut and uncapped refinement preserved. All original
assertions retained.

Final verification against b8b5514: the no-cut, production adaptive ground
generator has exactly the same position-defined triangles outside the
conservative local envelope X=[52,68], Z=[-17,-2]. Sorted exact Float32 face
sets: **126,494 Lite and 184,852 Full** remote faces, 0 removed or added.
All tested grade samples at 0.8-unit spacing across the 691 × 341-unit
world, excluding that envelope, were identical to baseline (max delta 0).
The local-only change passed 13/13 combined Block L, Full/Lite foundation,
DTAR toe, diagonal, and road transition tests. All 4 terrain budget tests
passed separately. Old 79,341 building-footprint probes, 6,181 motor
stations and 978 Full/Lite rendered-road probes passed again. This is
targeted source/mesh proof, not a claim of packaged or full-suite completion.
