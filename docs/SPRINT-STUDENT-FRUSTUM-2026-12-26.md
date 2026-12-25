# Keep off-camera student geometry out of the draw list, without hiding students

The life-off rain-night diagnostic suggested dynamic scene workload, not a proven cause. Inspecting the actual student pipeline revealed a concrete waste: all skinned student meshes deliberately set `frustumCulled=false` because Three.js cannot safely guess animated bounds. In an actual tenth packed QA Rimba scene this submitted all 60 active student mesh groups (184,308 triangle submissions) even with the camera turned away.

The candidate computes a **conservative envelope from every positively weighted bind-space vertex**, grouped by influencing bone. For attached skinning, each world-space vertex is the non-negative normalized weighted sum of the bones' transformed points. The union of transformed bone-local boxes bounds each live vertex at every pose, with a guard for weight and floating-point error. The renderer's scene hook runs after world matrix updates, refreshes once per outdoor pose, and provides a conservative local sphere with an explicit world-sphere guard to Three's existing per-camera frustum test (including reflection cameras). No screen-facing or distance heuristic, no new hide threshold, no changes to pose/mixer, collision, dialogue, shadow flags, world geometry, or campus life setting. Unsupported geometry, morph positions, detached binds, unexpected clone topology or invalid matrices keep the original fail-open behavior. The coach and other model consumers retain their original rendering path.

## Real packed-campus QA

Same naturally scheduled Rimba actor, same guide arrival and five real camera directions in the original offline tenth QA (SHA `1eb6a1f17905f43f0bad8f5f75c27ebc9b67f7a547871b6f06dbbaa809dcaff9`) and eleventh candidate QA (SHA `43fb7915612275b03c4f3c85620138db73caf927388f5849da70da687cec9e78`). Only the harness toggles mesh cull flags for **the exact same live pose and camera** between actual direct WebGL draws. The original baseline never culled any of the 60 student mesh groups. Candidate: six live actors remain visible to simulation; 60 valid bounds; 130,554 actual vertex checks per direction, **652,770 total, zero outside**.

| Real camera direction | Original/student unculled | Bounded |
|---|---:|---:|
| Face actor | 60 calls / 184,308 triangles | 20 / 61,436 |
| Right | 60 / 184,308 | 30 / 92,154 |
| Away | 60 / 184,308 | 20 / 61,436 |
| Left | 60 / 184,308 | 20 / 61,436 |
| Diagonal | 60 / 184,308 | 20 / 61,436 |

The same-candidate face and away rendered PNGs with culling off/on are **byte-identical**, and the actor IDs/positions are identical across all five baseline and candidate snapshots. Separate cross-package face render differs slightly (1,945 of 144,000 pixels, mean absolute component difference 0.100); the away PNG is identical across packages. Do not confuse cross-run animation/renderer variation with the same-pose toggle proof. The count concerns student-specific draw submissions, not total frame rate. Direct submission milliseconds vary and are not display FPS.

[Before QA](qa/SPRINT-STUDENT-CULL-BEFORE-2026-12-26.json) · [Candidate QA](qa/SPRINT-STUDENT-CULL-AFTER-2026-12-26.json)

## Original three rigs, including posed fingers and activity

Independent local-only actual Chromium WebGL rig fixture loaded all three original supplied GLBs via the game's real `prepareStudentModel` and GLTFLoader, including native textures. For each actual animated pose, every live skinned vertex was transformed and checked against the renderer's world sphere; Yuri included the complete activity rig and social/stand poses, Mio/Mayu real walking/stand/social poses. All three supported the conservative method.

| Rig | Poses | Actual checked vertices | Outside | Face calls/triangles unchanged | Away calls/triangles |
|---|---:|---:|---:|---:|---:|
| Yuri | 30 | 652,770 | 0 | 14 / 37,388 | 14 / 37,388 → 0 |
| Mio | 9 | 771,705 | 0 | 14 / 126,731 | 14 / 126,731 → 0 |
| Mayu | 9 | 385,812 | 0 | 11 / 66,012 | 11 / 66,012 → 0 |

