# TAR UMT review handoff — 26 Dec 2026 (Malaysia time)

**Review branch:** `dot/sprint-integrated-20261226`
**Last accepted application:** Sprint 20, `ce8b1b9a74c46a96c58f31b9de5ede6a6ae990bb`
**Public offline HTML:** 20,410,225 bytes, SHA-256 `c40d8b5235a478d75465df2e4e67cba564211f93846697cb577b36d1b03ed45f`.
**Main last read:** `87ceaef35e30335e9143899438070b4ea088e3e4`. The review branch incorporated those independently advanced main changes; main was not overwritten or deployed.

## What to review

- Owner Studio: unified shortcuts/navigation, keyboard focus on Models/Alignment/Explore/Inbox/Stats/Plan/Local reports, context recovery, resilient draft and inbox behavior. Public does not contain private Owner Studio. Tests use a synthetic protected Worker fixture, no live records.
- Player: map search, pause/options, direct Campus Album, local photo capture/download/delete, route planner, opt-in visit journal and First Lunch story. Bus timetable distinguishes published schedule from live simulation; actual shuttle can board/ride/exit with 30-second stop hold and no invisible bus footprint.
- Campus: Gate 1 legacy parked blue/black cars removed in first person; actual live moving cars and ordinary standing students now have scoped contact/escape guards. Yum Yum has active staff, four queue positions, usable aisle and walkable Mini Mart, plus articulated hand gestures. Arena drop-off road, fence and pedestrian openings from latest main integrated. Selected measured game-surface gaps and stair/road seams corrected, no invented survey data.
- Marked Block M–Library stairs: existing red crossbar at z=−46.4 and east/north connection retained. Ten tread runs plus toe now evenly share the existing height. Actual worst up/down .223690→.160054 game units (~28% lower), three lateral offsets each tier and reverse, 2,920 increments each tier. No forced geometry replacement elsewhere.
- Audio: existing authorized native Sound recordings only; optional environment beds stay off by default. Actual gain, menu suspension, mute, settings reload and zero-volume suspension/recovery verified. No new soundtrack generated.
- Rendering: Arena exact-origin floor artifact fixed; conservative student frustum culling and road/grade optimizations measured in local software tests. An optional Lite future tint was rejected because performance evidence was mixed, so the approved visual design remains. No hardware FPS or real battery improvement claim.

## Final exact build evidence

981/981 full source regression. Real public player 11/11; Owner Studio two 8/8 keyboard groups and protected visitor flows; audio lifecycle 11/11; First Lunch 18/18, full bus ride, mobile input and context recovery. [Final exact campus QA](qa/SPRINT-FINAL-CAMPUS-20-2026-12-26.json): 31/31 first-person landmarks and 11/11 continuous checkpoints each Full/Lite, 30,282 increments; 8/8 future poses each; actual two-tier live-car, DTAR, Arena origin, Yum Yum and latest main 4/4 new route corridors each tier (4,740 increments). All those reported checks passed without page errors. The earlier accepted staircase test and actual audio/owner tests also used exact public/QA/owner builds.

All committed evidence and precise source/pack hashes are linked in [the integrated sprint history](SPRINT-INTEGRATED-2026-12-26.md). These tests are scoped actual browser/geometry and software-render evidence; they do not prove absence of every possible bug or survey-grade campus dimensions.

## Use and deployment

Download/open the public self-contained HTML in a desktop Chromium browser for offline play. From this review branch, use `npm ci`, `npm run build`, `npm run pack`. The public pack is separate from private Owner or QA packs; never serve the latter publicly. Do not replace live main or protected production artifacts until the owner reviews and explicitly chooses a promotion. The figures above describe game geometry, not verified real-world engineering measurements.

Additional [final exact public keyboard/photo and owner fixture QA](qa/SPRINT-FINAL-UI-20-2026-12-26.json): actual Album 8/8 (real nonblank walk/map images, download/delete), walking keyboard 7/7, map search 11/11, cover keyboard 9/9. Actual owner modules with synthetic plan/request lifecycle passed draft leave-warning/recovery and inbox stale-request/refresh/mobile-resilience tests. These are separate from the protected actual Owner Studio acceptance above.

[Final paired local production performance comparison](qa/SPRINT-FINAL-MAIN-PROFILE-20-2026-12-26.json) (same 640×400 Lite software renderer, four runs, main/final/final/main, dry-day and wet-night windows) is mixed. Dry moving-view draw-submission midpoint 1.89→1.95/s (+3.2%), wet moving view 2.77→2.60/s (−6.1%), stationary dry .93→.81/s (−12.9%), stationary wet 2.545→2.17/s (−14.7%); overview stationary 3.725→3.85/s and orbit 6.10→6.22/s. Final program counts 199/195 vs main 201/203; all four completed without errors. These are local software-render submission proxies, not display FPS, and the application feature sets differ. There is no claim of universal speedup. The collision, usability and fidelity fixes remain for owner review.
