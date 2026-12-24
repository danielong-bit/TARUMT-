import assert from "node:assert/strict";
import test from "node:test";
import { FLIGHT_ROOF as roof, FLIGHT_LANDING as pad, FLIGHT_HEADING, newFlight, flyStep, stopFlightVelocity, flightInfo } from "../src/arena-flight.mjs";
const start = () => ({ p: { x: roof.x, y: 21.317, z: roof.z }, f: newFlight(21.317) });
function inputs(active, secs, args = {}) {
 const { p, f } = active; for (let i = 0; i < Math.round(secs * 50); i++) flyStep(p, f, {
  dt: 0.02, forward: 0, strafe: 0, up: 0, yaw: FLIGHT_HEADING, open: () => !0, land: (x, z, commit) => (commit && (p.y = 0.11, p.supportId = "ground"), 0.11), ...args
 });
}
test("starts at existing raised roof and cannot walk through the net below the flight ceiling", () => {
 const a = start();
 inputs(a, 1, { forward: 1, up: -1 }), assert.equal(a.p.y, 21.317), assert.equal(a.p.z, roof.z), inputs(a, 2, { up: 1, forward: 1 }), assert(a.p.y >= 30.6), assert(a.p.z > roof.z), assert.equal(a.f.phase, "air");
}), test("whole route is controlled and descent away from the apron stops at cruise floor", () => {
 const a = start(); inputs(a, 1.85, { up: 1 }), inputs(a, 2, { forward: 1 }), inputs(a, 2, { up: -1 }), assert.equal(a.p.y, 30.6), assert.equal(a.f.phase, "air"), assert(a.p.z > 15);
 for (let i = 0; i < 160 && Math.hypot(a.p.x - pad.x, a.p.z - pad.z) > 1; i++) inputs(a, 0.05, { forward: 1 });
 inputs(a, 0.45), assert(Math.hypot(a.p.x - pad.x, a.p.z - pad.z) < pad.radius, JSON.stringify(a.p)), inputs(a, 12, { up: -1 }), assert.equal(a.f.phase, "landed"), assert.equal(a.p.y, 0.11), assert.equal(a.p.supportId, "ground"), assert.match(flightInfo(a.p, a.f, Math.PI), /Landed/);
}), test("bounded swept movement cannot pass a finite blocked cell, and pause drops all velocity", () => {
 const a = start();
 inputs(a, 2, { up: 1 }), inputs(a, 3, { forward: 1, open: (_x, _y, z) => z <= 12 }), assert(a.p.z <= 12 && a.p.z > 11.7), stopFlightVelocity(a.f), assert.deepEqual([a.f.vx, a.f.vy, a.f.vz], [0, 0, 0]);
}), test("a brief early Q buffers only inside a valid touchdown column, never through a denied landing", () => {
 for (const dt of [0.04, 0.02, 0.01]) {
  let simulate = function(allowed) {
   const a = { p: { x: pad.x, y: 30.6, z: pad.z - 1.59 }, f: newFlight(21.317) }, first = { forward: 1, strafe: 0, up: -1, yaw: Math.PI, dt, open: () => !0, land: () => allowed ? 0 : null };
   a.f.vz = 2.25, flyStep(a.p, a.f, first), assert.equal(a.p.y, 30.6, "early Q must not descend outside the zone");
   for (let i = 0; i < Math.ceil(0.08 / dt); i++) flyStep(a.p, a.f, { ...first, up: 0 }); return a;
  }; assert(simulate(!0).p.y < 30.6, "buffered Q was not honored inside a clear pad"), assert.equal(simulate(!1).p.y, 30.6, "denied landing must stay at cruise");
 }
});
