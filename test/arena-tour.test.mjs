import test from "node:test";
import assert from "node:assert/strict";
import { TOUR_DURATION, tourPose } from "../src/arena-tour.mjs";
import { FLIGHT_ROOF as roof, FLIGHT_LANDING as landing } from "../src/arena-flight.mjs";
const from = 21.31735461596404, to = 0; test("whole tour follows the proven high corridor and stays over a known support when low", () => {
 let last = tourPose(0, from, to), visited = /* @__PURE__ */ new Set(); assert.deepEqual([last.x, last.y, last.z], [roof.x, from, roof.z]); for (let i = 1; i <= 2700; i++) {
  const p = tourPose(i / 100, from, to);
    visited.add(p.chapter), p.y < 30.6 && assert(Math.hypot(p.x - roof.x, p.z - roof.z) < 1.65 || Math.hypot(p.x - landing.x, p.z - landing.z) < landing.radius, `outside low columns at ${i / 100}: ${JSON.stringify(p)}`), assert(p.z >= last.z && Math.hypot(p.x - last.x, p.y - last.y, p.z - last.z) < 0.13, "path must not cut or jump"), assert(Math.abs(p.yaw - last.yaw) < 0.013 && Math.abs(p.pitch - last.pitch) < 7e-3, "camera orientation must stay continuous"), last = p;
 }
 assert.deepEqual([...visited], [0, 1, 2, 3]), assert(Math.abs(last.x - landing.x) < 1e-6 && Math.abs(last.z - landing.z) < 1e-6 && last.y === to);
}), test("reduced motion removes banking and preserves the route; bounded endpoints never overshoot", () => {
 assert.deepEqual(tourPose(-10, from, to), tourPose(0, from, to)), assert.deepEqual(tourPose(999, from, to), tourPose(TOUR_DURATION, from, to));
 const normal = tourPose(16, from, to), low = tourPose(16, from, to, !0); assert(normal.roll > 0), assert.deepEqual(low, { ...normal, roll: 0 });
});
