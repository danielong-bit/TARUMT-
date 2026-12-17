import test from "node:test";
import assert from "node:assert/strict";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
const stairs = Array.from({ length: 6 }, (_, i) => ({ id: "step-" + i, x: 0.4 + i * 0.4, z: 0, w: 0.4, d: 2, y: 0.17 * (i + 1) })), landing = { id: "landing", x: 3.02, z: 0, w: 1.24, d: 2, y: 1.02 }, roof = { id: "roof", x: 3.02, z: 0, w: 1.24, d: 2, y: 20 }, wall = { x: 6, z: 0, w: 0.08, d: 5, minY: 0, maxY: 2 }, field = createSupportField({ surfaces: [...stairs, landing, roof] }), walk = createVerticalMover({ field, colliders: [wall] }), place = (x, z, id) => {
 const p = {}; return assert(walk.place(p, { x, z, id })), p;
}; test("physical treads ascend and descend in both directions without skipping or changing x/z on placement", () => {
 const p = place(-0.5, 0, "ground"), trace = []; for (let i = 0; i < 36; i++)
  walk.move(p, 0.1, 0), trace.push(p.y);
 assert.equal(p.supportId, "landing"), assert.equal(p.y, 1.02), assert(trace.every((v, i) => i === 0 || v >= trace[i - 1] && v - trace[i - 1] < 0.18)), assert.deepEqual([...new Set(trace)].map((v) => Math.round(v * 100)), [0, 17, 34, 51, 68, 85, 102]);
 for (let i = 0; i < 36; i++) walk.move(p, -0.1, 0); assert.equal(p.supportId, "ground"), assert(Math.abs(p.x + 0.5) < 1e-8);
}), test("floor choice is explicit and a high edge does not teleport to ground", () => {
 const p = place(3, 0, "roof");
 walk.move(p, 6, 0), assert.equal(p.y, 20), assert.equal(p.supportId, "roof"), assert(p.x < 3.65), assert(walk.place(p, { x: 3, z: 0, id: "landing" })), assert.equal(p.y, 1.02); const prev = { ...p };
 assert(!walk.place(p, { x: 3, z: 0, id: "roof", y: 0 })), assert.deepEqual(p, prev), assert(!walk.place(p, { x: 6, z: 0, id: "ground" })), assert.deepEqual(p, prev);
}), test("ramps change continuously and both vertical and legacy walls are honored", () => {
 const f = createSupportField({ ground: () => null, surfaces: [{ id: "ramp", x: 0, z: 0, w: 5, d: 2, y: 0.5, slopeX: 0.2 }] }), m = createVerticalMover({ field: f, colliders: [{ x: 1, z: 0, w: 0.1, d: 2, minY: 2.1, maxY: 3 }] }), p = {};
 assert(m.place(p, { x: -2, z: 0, id: "ramp" })), m.move(p, 4, 0), assert(p.x < 1 && p.y < 0.7), p.bodyHeight = 1.2, m.move(p, 2, 0), assert(p.x > 1.5 && p.y > 0.8 && p.y < 1.01);
 const n = createVerticalMover({ field: f, colliders: [{ x: 1, z: 0, w: 0.1, d: 2 }] }); assert(n.place(p, { x: -2, z: 0, id: "ramp" })), n.move(p, 4, 0), assert(p.x < 1);
}), test("invalid data fails closed; negative steps, uneven ground and deterministic replay", () => {
 assert.throws(() => createSupportField({ surfaces: [stairs[0], stairs[0]] }), /duplicate/), assert.throws(() => createVerticalMover({ field, colliders: [{ x: 0, z: 0, w: 1, d: 1, minY: 2, maxY: 1 }] }), /range/);
 const ground = (x, z) => -0.035 * x + 0.065 * z, m = createVerticalMover({ field: createSupportField({ ground }), colliders: [] }), a = {}, b = {};
 for (const p of [a, b]) assert(m.place(p, { x: 4, z: 0 }));
 for (let i = 0; i < 1e3; i++) { const dx = Math.sin(i * 0.33) * 0.036, dz = Math.cos(i * 0.56) * 0.047; for (const p of [a, b]) m.move(p, dx, dz); }
 assert.deepEqual(a, b), assert(Math.abs(a.y - ground(a.x, a.z)) < 1e-12); const before = { ...a }; m.move(a, NaN, 1), m.move(a, 1 / 0, 1), m.move(a, 1e9, 1), assert.deepEqual(a, before);
}), test("a steep impassable hill face is not a climbable stair", () => {
 const m = createVerticalMover({ field: createSupportField({ ground: (x) => x > 0 ? x * 1.8 : 0 }) }), p = {};
 assert(m.place(p, { x: -1, z: 0, id: "ground" })), m.move(p, 3, 0), assert(p.x <= 0.1 && p.y <= 0.17);
}), test("steep continuous support is allowed only for an explicitly authored flight", () => {
 const f = { id: "flight", x: 0, z: 0, w: 2, d: 4, y: 2, slopeZ: 0.95 }; for (const stair of [!1, !0]) {
  const m = createVerticalMover({ field: createSupportField({ ground: () => null, surfaces: [{ ...f, stair }] }) }), p = {};
  assert(m.place(p, { x: 0, z: -1.9, id: "flight" })), m.move(p, 0, 3.8), assert.equal(p.z > 1.5, stair);
 }
});