All six same-pose face/away RGBA pixel comparisons were exact (zero differing components); actual 1,810,287 vertex checks, no external requests or page errors. Local one-time envelope prep observations 24.6ms, 357.9ms, 77ms respectively (not a device benchmark); preparation runs at the existing model-load handoff, not for each pose. Only outdoor avatar instances opt in; bus cabin avatars remain unchanged. [Full rig report](qa/SPRINT-STUDENT-SKIN-ENVELOPES-2026-12-26.json). Thirteen focused tests passed, including actual affine bounds, nonuniform parent transforms, other camera visibility, invalid input fail-open and existing route/NPC tests.

Production-level profile and complete public/owner/gameplay acceptance are separate gates. Reproduction: `SKIN_EXPECT=fixed CHROMIUM_PATH=/tmp/chromium node scripts/qa/student-frustum-culling.cjs QA.html outdir`; `CHROMIUM_PATH=/tmp/chromium node scripts/qa/skin-bounds-models.cjs report.json` starts a local-only test server (not the shipped page).

## Controlled production comparison at 05:22 MYT

Exact tenth public baseline `e3d21b7f2fdff13c7c2ca99d0aa5d65a380ad9e13b24d18609af7a95bea7446f` and eleventh candidate public SHA `dacec7af2637e0d3569f69a4903c6c52bc9933ffedbe785d1cf67158d64ad1df`, same local Chromium Lite 640×400 SwiftShader, life on, 10-second stationary/yaw windows, serial fresh contexts base-A/cull-A/cull-B/base-B. All four completed 12/12 stages, zero errors and zero new GL programs during day walking entry.

| Proxy | Tenth A / B | Candidate A / B | Two-sample midpoint |
|---|---:|---:|---:|
| Map uncovered | 56.61 / 49.22 s | 77.82 / 43.99 s | 52.91 → 60.91 s (mixed, slower midpoint) |
| Day walking uncovered after input | 4.61 / 8.12 s | 9.90 / 7.99 s | 6.37 → 8.95 s (mixed, slower midpoint) |
| Dry yaw GL submissions/s | 1.14 / 1.24 | 0.57 / 1.44 | 1.19 → 1.01 (mixed) |
| Wet yaw GL submissions/s | 1.34 / 1.72 | 1.63 / 2.30 | 1.53 → 1.97 (both paired observations higher) |
| Wet yaw GL calls per submission | 455 / 432 | 420 / 427 | 443.5 → 423.5 |
| Overview orbit GL submissions/s | 3.34 / 5.16 | 3.83 / 4.89 | 4.25 → 4.36 (mixed) |

Walking yaw drawing buffers were identical (354×221) in all four. Actor-ready interval after walking geometry was 0.514/0.370s before, 0.681/0.231s after; the very variable geometry, shader preparation and fence timings explain why this small sample cannot establish startup effects or general device performance. Culling itself is proven by exact same-pose vertices/draw/pixel comparisons above. This local wet-night submission observation is encouraging but does not establish physical-device FPS or a universal speedup.

[Comparison and raw values](qa/SPRINT-STUDENT-PROFILE-COMPARISON-2026-12-26.json) · [Base A](qa/SPRINT-STUDENT-PROFILE-BASE-A-2026-12-26.json) · [Cull A](qa/SPRINT-STUDENT-PROFILE-CULL-A-2026-12-26.json) · [Cull B](qa/SPRINT-STUDENT-PROFILE-CULL-B-2026-12-26.json) · [Base B](qa/SPRINT-STUDENT-PROFILE-BASE-B-2026-12-26.json)

## Full tier actual scene confirmation

The same exact eleventh QA file, now at Full tier (480×300 local SwiftShader), passed three real Rimba camera headings. All 60 active student meshes bounded; every one of 391,662 actual transformed skinned vertices was inside the corresponding world sphere. Face/away PNGs are byte-identical when toggling the culling flag at the same pose. Face and away: 60→30 draw calls, 184,308→92,154 triangles. Right: 60→10, 184,308→30,718 triangles. No page errors. [Full tier report](qa/SPRINT-STUDENT-CULL-FULL-2026-12-26.json).
