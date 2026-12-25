# TAR UMT — owner/player optimization sprint (review only)

Start 00:56 MYT 26 Dec; requested cutoff 09:56 MYT. Baseline main `98f5ac8622ef1cc833e932b02482c30d21c4c260`; main, public deployed site and old `play/index.html` remain untouched. Keep public/owner builds separate; never expose the private owner artifact or deploy QA mode.

## Source checkpoint ancestry

| Workstream | Review branch head included | Current proof |
|---|---|---|
| Player UI, settings, story, aerial bases | `c558066022ada12797f0f7d9fbab127af8d8723c` | 26 focused tests; responsive DOM fixture five sizes; root integration improves style order and special-member coverage |
| Owner workspace, report access and continuity | `e1f673d64ec697d84f64b9e6f62a05b5ac93f74b` | 23 focused tests; production Worker fixture reached inbox/search/status/map/edit/undo/mobile; scoped visual follow-up included; owner cold walking handoff reported a loading data-error; experimental preload condition reverted to original main; final actual-module UI fixture passed all seven mobile shortcuts, no page errors. No startup-performance claim. |
| Shuttle, dynamic collision and two Gate 1 display cars | `30ecd44fe5db681f2e5ff01a08520bb0cece8480` | 41 focused tests; production build/pack; actual offline Chromium ride passed boarding, collision, NPC sequencing, next-stop exit, zero page errors |
| Yum Yum food prep, queue and safe passage | `c5e40b97737e5260eeb7040adbc1969cc120ff20` | 32 relevant tests, dialogue and follow-up tests; actual daylight WebGL showed four queue actors, two active staff and diners; latest pose/staff visibility refinement passed 14 focused tests; final integrated visual proof pending |
| Three girls' real hand skeleton animations | `3fa2c4756a8381a3ce77cc9e7cf6cf0208f43529` | 25 focused tests, actual GLTFLoader/WebGL render for all three models; 30 tracks each; full entrypoint pending |

Source merges contained a single conflict at adjacent dialogue tests; both preserved. Player stylesheet loaded after Portal/Owner stylesheet imports, corrected visible touch focus, updated stale weather regression from removed Noon control. The initial main suite ran 885/886; the one stale Night selector recovered in a 7/7 focused rerun. The early integrated full suite was stopped deliberately to avoid concurrent software-WebGL resource starvation; execute a fresh exact final suite once workstream branches stop.

## Remaining gates (do not claim success without proof)

1. Recheck latest main and the five review branch heads; incorporate any verified follow-up changes via non-destructive merges. Verify all files, no private credentials and `git diff --check`.
2. Run complete suite (`node --test --test-concurrency=2 test/*.test.mjs`), then production public and owner builds/pack separately. Only QA artifact gets `TAR_QA=1`.
3. Test actual app player flow (overview, walk at Gate 1, mobile toolbar at 320/390, menu, volume, mute, optional atmosphere, Places, Overview, report, save photo, story, era and tour), real owner fixture (no real user reports), actual bus wait/board/ride/exit, and actual Yum Yum daylight/afterglow. Use sequential software Chromium to avoid prior concurrent resource crashes. Capture truthful proof.
4. Re-run first-person grade/support/contact audit and review any remaining outliers. Existing official schematic and GEDTM30 have limited micro-elevation detail. Do not flatten roads or extend real buildings unsupported by site references. Check visible, collider and vehicle-riding geometry independently.
5. Only then consider additional optional playability / exploration, visual hierarchy or performance improvements, with existing controls and quiet sound defaults preserved. User explicitly wants any new audio generated only with native Sound; never substitute a different synthesis or generator. Preserve offline playable format.

Initial model fingerprint (relative bank ranking, not verified model identity or reasoning mode): 01:00 MYT, GPT-6.3-Astra, 97.5% (918 directly generated numbers). Continue hourly as requested; log results privately in the activity and notify Kai. Final 09:56 MYT verify and report, no further changes after cutoff.

## Road diagnostic pass (mathematical, not yet rendered)

`node scripts/road-grade-screen.mjs` screens 24 authored road centrelines, 6,181 non-pedestrian sample stations around 0.5 game units apart. [Results](qa/SPRINT-ROAD-GRADE-SCREEN-2026-12-26.json) identify four prioritized short transitions, using second differences above 0.055 game units strictly as a **triage heuristic**, not a road-design standard:

| Route | Location (x,z) | Peak adjacent grade | Max second difference |
|---|---|---:|---:|
| East-campus | (360.97,-52.08) | 53.5% | 0.190 |
| Block A drop-off | (-145.52,53.05) | 41.2% | 0.186 |
| SB front | (253.15,-35.11) | 38.6% | 0.079 |
| Arena east | (56.48,-5.30) | 42.4% | 0.070 |

