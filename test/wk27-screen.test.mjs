import test from "node:test";
import assert from "node:assert/strict";
import { Box3, Vector3 } from "three";
import { eastShed } from "../src/block-l/building.mjs";
import { frontPocket } from "../src/block-l/front-pocket.mjs";

function bounds(points, width = 0) {
 return new Box3().setFromPoints(points.map(p => new Vector3(...p))).expandByScalar(width / 2);
}

for (const lite of [true, false]) {
 test(`WK-27 veranda clears the green arch and screen, lite=${lite}`, () => {
  const screen = [], shed = [];
  const kit = {
   lite, a: { highRelief: true }, counts: { risers: 0 },
   set() {}, support() {}, horizontal() {}, solid() {}, piece() {}, box() {}, contact() {},
   panel(points, color) {
    if (color === 0x2e7d47) screen.push(bounds(points));
   },
   bar(a, b, width, color) {
    if (color === 0xeef2f5) screen.push(bounds([a, b], width));
   }
  };
  frontPocket(kit);
  eastShed({
   ...kit,
   panel(points) { shed.push(bounds(points)); },
   bar(a, b, width) { shed.push(bounds([a, b], width)); },
   box(x, y, z, w, h, d) {
    shed.push(new Box3().setFromCenterAndSize(new Vector3(x, y, z), new Vector3(w, h, d)));
   }
  });
  assert.ok(screen.some(part => part.max.y >= 5.75));
  assert.ok(shed.some(part => part.min.z < 6 && part.max.z > 9.1));
  for (const part of screen) assert.ok(!shed.some(other => other.intersectsBox(part)));
 });
}
