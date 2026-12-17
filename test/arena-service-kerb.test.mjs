import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { roadWriter } from "../src/campus-packs/campus-road-geometry.mjs";
import { createRoadIndex } from "../src/campus-packs/campus-road-math.mjs";
import { createSurfaces } from "../src/campus-packs/campus-road-surfaces.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { campusProfile as grade } from "../src/campus-height.mjs";
const routes = createRoadIndex({ recurve: !0 }), q = routes.byId.get("gate6-dropoff");
for (const lite of [!0, !1]) test("Arena inner lane: solid graded kerb, dropped pedestrian mouth; lite=" + lite, () => {
 const scene = new T.Group(), w = roadWriter(T, { scene, lite, highRelief: !0 }); createSurfaces(w, routes), w.finish();
 const stats = gradeLegacyScene(T, { roots: [scene], grade, makeGround: !1, lite }); assert.equal(stats.roads.capped, !1), scene.updateMatrixWorld(!0);
 const mesh = scene.getObjectByName("Campus streets / 0:0:0"), ray = new T.Raycaster(), at = (s, side, d) => q.at(q.length - s, side * (q.half + d)), pt = ([x, z], h) => new T.Vector3(x, grade(x, z) + h, z);
 function wall(a, b, h) {
  const from = pt(a, h), to = pt(b, h); return ray.far = from.distanceTo(to), ray.set(from, to.sub(from).normalize()), ray.intersectObject(mesh, !1).some((x) => Math.abs(x.face.normal.y) < 0.1);
 }
 function height([x, z]) { return ray.far = 2, ray.set(pt([x, z], 1), new T.Vector3(0, -1, 0)), ray.intersectObject(mesh, !1)[0]?.point.y - grade(x, z); }
 for (const side of [-1, 1]) {
  for (let i = 0; i <= 11; i++) {
   const s = 6.01 + 0.5 * i, p = (d) => at(s, side, d);
   assert(height(p(0.09)) > 0.15, "missing rim " + [s, side]), assert(wall(p(-0.115), p(0.06), 0.11), "open lane side " + [s, side]), assert(wall(p(0.31), p(0.135), 0.145), "open back " + [s, side]);
   const bank = lite ? 0.195 : q.shoulder + 0.2; assert(wall(p(bank + 0.09), p(bank - 0.09), -5e-3), "open base " + [s, side]);
  }
  assert(wall(at(5.65, side, 0.09), at(6, side, 0.09), 0.127), "open end " + side); for (const s of [1.6, 1.9, 2.2])
   assert(height(at(s, side, 0.09)) < 0.09, "raised mouth " + [s, side]), assert(!wall(at(s, side, -0.15), at(s, side, 0.3), 0.11), "obstructed mouth " + [s, side]);
 }
}); for (const lite of [!0, !1]) test("Arena straight kerb alternates only on the fence side, lite=" + lite, () => {
 const scene = new T.Group(), w = roadWriter(T, { scene, lite, highRelief: !0 }); createSurfaces(w, routes), w.finish();
 const stats = gradeLegacyScene(T, { roots: [scene], grade, makeGround: !1, lite }); scene.updateMatrixWorld(!0), assert.equal(stats.roads.capped, !1);
 const mesh = scene.getObjectByName("Campus streets / 0:0:0"), ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 3);
 function at(d, side) {
  const [x, z] = q.at(q.length - d, side * (q.half + 0.082)), y = grade(x, z); ray.ray.origin.set(x, y + 1, z); const hit = ray.intersectObject(mesh, !1)[0];
  return assert(hit && hit.point.y - y > 0.13 && hit.point.y - y < 0.22, "kerb top does not meet expected grade"), mesh.geometry.attributes.color.getX(hit.face.a);
 }
 const samples = [6.57, 8.03, 9.48, 10.95]; assert.deepEqual(samples.map((d) => at(d, 1) > 0.25), [!1, !0, !1, !0]), assert.deepEqual(samples.map((d) => at(d, -1) > 0.25), [!1, !1, !1, !1]);
});
