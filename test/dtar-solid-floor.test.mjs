import test from "node:test";
import assert from "node:assert/strict";
import { dtarSupports } from "../src/teaching-courts/dtar-porch.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
const center = [51.34, -24.82], deck = dtarSupports(center), field = createSupportField({ surfaces: deck }), mover = createVerticalMover({ field }), onGround = (x, z, bodyHeight) => {
 const p = { bodyHeight }; return assert(mover.place(p, { x, z, id: "ground" }), "exposed ground is usable"), p;
}; test("DTAR is a solid raised floor, not an underpass", () => {
 for (const s of deck) {
  const stack = field.at(s.x, s.z); assert(stack.some((p) => p.id === s.id)), assert(!stack.some((p) => p.id === "ground"), s.id), assert(!mover.place({}, { x: s.x, z: s.z, id: "ground" }), s.id);
 }
}), test("DTAR side impacts stop at the tall risers; the foot and common aisle still walk both ways", () => {
 const x = center[0] + 8.63; for (const sign of [-1, 1]) for (const edge of [-1, 1]) for (const bodyHeight of [1.18, 1.76]) {
  const z = center[1] + sign * 14.1, p = onGround(x + edge * 2.15, z, bodyHeight);
  mover.move(p, x - p.x, 0), assert.equal(p.supportId, "ground"), assert((p.x - x) * edge > 1.55, "must not pass below a tall tread"), mover.move(p, 0, sign * 1.24), mover.move(p, x - p.x, 0), assert(Math.abs(p.x - x) < 1e-6), mover.move(p, 0, -sign * 15.34), assert.equal(p.supportId, "dtar-hall-floor"), assert(Math.abs(p.z - center[1]) < 1e-6), mover.move(p, 0, sign * 15.34), assert.equal(p.supportId, "ground"), assert(Math.abs(p.z - center[1] - sign * 15.34) < 1e-6);
 }
}), test("DTAR porch sides reject buried feet without blocking the lower landing", () => {
 for (const sign of [-1, 1]) {
  const p = onGround(35.5, center[1] + sign * 14.2, 1.76);
  mover.move(p, 0, -sign * 3), assert((p.z - center[1]) * sign > 12.905), mover.move(p, 32.6 - p.x, 0), mover.move(p, 0, -sign * 2.7), assert.equal(p.supportId, "dtar-porch-lower"), mover.move(p, 9, 0), assert.equal(p.supportId, "dtar-hall-floor");
 }
}), test("a solid slab masks only the raw ground, never another elevated walkway", () => {
 const low = { id: "low", x: 0, z: 0, w: 2, d: 2, y: 0.25, replacesGround: !0 }, high = { id: "high", x: 0, z: 0, w: 4, d: 4, y: 4 }; for (const surfaces of [[low, high], [high, low]]) {
  const f = createSupportField({ surfaces }); assert.deepEqual(f.at(0, 0).map((v) => v.id).sort(), ["high", "low"]), assert.deepEqual(f.at(1.5, 0).map((v) => v.id).sort(), ["ground", "high"]);
  const noBase = createSupportField({ surfaces, ground: () => null }); assert.deepEqual(noBase.at(0, 0).map((v) => v.id).sort(), ["high", "low"]);
 }
});
