import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { installCampusRoads } from "../src/campus-packs/campus-roads.mjs";
import { SURFACE } from "../src/campus-packs/campus-road-surfaces.mjs";
import { campusProfile as grade, groundGradeRefinements } from "../src/campus-height.mjs";
import { gradeLegacyScene, makeCampusGround } from "../src/grade-scene.mjs";
for (const lite of [!0, !1]) test("one paved slab bed from north CPUS to the Rimba corner, lite=" + lite, (t) => {
 const scene = new T.Group(), api = { scene, present: new T.Group(), after: new T.Group(), lite, highRelief: !0, sign() {
 }, block() {
 } }, { routes } = installCampusRoads(T, api, { recurveMalinja: !0, arcade: !0 }), paved = scene.children.filter((o) => /^Campus streets \/ -[23]:0:0$/.test(o.name)), streets = new T.Group();
 streets.add(...paved), streets.updateMatrixWorld(!0);
 const step = lite ? 5 : 3.5, bounds = [-410 + Math.floor(243 / step) * step, -290 + Math.floor(309 / step) * step, -115, 33], terrain = makeCampusGround(T, grade, { bounds, near: bounds, step, refineRects: groundGradeRefinements }), ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 0.6);
 let casts = 0, missing = 0, stacked = 0, collision = 0, buried = 0; for (const graded of [!1, !0]) {
  graded && (gradeLegacyScene(T, { roots: [streets], grade, lite, makeGround: !1 }), streets.updateMatrixWorld(!0)); for (const z of [23.78, 24.48, 24.82, 25.51])
   for (let x = -161.023; x <= -124.42; x += 0.197) {
    const y = graded ? grade(x, z) : 0; ray.ray.origin.set(x, y + 0.29, z), casts++; const hits = ray.intersectObjects(paved, !1); if (graded) {
     const grass = ray.intersectObject(terrain, !1)[0]?.point.y; hits[0]?.point.y > grass + 2e-3 || buried++, routes.surface(x, z) !== "tile" && collision++;
    } else {
     const count = hits.filter((h) => Math.abs(h.point.y - SURFACE.walk) < 1e-6).length; count || missing++, count > 1 && stacked++;
    }
   }
 }
 t.diagnostic(JSON.stringify({ casts, missing, stacked, buried, collision })), assert.deepEqual({ missing, stacked, buried, collision }, { missing: 0, stacked: 0, buried: 0, collision: 0 });
});
