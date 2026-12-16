# Block SE · Interior Architecture (archival study)

**Scope.** Reinterpret the dated photos as a walkable upper studio, without changing the SE004 map stop, SE006 workshop, breezeway or SA approach. Not an architectural survey or wayfinding aid. No external photos, plans, video, fonts or downloads are used by the game.

## What is supported

- TAR UMT School of Architecture, [2023/24 external-examiner gallery, Facilities & Resources](https://sites.google.com/tarc.edu.my/2024ridexternalexaminervisit/facilities-resources), sections **Interior Architecture Studios** and **Interior Architecture Resource / Materials Room**. The text describes two SE108 studios for studio learning, tutorials and teaching, with a central SE108A room for building-finish samples, discussion and briefings. The [2022/23 gallery](https://sites.google.com/tarc.edu.my/tarumt-iaexternalexaminervisit/facilities-resources) documents the same programme; this is historical, overlapping evidence, not two contemporary surveys.
- Original gallery photographs, EXIF DateTimeOriginal (no timezone implied): **2021-10-28 13:36:39** SE and SF, showing the exposed pale stair beside the passage and shaded façade. **2021-11-03 12:46:31** SE108, showing the dark ceiling, narrow strip lights, projection screen, arched joinery study, divided pale worktables, rolling chairs, louvres, window bench and pin-up. **2021-11-03 13:00:06** SE108A, showing the timber sample display, finish cards, slender panes beside a light door and dark tablet-arm chairs.
- The two teaching bays and intervening materials room are supported. The floor assignment, landing cut, corridor, silhouette of the openings, number and positioning of doors, interpretation of plan, desk and chair counts, grading, colour treatment, signs and both timelines are **game design**, not certified current arrangements. No floor plan was relied upon. This evidence identifies **SE**, not the Casuarina Café block (SC). The fictional Aftermath has no live strip lighting, a water stain and loose paper.

## Fit in the playable scene

Enable only with the native height field, support callback and `api.seStudios = true`. Otherwise the previous sealed upper floor and intact guard remain. The module temporarily limits only the original lower exhibition blockers in Y; their X/Z and rotation remain unchanged. Original SE ground and all 19 modeled stair treads remain. The balcony reaches +3.715 m relative to this game pad. A 63 mm step joins it to +3.778 m finished level through the opening between the two retained guard segments. Neither these dimensions nor the area enclosed by the rooms are real building measurements.

Use `seStudioCaption(player.supportId)` before looking up X/Z zones; do not add these rooms as unbounded 2-D zones. Wrap the ordinary positional sound result with `seStudioSound(player.supportId, sound)` so the upper tile/covered room and concrete steps do not override the lower gallery. The optional native guide entry uses the existing SE004 stop and is enabled **only** when `field.ids.includes('east-se108-left')`.

| Game arrival / eye-height angle | supportId | x | z | yaw | pitch |
| --- | --- | ---: | ---: | ---: | ---: |
| SE108 · Studio (named map entry) | east-se108-left | 331.77288 | -37.26768 | .843 | -.087 |
| SE108A · Sample board (inspection) | east-se108a | 333.95244 | -40.20092 | -2.47625 | -.10 |

The map entry must pass the actual guide's 0.31 m collar and 0.80 m step away/return. No guide jump is needed to reach the rooms. Starting at the existing SE004 landing zone, follow these **game-only** X/Z samples in order and then in reverse:

```text
336.83184 -30.91641    336.69871 -31.79134    346.83208 -33.33321
346.57861 -34.99904    345.91624 -34.89826    345.10557 -34.77491
339.86587 -33.97764    336.64099 -33.48695    336.29020 -35.79242
332.09449 -35.15400    331.52948 -38.86726    335.52945 -39.47589
339.52941 -40.08452    340.09441 -36.37126    336.29020 -35.79242
```

## Offline verification

Run `node --test test/se-studios.test.mjs` after installing locked dependencies. It checks low/full collision parity, standing/crouching, different strides, off-centre climbs, reverse movement, both room loops, prior ground and SA routes, rejected landings, the optional guide pose, both timelines against graded triangle surfaces and positional sound, and a 10 cm connected standing grid. The upper support tolerance is 11 mm; lower pre-existing ground paving has its own 136 mm allowance. The tests do not claim that ground slabs are flush, that every continuum point was sampled, or that the scene has been GPU-profiled.

The studio geometry uses five static mesh groups (three common, one Present and one Aftermath), an original 288 × 80 RGBA finish chart and the shared sign atlas. No per-frame prop traversal is required. This isolated test budget counts infill instances and custom SC/SE geometry, both eras combined; it excludes unrelated routes, terrain and browser-only label quads.
