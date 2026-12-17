import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { createRoadIndex } from "../src/campus-packs/campus-road-math.mjs";
import { createSurfaces } from "../src/campus-packs/campus-road-surfaces.mjs";
import { publicGateWalkPoint, publicGateWalk } from "../src/gate-bus-stop.mjs";
test("Arena shoulder: no exposed ground between the KL162 walk and the public lane", () => {
 const index = createRoadIndex({ recurve: !0 }), q = index.byId.get("malinja-bend"), triangles = [], pt = ([x, z]) => new T.Vector3(x, 0, z); createSurfaces({ graded: !0, lite: !0, face() {
 }, line() {
 }, rect() {
 }, top(points, y) {
  if (y < 0.1 || !points.some(([x, z]) => x > 18 && x < 40 && z > 36 && z < 52)) return; const p = points.map(pt);
  for (let i = 1; i < p.length - 1; i++) triangles.push(new T.Triangle(p[0], p[i], p[i + 1]));
 } }, index); const covered = (p) => triangles.some((face) => face.containsPoint(p)); for (let i = 0; i < 115; i++) {
  const t = 0.69 + i * 0.1, edge = pt(q.at(t, q.half)), inner = pt(publicGateWalkPoint(q, t, -publicGateWalk.half));
  for (const f of [0.08, 0.36, 0.7, 0.94]) assert(covered(edge.clone().lerp(inner, f)), "shoulder " + [t, f]); assert(!covered(pt(q.at(t, q.half - 0.22))), "raised edge on road " + t);
 }
});
