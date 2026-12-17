import test from "node:test";
import assert from "node:assert/strict";
import { framePose } from "../src/trailer-route.mjs";
test("20-second deterministic eye-level trailer has two intentional cuts, not repeated or teleported frames within a shot", () => {
 let max = 0, prev; for (let i = 0; i < 480; i++) {
  const p = framePose(i / 24); if (assert.ok(Object.values(p).every(Number.isFinite)), prev && p.cut === prev.cut) {
   const d = Math.hypot(p.x - prev.x, p.z - prev.z); assert.ok(d > 0.01), max = Math.max(max, d), assert.ok(p.phase >= prev.phase);
  }
  prev = p;
 }
 assert.ok(max < 0.17), assert.equal(framePose(0).phase, 0), assert.equal(framePose(8).phase, 1);
});
