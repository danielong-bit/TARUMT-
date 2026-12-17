import test from "node:test";
import assert from "node:assert/strict";
import { campusPositionSound } from "../src/campus-listener.mjs";
const hear = (x, z, era = 0) => campusPositionSound(x, z, 0, era, -280, 88);
test("Heritage Kitchen: listening under the green canopy, tiled porch and dining ceiling differs from the open tree court", () => {
 for (const era of [0, 1]) {
  for (const [x, z, surface, rain] of [
   [77.42, -81.77, "tile", !1], [77.42, -88.8, "tile", !1], [77.42, -74.54, "concrete", !1], [77.42, -76.02, "concrete", !1], [72.51, -76.02, "roofed-concrete", !0],
   [74.48, -72.02, "roofed-concrete", !0], [78.83, -74.54, "roofed-concrete", !0], [80.57, -74.54, "tile", !0], [83.66, -74.54, "tile", !0], [83.66, -69.97, "tile", !0], [83.66, -78.18, "tile", !0]
  ]) {
   const s = hear(x, z, era);
   assert.equal(s.surface, surface, JSON.stringify({ x, z, era, s })), assert(rain ? s.roof > 0.8 : s.roof < 0.05, JSON.stringify({ x, z, era, s })), assert.equal(s.train, 0), assert.equal(s.bayu, 0);
  }
  let prev = 0; for (let i = 0; i <= 120; i++) { const r = hear(77.42 + 2.4 * i / 120, -74.54, era).roof; assert(r >= prev && r - prev < 0.04, "The hood should fade in: " + [i, prev, r]), prev = r; }
  assert.equal(prev, 1);
 }
});
