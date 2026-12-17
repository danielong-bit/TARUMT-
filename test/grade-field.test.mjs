import test from "node:test";
import assert from "node:assert/strict";
import { createGridHeight, createGradeField } from "../src/grade-field.mjs";
test("grid interpolation preserves anchors and fails closed outside", () => {
 const h = createGridHeight({ x0: -1, z0: -1, stepX: 2, stepZ: 2, nx: 2, nz: 2, values: [4, 8, 12, 16], outside: 2 });
 assert.equal(h(-1, -1), 4), assert.equal(h(1, 1), 16), assert.equal(h(0, 0), 10), assert.equal(h(2, 0), 2), assert.throws(() => createGridHeight({ x0: 0, z0: 0, stepX: 2, stepZ: 2, nx: 2, nz: 2, values: [1 / 0, 1, 2, 3] }));
}), test("site pad is flat, pad edges blend continuously, cut can create a real hole", () => {
 const f = createGradeField({
  base: (x, z) => 3 + 0.1 * x - 0.2 * z, datum: { x: 0, z: 0 }, pads: [{ id: "hall", x: 10, z: 5, w: 6, d: 4, y: 1.5, feather: 4 }],
  localCuts: [{ id: "stairwell", x: 10, z: 5, w: 2, d: 2, feather: 0.5, delta: null }]
 });
 assert.equal(f.padLevel("hall"), 1.5), assert.equal(f.profile(12.8, 5.8), 1.5), assert.equal(f.footing(10, 5), null), assert.equal(f.footing(11.1, 5), 1.5), assert(Math.abs(f.footing(17, 5) - 0.7) < 1e-9);
 let prev = 1.5; for (let x = 13; x < 17; x += 0.05) { const v = f.profile(x, 5); assert(Math.abs(v - prev) < 0.08), prev = v; }
}), test("neighbor pad blend never bleeds across actual level building footprint", () => {
 const g = createGradeField({ base: () => 0, pads: [{ id: "a", x: 0, z: 0, w: 10, d: 10, y: 3, feather: 6 }, { id: "b", x: 13, z: 0, w: 8, d: 10, y: 1, feather: 8 }] });
 assert.equal(g.profile(4.999, 1), 3), assert.equal(g.profile(9.001, 1), 1), assert(Math.abs(g.profile(5.001, 1) - 3) < 9e-3), assert(Math.abs(g.profile(8.999, 1) - 1) < 9e-3);
});
