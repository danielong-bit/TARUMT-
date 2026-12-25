# Arena concourse render singularity (16th candidate)

The wide actual game screenshot pass identified a conspicuously black/flat near floor at the Arena concourse route checkpoint (campus XZ origin). Targeted actual QA raycasts hit the grade-following Arena terrazzo apron at approximately .826 game units; normal ground support is .7873546 and camera eye is 2.4673546. There was no corresponding height jump or missing physical support. Exact 14th QA diagnostic reproduced it in real normal walking and QA still mode, at the same coordinates: local Lite black/green triangular fragments, local Full black floor. At .001 game-unit offset both tiers show the original texture. Hiding the apron reveals triangular ground/sky gaps at exact camera origin; no-bump and unlit material changes produce flat surfaces without solving the full issue, reversed winding didn't help; broad subdivision restores texture but Lite retains green wedges. [Actual reversible diagnostic](qa/SPRINT-ARENA-ORIGIN-DIAGNOSTIC-2026-12-26.json). The center's 70 planar fan faces share the origin and some edges are 30.5 units; this may contribute, but no physical hardware/driver root cause is claimed.

Instead of changing an approved building, pavement, material, grade, collider or adding thousands of triangles, only when the ground walking render camera is within 0.00001 game units of both XZ=0, bias its X and Z by .001 game units. The actual player coordinate is unchanged. Non-origin, air and bus camera paths are unchanged. A real walk through the point and back returns to exactly the same position/support (max measured drift 1.74×10⁻¹⁸, no rise); actual eye height remains 1.68 above ground. No new geometry or visual quality compromise.

## Actual normal first-person evidence (exact 15th before, exact 16th after)

| Horizontal camera heading | Lite before black % | Full before black % | Lite/Full after |
|---|---:|---:|---:|
| East | 69.3 | 100 | 0 / 0 |
| North | 100 | 100 | 0 / 0 |
| West | 60.8 | 100 | 0 / 0 |
| South | 100 | 100 | 0 / 0 |

Two downward headings already had valid textures and continue to match the corresponding millimetre-offset reference. All six corrected lower-ROI brightness and quantized color counts match same-render-camera reference exactly per tier. Actual 22,528-pixel lower region differs by at most nine pixels across the six Lite comparisons and zero for all six Full comparisons; full-frame differences can occur from changing animation/light elsewhere, and are not claimed byte-identical. The camera position is the same in corrected origin/reference, with actual player XZ still zero at the origin. Nearzero numerical case and ordinary .05 coordinates are separately covered. No page errors. Exact pixel capture SHA256 hashes, actual camera and player coordinates, ray pictures and metrics are recorded.

[Lite before](qa/SPRINT-ARENA-ORIGIN-BEFORE-LITE-2026-12-26.json) · [Lite after](qa/SPRINT-ARENA-ORIGIN-AFTER-LITE-2026-12-26.json) · [Full before](qa/SPRINT-ARENA-ORIGIN-BEFORE-FULL-2026-12-26.json) · [Full after](qa/SPRINT-ARENA-ORIGIN-AFTER-FULL-2026-12-26.json).

Exact app source `59faae239b0ef6c3bcc0ef2c124df5e8f7eaab0f`, local tree `c68142848e6d189e6adb8c97d8abca1542b3a5a5`; [968/968 full regression](qa/SPRINT-FULL-REGRESSION-16-2026-12-26.json). Public 20,401,789 bytes SHA `6d74abe643604d63deab069e5f7bfd777cb79f57d0c11f99bc397aa6aeacf69c`, Owner `48011808bb6dd5683e22b7065225cbd5ffe837aaf09a000c599fa03f53424f72`, QA `04fcf24b75b85819cbd5dc70a260ccc6ba108d2f2e2303ed862b5ba8b381808d`. No main/deployment. This is a localized camera numerical stabilization verified on local actual software WebGL, not a claim about every physical GPU.

Reproduction: `LITE=1 ORIGIN_EXPECT=fixed node scripts/qa/arena-origin-camera-proof.cjs QA.html outdir`, then LITE=0 with configured local Playwright; baseline omits ORIGIN_EXPECT. No QA override is included in the public build.

Exact packaged continuous campus paths re-tested in both tiers, each 11/11 actual checkpoint and 15,141 physical movement increments, no jumps/errors; both formerly defective Arena-concourse checkpoint captures now display original terrazzo tiles at actual reached position XZ≈0. [Lite continuous](qa/SPRINT-ARENA-ORIGIN-CONTINUOUS-LITE-2026-12-26.json) · [Full continuous](qa/SPRINT-ARENA-ORIGIN-CONTINUOUS-FULL-2026-12-26.json). [Expanded production player 11/11](qa/SPRINT-PUBLIC-PLAYER-16-2026-12-26.json), [protected Owner/visitor](qa/SPRINT-OWNER-VISITOR-16-2026-12-26.json), [original Owner keyboard 8/8](qa/SPRINT-OWNER-KEYBOARD-16-2026-12-26.json) and [remaining Owner keyboard 8/8](qa/SPRINT-OWNER-MORE-KEYBOARD-16-2026-12-26.json) passed.
