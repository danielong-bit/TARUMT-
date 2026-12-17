import assert from "node:assert/strict";
import test from "node:test";
import * as T from "three";
import { prepareCampusRoads } from "../src/refine-road.mjs";
import { SURFACE } from "../src/campus-packs/campus-road-surfaces.mjs";
test("lite uses full-detail error for centered asphalt and thin road strokes, not a paint lift", () => {
 const root = new T.Group(), entries = [[SURFACE.drive, !0], [SURFACE.paint, !0], [0.08, !0], [SURFACE.walk, !1], [0.178, !1], [0.077, !1]], objects = entries.map(([y], k) => {
  const g = new T.BufferGeometry(), x = 4 * k, p = [x, y, 0, x, y, 2, x + 2, y, 0];
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3)), g.setAttribute("uv", new T.Float32BufferAttribute([0, 0, 0, 1, 1, 0], 2)), g.setAttribute("color", new T.Float32BufferAttribute(new Array(9).fill(1), 3)), g.setIndex([0, 1, 2]);
  const o = new T.Mesh(g); return o.name = "Campus streets / " + k + ":0:0", root.add(o), o;
 }), grade = (x, z) => 0.016 * z * (2 - z), lite = prepareCampusRoads(T, { roots: [root], grade, lite: !0 }), full = prepareCampusRoads(T, { roots: [root], grade, lite: !1 });
 entries.forEach(([y, refined], i) => {
  const o = objects[i]; if (assert.ok(full.has(o)), assert.equal(lite.has(o), refined), assert.equal(o.geometry.index.count, 3), !refined) return; const g = lite.get(o), p = g.attributes.position;
  assert.deepEqual(g.index.array, full.get(o).index.array), assert.deepEqual(p.array, full.get(o).attributes.position.array); for (let n = 0; n < p.count; n++) assert.equal(p.getY(n), Math.fround(y));
 });
});
