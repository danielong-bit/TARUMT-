import test from "node:test";
import assert from "node:assert/strict";
import { createGradeField } from "../src/grade-field.mjs";
test("banded grading preserves rotated pads and overlap priority on both sides of each seam", () => {
 for (let i = -18; i <= 18; i++) {
  const x = i * 32, high = { id: "high", x: x - 2, z: 0, w: 3, d: 14, yaw: Math.PI / 2, feather: 3, y: 8 }, low = { id: "low", x: x + 2, z: 0, w: 6, d: 3, feather: 2, y: 2 }, a = createGradeField({ pads: [high, low] }), b = createGradeField({ pads: [low, high] });
  for (const dx of [-1e-6, 0, 1e-6])
   assert.equal(a.profile(x + dx, 0), 2), assert.equal(b.profile(x + dx, 0), 8);
  assert(a.profile(x + 6, 0) > 2 && a.profile(x + 6, 0) < 8), assert.equal(a.profile(x - 6, 0), 8);
 }
}), test("very distant or very broad pads remain visible without allocating world-sized arrays", () => {
 const g = createGradeField({ pads: [ { id: "huge", x: 12, z: -12, w: 2e8, d: 12, y: 6 }, { id: "west", x: -2e8, z: 0, w: 16, d: 32, y: 3 }, { id: "east", x: 2e8, z: 0, w: 16, d: 32, y: -2 } ] });
 for (const x of [-9e7, -513, 0, 512, 9e7]) assert.equal(g.profile(x, -12), 6);
 assert.equal(g.profile(-2e8, 0), 3), assert.equal(g.profile(2e8, 0), -2), assert.equal(g.profile(4e8, 0), 0), assert.equal(g.profile(NaN, 0), 0);
});
