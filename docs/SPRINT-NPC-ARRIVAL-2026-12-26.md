# First-frame pedestrian clearance at campus arrivals

## Reproduced defect and scope

The named Rimba ground player arrival `(-113.1,15.25)` lies only **0.314006 game units** in plan from the actual ambient `Rimba walk` route terminus `(-113.05,14.94)`. Both have emitted Rimba support datum `y=-0.8815239745816175`. The previous guide journey validated static support and the first walking stride, not the live pedestrians. Ordinary ambient students already perform visible, support-checked lateral yielding; on a newly entered district or named jump, that gradual reaction cannot clear a body before the first displayed frame.

An isolated source fixture builds the existing actual world/Rimba emitter and graded support/collision mover, uses its authored route and actual `createGuideTravel` jump, advances the real campus-life lifecycle at 50 ms from a remote player until the walker pauses at the terminus, and then performs the jump. With the original implementation the first 50 ms frame rendered a walker **0.371506** game units from the player (under the existing player radius .31 + queue pedestrian radius .34). After 250 ms it was .659 and after further sidesteps eventually cleared. This is a real transient placement conflict, not a persistent static stair/wall defect. The fixed version starts at **0.751006** in this same fixture; the new regression for an already-visible walker and explicit guide arrival uses 16 ms and observes **0.775156**, same player pose, same graded support and actual legal actor position.

The same static X/Z proximity screen across existing authored routes and named guide options flags other potential cases: Gate 7 (0), Sports Complex (0), Gate 2 (0), Bus Bay 2 (.6), CPUS (.13), and Rimba (.314). These distances are **potential proximity only**, not claims that every stop has an actual same-floor actor at all times: schedule, preflight support and live phase still matter. The fix is scoped to live admission rather than hardcoding an offset at any of these landmarks.

## Narrow fix

- An exceptional arrival is marked only at the existing production `onArrive`/teleport entrypoint. A newly scheduled/not-previously-visible actor also gets the admission check.
- If a walking actor would first appear within .72 horizontal game units and 1.3 vertical game units, perform a bounded sequence of the **existing** local support-aware yielding steps to reserve space before displaying it, no more than the existing 1.15 route-anchor offset. No player position, guide pose, terrain/collision support, route clock, schedule or nominal route is changed. The reservation is instantaneous only across first admission/explicit camera travel.
- If no valid sidestep exists, defer that overlapping admission until space opens; keep the physical station/route position and never invent a path through solids. Ordinary approach to an already visible walker still uses the original gradual yield, never near-distance hiding. This is not a rewrite of intentionally noncolliding ambient pedestrian travel; ordinary close pursuit can still come near a body.
- Fixed study/lunch/wait stations do not move seats/props. A too-close exceptional/new arrival defers display until the player backs clear; same actor ID and same position return. The existing queue swept movement guard remains unchanged, with the exceptional arrival clearance now applied before display. Service worker routine is not moved, paused or hidden by this change.

## Proof and guards

`test/npc-arrival-space.test.mjs`: five tests including real Rimba arrival, existing visible/ordinary approach, newly appearing moving actor, blocked pocket and elevated separation, fixed story identity and return, actual Yum Yum queue admission at .68/.9 offsets and unchanged two visible prep workers.

Focused regression command: **63/63 passed, exit 0**.

```
node --test --test-concurrency=1 test/campus-life.test.mjs test/campus-life-performance.test.mjs test/life-student-social.test.mjs test/campus-story.test.mjs test/life-student-activities.test.mjs test/yum-service-life.test.mjs test/rimba-south.test.mjs test/guide-travel.test.mjs test/yum-rimba-continuity.test.mjs test/npc-arrival-space.test.mjs
```

The standalone packed QA runtime proof `scripts/qa/npc-arrival-runtime.cjs` is for the original game renderer and real guide button (not a source animation mock). Use a QA-only packed file with `NODE_PATH=...`, `CHROMIUM_PATH=...`, `NPC_BASELINE=1` for the old expected overlap and default for post-fix; `NPC_SCAN_NO_RENDER=1` optionally skips intermediate graphics draws during the bounded real NPC clock scan and restores the actual renderer before guide-click and captured frame. `NPC_SHOT=1` saves actual game pixels. It waits for a real scheduled Rimba walker without injecting a custom actor; QA staging merely places the player safely outside the yielding radius. The actual packaged validation is a separate integration gate.