Raw DEM and fitted game profile spot checks distinguish likely cause: the East-campus hotspot's raw macro falls/rises only ~0.037 units over a 6-unit sample interval, whereas the fitted surface changes ~1.13 over the same interval; near the drop-off raw changes ~0.20 but fitted peaks over 1.0; near SB the local fitted change is ~1.14 against raw ~0.43; near Arena the raw rises ~1.06 while the fitted surface descends ~0.92. The prior local pad/terrace blends are candidates, not measured real grades. The bus-loop screen has only 0.007 second difference, so the bus agent did not globally flatten it. Next stage: raycast actual Full/Lite road caps and player/vehicle contact at these locations, compare official map and dated photos of route access, then taper any confirmed artificial seam longitudinally within the existing corridor with fixed endpoints. Preserve building pads, stair thresholds, retaining walls and published geometry. A uniform elevation adjustment cannot solve this.

## 01:32 MYT integrated proof update

All three packs built from the exact application source tree `160a57cb1a34531598487266dfb1e52695b0c84f` (GitHub source commit `1ad2209`). Production public file **20,369,875 bytes**, SHA-256 `d659e5d8baaf755648b007567572a73df9e257844e4c51b4213c2e7d330fe4c5`. Private owner pack 20,395,213 bytes (no QA API); QA-only pack 20,379,615 bytes. Confirmed public pack has neither Owner Studio/editor control strings nor QA hook. The public file is a review build, not the currently deployed site. The source-only GitHub branch intentionally does not replace the old packed release.

[Integrated actual daytime canteen QA proof](qa/SPRINT-YUM-YUM-INTEGRATED-2026-12-26.json) at 640×400 passed: 4 queue customers and 2 staff active on actual Block L slab; the actual WASD approach stopped 0.790 game units away from the queue, S moved back 0.370 units, 2126 hid workers and queues, zero page errors. This functional run was screenshot-free to avoid GPU readback crashes; final visual capture remains separate. The offline pack currently includes Yuri only by existing asset licensing/availability; hosted variants are selected from the existing model pool if authorized URLs load.

No new soundtrack was generated. Existing native Sound clips are optionally selectable, with quiet default. Added focused mock AudioContext verification: the default decodes existing quiet car/step clips only, optional clips load once, master volume and mute work, and disposal closes context (4/4 audio preference tests).

## Complete integrated suite (first run)

`node --test --test-concurrency=2 test/*.test.mjs`: 912 tests, 911 passed, one stale fixture failure. `test/site.test.mjs` still expected the explicitly removed legacy Gate 1 parked display car to be solid (actual result: no invisible obstruction). Corrected only that outdated expectation, preserved every sampled lane assertion, and also checked the second removed car's former location. Re-ran the entire site test file: 4/4 passed. No production source change was needed. Run a fresh full suite on the next final integrated candidate rather than silently claim this first run was all green.

## Actual public production entrance proof (01:35 MYT)

[Public production browser proof](qa/SPRINT-PUBLIC-PLAYER-2026-12-26.json) passed all six stages, with no page errors: offline map startup, Walk from Gate 1, actual 320/390px touch controls (all seven buttons at least 44px), menu/opt-in native ambience/35% volume preference, mute and Places/resume, return to overview. Chromium software renderer took 117.5s for cold startup and 5.7s for the actual walking transition; these are not a hardware or live-site benchmark. The public pack was delivered as an interim playable review artifact. No owner-only or QA pack was shared.

## Actual owner + visitor production acceptance (01:40 MYT)

The protected local Worker with a synthetic owner identity and synthetic reports passed all three stages using the **first integrated** public and owner production packs: private Owner Studio entry, report search/filter, inline status save, locate, switching the shared workspace tools while preserving editor draft/Undo, all seven mobile shortcut bounds, map return; then real owner map-to-first-person transition with the same single navigation/session; then public-only report capture, local save, reopen, and synthetic backend submission. Exit code 0, no page errors. This did not access the real owner login, visitor records or deployed storage. The previous risky owner-only cold preload experiment had already been reverted; original preload works in this actual packaged fixture. Owner displayed in 104.9 seconds under this software renderer only, not a real-GPU benchmark.

## Second-stage player discovery

The dedicated branch `e88700354781af8ec24bd374ee9c474464a3d703` fixed the public route planner's null owner base, puts player actions first, omits unusable offline Admin navigation while retaining private dashboard, and exposes a read-only First Lunch story guide with real progress and existing Library/Yum Yum route targets. 27 focused tests and actual-module UI fixture at 320/390/1280 passed, then 13/13 integrated story/owner/campus-motion tests passed. Actual new public production route test is included in the player browser runner with `PLAYER_DISCOVERY=1`. Does not force a story, change progress, add invented story content, or alter geometry.

