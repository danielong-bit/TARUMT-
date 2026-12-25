# Player transport / Gate 1 clearance review (2026-12-26)

Base: GitHub `main` at `98f5ac8622ef1cc833e932b02482c30d21c4c260` (visitor reporting and owner dashboard update). This is a source review checkpoint, not a deployment or a change to the official shuttle timetable. The scripted local Bay 2 circuit and the photo-reference coach shell, glazing, wheel arches, furnishings, livery, route and wheel contact calculations are retained.

## Problem and changes

- **Boarding was easy to miss.** The first stop was 14.5 s only if student loading was enabled, later stops 5.5 s. With doors opening and closing, the usable window was shorter. Every ordinary stop now lasts 18 simulation seconds. From the Bay 2 kerb the player can request boarding (`U` or touch/click); the requested visit holds for a bounded total of 30 s, with smooth reopening if requested while closing. A player already boarding receives enough hold time to finish, and the wheels do not roll with open doors. A request never teleports the bus or changes its route. The request is simulated game interaction, not a real TAR UMT service booking.
- **Clipping through the body.** The coach used yielding traffic logic but ordinary walking did not query its live footprint. Manual and guided ground movement now use a circle-vs-oriented-body clearance check at each existing swept movement increment. The dynamic guard is not included in the immutable route/baking collider list. The scripted door/step/aisle camera path is intentionally separate, so regular walking cannot enter by clipping through a wall. Upper floors, hidden/future-era coaches, static geometry probes, and authorized passenger cameras retain normal behavior.
- **Clipping through a boarding rider.** The old 4.35 s queue offset could release the player while the second NPC still occupied the single aisle. The player waits until the last scripted boarding passenger has cleared the path and settled, plus a 0.35 s margin. The visible prompt distinguishes boarding queue from moving boarding. The usual seated camera positions and seat selection remain unchanged.
- The bus clock no longer silently runs through startup preparation or pause screens; the boarding hotkey does not hijack modified browser shortcuts, editable controls, guide, reports or dialogues. It is offered only when its control is usable.
- **Gate 1 legacy car props.** Removed the two non-registered display compacts from the first-person Gate/Arena approaches, at game positions `(-28.7504, 32.132)` and `(-13.67, 46.50)` (high-relief model), including the equivalent low-relief placement and their one shared collider each. These were legacy scenery props, not verified occupied parking bays. Both Present and After display meshes are removed to avoid invisible blockers or walk-through props during era switching. All other car/coach producers, registered lots, parking rows, guard post, railings, paving and original kerbs remain. No overview changes.

## Road verification / evidence boundary

The existing route is 173.439 game metres. Sampling the *model* campus profile at 0.5 m intervals found a maximum one-metre grade of 15.6% (coach, around `(-115.98,65.79)`) and 11.8% (public traffic line, around `(129.78,109.63)`), with maximum absolute three-point height difference 0.016 m and 0.015 m, respectively. This does not establish surveyed real-road dimensions; it indicates no numerical hard step on these model centerlines. Existing four-tyre emitted-mesh contact regressions and road crossfall checks remain. No speculative flattening of genuine slopes or fabricated new terrain evidence. See prior [`VEHICLE-SPACE-AUDIT-2026-12-22.md`](./VEHICLE-SPACE-AUDIT-2026-12-22.md) for original static-vehicle and coach route evidence. Historic CSV outputs in that report are unchanged historical measurements.

New tests verify bounded dwell across repeated stops, sustained door hold, re-opening without a snap, NPC aisle handoff, walking collision at the moving and stationary bus, hidden-era clearance and absence of the two props without flattening the kerb. Existing vehicle-space, full/lite tyre contact, road grounding and route tests continue to apply; only expected counts of intentionally removed vehicles change (73 old static road actors plus 43 registered lot actors, down from 75+43).

Reproduction:

```sh
npm ci
node --test --test-concurrency=2 test/life-campus-bus.test.mjs test/gate-arena-car-contact.test.mjs test/vehicle-space-audit.test.mjs test/campus-vehicle-grounding.test.mjs test/moving-vehicle-contact.test.mjs test/vertical-motion.test.mjs
npm run build && npm run pack
# Browser proof requires the private QA-mode helpers. Never distribute this build.
TAR_QA=1 npm run build && npm run pack
CHROMIUM_PATH=/path/to/chromium PROOF_DIR=/tmp/bus-proof node scripts/bus-ride-regression.cjs release/TAR-UMT-The-Campus-After.html
# Restore production mode after the proof:
npm run build && npm run pack
```

Source-only review; rebuild the downloadable HTML after combining all sprint branches. Do not assume the repository's existing packed/play HTML includes this checkpoint until it is rebuilt and verified.

## Checkpoint verification

- Final targeted run: 41 passed, 0 failed, both geometry tiers; elapsed 267.4 s on the shared CPU.
- Production build and offline pack succeeded: 19,752,819 bytes; SHA-256 `45aae4e1a12099f0702f252df344fdc905e67912be3dc614328bf2c1f48239cc`.
- Separate QA build compiled and packed, with `TAR_QA=1` (19,762,559 bytes; SHA-256 `82a72facc26189a201f30f8bcdc346de722d5553e92f0c6782fdb9eff31a5229`). The initial smoke was incorrectly pointed at the production pack, whose QA helpers are intentionally absent; that timeout is not a gameplay result. QA browser proof must be run against the separate QA artifact as shown above.
- Actual **offline Chromium 158 QA ride passed** at 480×300 with software ANGLE/SwiftShader, reduced motion and Lite mode. The existing QA helper accelerated only simulation time; real DOM boarding/exit controls, live ground mover, decoded NPC models and normal renderer steps were exercised. The boarding request was accepted, the open door was at 0.821 with zero speed and a 30 s held stop. The flank movement was blocked at −1.494 game metres (1.17 coach half-width + 0.31 player radius plus step granularity). `Ctrl/Meta/Alt/Shift+U` were untouched. Player support changed to `campus-bus-passenger`, the queue and aisle completed, the bus rolled at 2.029 units/s with closed doors, and exit at the following stop restored exactly `(-78.8, 72.2)` on `ground`. No page errors or external requests. See [actual browser proof JSON](qa/SPRINT-BUS-2026-12-26.json).
- At 800×500 the browser reached the open-door UI and then the Chromium target crashed during screenshot readback on the shared software-GPU computer. The successful 480×300 run kept renderer steps enabled but omitted screenshots; it is a functional browser proof, not a claim of high-resolution screenshot parity or native FPS. Re-run the same harness with `BUS_WIDTH=480 BUS_HEIGHT=300` and no `PROOF_DIR` for lower-resource browser validation. Production HTML was restored after building the separate QA artifact, and contains no `window.__campus`/`busStep` QA helpers.
