import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COURT_BENCH, arenaCourtHeight } from "../src/arena-court-grade.mjs";
import { campusProfile as grade, campusGroundHeight, terrainAvailable } from "../src/campus-height.mjs";
import { map } from "../src/world.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
const options = { skip: !terrainAvailable }, { walks } = JSON.parse(readFileSync(new URL("./arena-east-walks.json", import.meta.url), "utf8")), pads = [[841, 662, 12, 24], [882, 664, 14, 23]];
test("Arena east: acrylic, curb, lines, perimeter and sign all use the same physical grade", options, (t) => {
 let samples = 0; for (const [px, pz, w, d] of pads) {
  const [x, z] = map(px, pz); for (let i = 0; i <= 80; i++) for (let j = 0; j <= 120; j++) {
   const a = x + (i / 80 - 0.5) * (w + 1.3), b = z + (j / 120 - 0.5) * (d + 1.3); assert.equal(grade(a, b), COURT_BENCH.y), assert.equal(campusGroundHeight(a, b), COURT_BENCH.y), samples++;
  }
  assert.equal(grade(x, z + d / 2 + 1), COURT_BENCH.y);
 }
 t.diagnostic(samples + " hardcourt contact points");
}), test("Arena east: local blend only, leaving the original hills beyond the court approaches", options, (t) => {
 for (const [x, z] of [[0, 0], [25, 12], [31, -6.4], [61, -24.82], [78.5, 4], [60, 35.1], [34, 41], [34, -15], [90, 18]]) {
  const h = grade(x, z); assert.equal(arenaCourtHeight(x, z, h - 0.171), h - 0.171);
 }
 let highest = 0, where; for (let x = 25.06; x < 78.5; x += 0.17) for (let z = -6.34; z < 35.1; z += 0.17) {
  if (arenaCourtHeight(x, z, -99) === -99) continue; const d = 0.018, slope = Math.hypot(grade(x + d, z) - grade(x - d, z), grade(x, z + d) - grade(x, z - d)) / (2 * d);
  slope > highest && (highest = slope, where = [x, z]);
 }
 t.diagnostic("largest local grade " + highest.toFixed(5) + " at " + where.join(",")), assert(highest < 0.8, "slope exceeds continuous walk threshold: " + highest + " at " + where.join(","));
}), test("Arena east: approaches connect continuously to the footpath, road and central aisle", options, (t) => {
 let n = 0; const m = createVerticalMover({ field: createSupportField({ ground: campusGroundHeight }) }); for (const { id, points } of walks) {
  const p = {}; assert(m.place(p, { x: points[0][0], z: points[0][1], id: "ground" })); for (const route of [points, points.slice().reverse()]) for (let i = 1; i < route.length; i++) {
   const [x, z] = route[i - 1], [u, v] = route[i], count = Math.ceil(Math.hypot(u - x, v - z) / 0.087); for (let j = 1; j <= count; j++) {
    const y = p.y;
    m.move(p, (u - x) / count, (v - z) / count), assert(Math.hypot(p.x - x - (u - x) * j / count, p.z - z - (v - z) * j / count) < 1e-5, id + " segment " + i), assert(Math.abs(p.y - y) < 0.071), n++;
   }
  }
 }
 t.diagnostic(n + " two-way approach steps using the real support field");
});