## Second-stage road transition correction

Source `06ac11599538464d225c540611751609aea5224b`, see [road transition report](SPRINT-ROAD-TRANSITIONS-2026-12-26.md). Five localized grade transitions were corrected in the already registered motor road corridors after checking actual rendered Full/Lite road caps and official TAR UMT Business Review 2024 road/photos. Existing hills and terrace endpoints retain their role. Peak physical grades: East 52.86→12.75%, East south 49.59→11.47%, Block A 38.83→28.96%, SB 40.80→21.59%, Arena 40.89→12.37%. All 6,181 mathematical stations now have zero original curvature triage flags; 978 actual road-contact rays, walker and vehicle checks passed, 79,341 building-footprint probes across all 99 wings unchanged, no ground pokethrough. Remaining A/SB steepness is not claimed real survey accuracy. No blanket flattening. New focused regression 5/5 and 49/49 neighboring route, vehicle, terrace and foundation tests. A matched real WebGL ground-eye evidence runner is available at `scripts/qa/road-transition-visual.cjs`; use the first and second QA packs and do not confuse render captures with real photography. Integrated exact full suite and current-pack WebGL verification remain gates.

## Second candidate, actual public production browser proof (01:46 MYT)

[Seven production stages passed](qa/SPRINT-PUBLIC-PLAYER-02-2026-12-26.json) from the second application source commit `77be0b6`, exact tree `d93df68e9d058f9a79e1f533652e537504266e91`. New **First Lunch story → production route to Library** passed with 208 m in-game route, Follow route enabled, and unusable offline Admin login absent. Then Gate 1 walking, 320/390 px controls, volume/ambience, mute/Places/resume, and return to overview all passed with zero page errors. All 3 second packs built; public is **20,381,057 bytes**, SHA-256 `6f2afa6ffb117926ac071d6b74600a67a950503cf657ee571d9dacfe151fea4b`, absent owner/QA strings. Owner/private and QA-only packs built separately and remain private/test-only. The previous public pack was delivered; this second candidate should remain review-only until current full regression and browser gates finish.

## Second integrated full regression, 01:51 MYT

**922 / 922 passed, zero failures**, exit code 0, using `node --test --test-concurrency=2 test/*.test.mjs` on the second application source. [Machine-readable result](qa/SPRINT-FULL-REGRESSION-02-2026-12-26.json). This resolves the previous stale removed-car assertion and certifies the second integrated source suite, not the absence of every possible bug. Second packaged owner fixture has passed private inbox/search/inline status, all mobile shortcuts, shared editor/Undo, and same-navigation actual walking transition. The second public visitor stage subsequently passed as well (01:51 MYT): actual report capture, local save/reopen and fixture submission; exit code 0, no page errors. Both integrated production rounds now passed the owner and public report browser flows. No live visitor data was accessed. Second public package passed all seven actual browser stages and is reviewable. Main remains unchanged.

### Hour-two actual renderer recheck (02:07–02:10 MYT)
Re-cloned the exact current review branch and rebuilt both earlier QA packs; the SHA-256s matched the original builds. Five matched pairs of **actual** Lite WebGL ground-eye captures passed (both X/Z and support checked). The two east-road images show the abrupt asphalt ridge and disconnected stripe being replaced with a continuing roadway. Camera absolute Y follows the corrected ground, so eye height relative to ground remains 1.68. This is a gameplay-geometry comparison, not a claim of surveyed road dimensions or photographic realism. See [road visual proof](qa/SPRINT-ROAD-VISUAL-COMPARISON-2026-12-26.json).

The second application also passed the daytime Yum Yum render and real WASD contact/escape test with four queue customers, two visible preparation workers and no queue or workers in 2126. The renderer captures show the actual food counters, queue and worker without an invented exterior expansion. Contact clearance was 0.78958 game units; player backed out 0.36967. Offline character distribution is the existing licensed Yuri model; other authorized models may be used when available. See [Yum Yum visual proof](qa/SPRINT-YUM-YUM-VISUAL-02-2026-12-26.json).

GitHub main subsequently advanced independently to `f5244b2aa9474f4d1b54f74f312410f814ef13d4`, merging the prior player-discovery and road-grade branches. Its application `src/` tree is identical to the second review; review-only regression/proof files remain in this branch. Do not treat the current packed `play/index.html` as the new tested one-file candidate or overwrite the production branch as part of evidence collection.
