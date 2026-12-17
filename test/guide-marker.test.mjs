import test from "node:test";
import assert from "node:assert/strict";
import { guideMarker } from "../src/campus-guide.mjs";
const places = (points2) => points2.map((p) => ({ p })), points = (d) => Array.from(d.slice(d.lastIndexOf("M ")).matchAll(/[ML] (-?[\d.]+) (-?[\d.]+)/g), (m) => [+m[1], +m[2]]), check = (pins, x, z, yaw) => {
 const { halo, d } = guideMarker(places(pins), x, z, yaw), rows = points(d), c = Math.cos(yaw), s = Math.sin(yaw), valid = ([u, v]) => {
  const X = x + c * u + s * v, Z = z - s * u + c * v; assert(Z >= -158.81 && Z <= 213.81, "cue cropped by map frame");
  for (const [a, b] of pins) assert(Math.hypot(a - X, b - Z) >= 10.49, "arrowhead hidden by a pin");
 }; if (halo) {
  const [a, b, c2] = rows; assert.equal(rows.length, 3), assert(Math.abs(a[0] + c2[0] - 2 * b[0]) < 1e-6 && b[1] < a[1] && a[1] === c2[1], "forward chevron");
  for (const side of [a, c2]) for (let i = 0; i <= 24; i++) valid(side.map((v, j) => v + (b[j] - v) * i / 24));
 } else
  assert.equal(rows.length, 4), valid(rows[0]), assert.equal(rows[0][0], 0), assert(rows[0][1] <= -3.49), assert(rows[2][1] > 0);
 return { d, halo };
}; test("clear headings are unchanged, obstructed tips clear their pin", () => {
 const def = check([], 1.6, 14.85, 0.18); assert.equal(def.d, "M 0 -12 L 8 8 L 0 4 L -8 8 Z");
 for (const [x, z, yaw] of [[1.6, 14.85, 0.18], [-17.45, 5.2, -1.28], [0, 14, 0]]) { const q = check([[0, 0]], x, z, yaw); assert(!q.halo), assert.notEqual(q.d, def.d); }
}), test("Rimba and both adjacent numbers remain legible in every direction", () => {
 const pins = [[-113.1, 15.25], [-120.36, 31.9], [-102.3, -0.34], [-117.306, -35.59], [-132.6, -22.44]]; for (const [x, z] of [...pins, [-125.1, 9.25], [-115.8, -3.34], [-114.5, 22.5]])
  for (let i = 0; i < 72; i++) check(pins, x, z, i * Math.PI / 36);
}), test("hidden region does not deflect the cue; a north-edge chevron stays inside", () => {
 for (const [x, other] of [[132, 134], [134, 132]])
  assert.deepEqual(guideMarker(places([[other, 3]]), x, 3, 0), guideMarker([], x, 3, 0));
 const pins = [[256.36, -128.86]]; for (let i = 0; i < 72; i++) check(pins, 245.86, -137.86, i * Math.PI / 36);
});
