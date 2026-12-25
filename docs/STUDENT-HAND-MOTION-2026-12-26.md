# Student hand-motion review · 26 December 2026

Baseline: main `98f5ac8622ef1cc833e932b02482c30d21c4c260`.

## What actually caused the stiff hands

The three supplied student GLBs already have complete weighted finger rigs. There is no reason to add new geometry or re-export them:

| Asset | Weighted finger joints | Walk finger rotations before |
| --- | ---: | --- |
| `student-yuri.glb` | 30 | 30 effectively static tracks (maximum observed angular change about 0.04°) |
| `mio.glb` | 30 | 0 tracks |
| `mayu.glb` | 30 | 0 tracks |

All three models have five digits with three phalanges on each hand, including nonzero skin weights on every one of those bones. Their bone orientations are not interchangeable; Yuri's left middle finger also uses the suffix sequence `a → c → b`, not `a → b → c`.

## Change and boundaries

- Generate subtle individually phase-shifted finger flex/release tracks once per decoded asset, deriving an inward-facing flex axis from the real palm and each phalanx's local bind pose.
- Keep authored wrist/arm, leg, root, face, hair, clothing and other tracks unchanged; preserve any authored non-static finger motion.
- Keep the loop smooth. The small added amplitudes distinguish the digits and left/right hands without forcing a closed fist.
- Blend the averaged finger rotations into the existing standing pose; retain the pool's restore/reset protocol. The existing Yuri meal, reading, seated coach passenger and driver pose systems continue to own specialized hand poses.
- Use the already active Three.js mixer: no additional skinned mesh, per-frame rig traversal or new animator. All three original GLB files remain byte-for-byte unchanged.
- No maps, geometry, audio, owner flow, or first-person movement/collision changes in this branch.

## Verification

`node --test test/life-student-fingers.test.mjs test/life-student-model-extra.test.mjs test/life-student-social.test.mjs test/life-student-activities.test.mjs test/campus-life-performance.test.mjs`: **25/25 passed**.

The new real-asset tests verify joint hierarchy and positive vertex weights on each of the 30 phalanges; all three clips acquire 30 animated rotations; loop continuity and bounds; unchanged other tracks/rig transforms; Three.js mixer application; repeated standing-pose restoration; future authored finger animation preservation; missing-rig fallback. Existing meal/utensil, coach lap and wheel, and campus performance tests also pass.

`TAR_QA=1 npm run build`: successful. Standard Vite oversized-chunk warning remains.
