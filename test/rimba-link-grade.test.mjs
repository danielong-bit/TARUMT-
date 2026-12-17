import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { campusGroundHeight as ground, campusProfile as grade, campusSiteHeight, worldV7 } from "../src/campus-height.mjs";
import { createVerticalMover, createSupportField } from "../src/vertical-motion.mjs";
test("Rimba \u2192 B: keep both platform levels and no excessive local slope on the connecting band", () => {
 const north = campusSiteHeight("rimba"), south = campusSiteHeight("block-b"); assert(north - south > 1.3, "keep the original two levels, do not flatten");
 for (const x of [-119.75, -116, -112, -107, -105.75])
  assert(Math.abs(grade(x, 19.1) - north) < 1e-6), assert(Math.abs(grade(x, 23.1) - south) < 1e-6);
 for (let i = 0; i <= 200; i++) for (let j = 0; j <= 80; j++) {
  const x = -123 + i * 0.1, z = 19.1 + j * 0.05, y = grade(x, z), step = 0.01; assert.equal(ground(x, z), y); const slope = Math.hypot(grade(x + step, z) - y, grade(x, z + step) - y) / step;
  assert(slope < 0.7, "invisible barrier in Rimba\u2013B connector: " + [x, z, slope]);
 }
}), test("Rimba \u2192 B: follow real fixture in both directions with stock vertical limits and varied stride lengths", () => {
 const route = JSON.parse(readFileSync(new URL("./block-b-walks.json", import.meta.url), "utf8")).walks.find((v) => v.id === "block-b-rimba-link").points, mover = createVerticalMover({ field: createSupportField({ surfaces: [], ground }), world: worldV7 });
 for (const offset of [-0.26, 0, 0.26]) for (const stride of [0.035, 0.071, 0.13, 0.525]) {
  const path = [...route, ...route.slice(0, -1).reverse()].map(([x, z]) => [x + offset, z]), p = {}; assert(mover.place(p, { x: path[0][0], z: path[0][1], id: "ground" }));
  for (const [x, z] of path.slice(1)) {
   const x0 = p.x, z0 = p.z, n = Math.ceil(Math.hypot(x - x0, z - z0) / stride); for (let i = 1; i <= n; i++) {
    const a = x0 + (x - x0) * i / n, b = z0 + (z - z0) * i / n; mover.move(p, a - p.x, b - p.z), assert(Math.hypot(p.x - a, p.z - b) < 1e-6, "missed stride at " + [a, b]);
   }
  }
 }
});
