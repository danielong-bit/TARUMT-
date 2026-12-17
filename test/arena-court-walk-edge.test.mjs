import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { createRoadIndex } from "../src/campus-packs/campus-road-math.mjs";
import { createSurfaces } from "../src/campus-packs/campus-road-surfaces.mjs";
import { roadWriter } from "../src/campus-packs/campus-road-geometry.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { campusProfile as grade } from "../src/campus-height.mjs";
for (const lite of [!0, !1]) test("Arena court descent has closed sides below the walk, not a crossbar; lite=" + lite, () => {
 const routes = createRoadIndex({ recurve: !0 }), q = routes.byId.get("east-gate-volley"), scene = new T.Group(), w = roadWriter(T, { scene, lite, highRelief: !0 });
 createSurfaces(w, { ...routes, lines: [q] }), w.finish(), gradeLegacyScene(T, { roots: [scene], grade, lite, makeGround: !1 }), scene.updateMatrixWorld(!0);
 const ray = new T.Raycaster(), hit = () => ray.intersectObjects(scene.children, !1); for (const side of [-1, 1]) for (let i = 0; i < 61; i++) {
  const t = q.length - 2.4 - i * 0.2, [x2, z2] = q.at(t, side * q.half), [a2, b2] = q.dir(t); ray.ray.direction.set(-b2 * side, 0, a2 * side), ray.far = 0.09; for (const depth of [-0.035, 0.026])
   ray.ray.origin.set(x2 + b2 * side * 0.05, grade(x2, z2) + depth, z2 - a2 * side * 0.05), assert(hit().some((h) => Math.abs(h.distance - 0.05) < 1e-4 && Math.abs(h.face.normal.y) < 1e-3), "open side " + [x2, z2, depth]);
 }
 const [x, z] = q.at(q.length), [a, b] = q.dir(q.length);
 ray.ray.origin.set(x + a * 0.05, grade(x, z) + 0.025, z + b * 0.05), ray.ray.direction.set(-a, 0, -b), assert(!hit().some((h) => Math.abs(h.face.normal.y) < 1e-3), "end cap across public footway");
});
