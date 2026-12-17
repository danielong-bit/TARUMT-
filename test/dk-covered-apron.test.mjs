import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { campusGroundHeight as ground, campusProfile, groundGradeRefinements, worldV7 } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { installCampusRoads, mapRoad } from "../src/campus-packs/campus-roads.mjs";
import { gradeLegacyScene, makeCampusGround } from "../src/grade-scene.mjs";
import { fitWestShelters } from "../src/west-covered.mjs";
import { DK_WALK_VIEW } from "../src/rimba-west-link.mjs";
import { campusPositionSound as hear } from "../src/campus-listener.mjs";
const lanes = [
 [[-160.82, -18.7], [-133.62, -18.7]], [[-131.92, -17.68], [-131.92, 5.44]]
], through = [[-134.2, -22.44], [-134.2, -18.7], [-157.5, -18.7], [-160.47, -18.7], [-133.65, -18.7], [-133.65, -17.57], [-131.92, -17.57], [-131.92, 5.12]];
for (const lite of [!0, !1]) test("DK 1 + 4 awnings: real paving, rain cover and two-way walking, lite=" + lite, (t) => {
 const scene = new T.Group(), colliders = [], unit = new T.BoxGeometry(), a = {
  scene, lite, present: new T.Group(), after: new T.Group(), highRelief: !0, sign() { },
  box(x, y, z, w, h, d, m2, angle = 0) { const o = new T.Mesh(unit, m2); return o.position.set(x, y, z), o.scale.set(w, h, d), o.rotation.y = angle, scene.add(o), o; },
  block: (x, z, w, d, yaw = 0) => colliders.push({ x, z, w, d, yaw })
 }, m = new T.MeshBasicMaterial(); fitWestShelters(a, { roof: m, concrete: m, steel: m }, mapRoad), installCampusRoads(T, a, { arcade: !0, recurveMalinja: !0 });
 const roofs = scene.children.filter((o) => o.name.endsWith(" / roof")), streets = scene.children.filter((o) => /^Campus streets \/ -[23]:[-01]+:0$/.test(o.name)), survey = new T.Group();
 survey.add(...roofs, ...streets), gradeLegacyScene(T, { roots: [survey], grade: campusProfile, lite, makeGround: !1 }), survey.updateMatrixWorld(!0);
 const step = lite ? 5 : 3.5, bounds = [-410 + Math.floor(245 / step) * step, -290 + Math.floor(264 / step) * step, -122, 12], earth = makeCampusGround(T, campusProfile, { step, bounds, near: bounds, refineRects: groundGradeRefinements }), floorRay = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 0.9), upRay = new T.Raycaster(new T.Vector3(), new T.Vector3(0, 1, 0), 0, 4.8);
 let samples = 0, min = 1 / 0, max = -1 / 0;
 function paved(x, z) {
  const y = ground(x, z); floorRay.ray.origin.set(x, y + 0.27, z); const hits = floorRay.intersectObjects(streets, !1), top = hits[0]?.point.y, grass = floorRay.intersectObject(earth, !1)[0]?.point.y;
  z > -19.6 && assert(!hits.some((h) => top - h.point.y > 1e-7 && top - h.point.y < 2e-3), "fighting paving " + [x, z]), assert(top > grass + 3e-3 && top - y > 6e-3 && top - y < 0.087, "bare or misgraded " + JSON.stringify({ x, z, y, top, grass })), samples++, min = Math.min(min, top - y), max = Math.max(max, top - y);
 }
 for (const [[x, z], [u, v]] of lanes) {
  const n = Math.ceil(Math.hypot(u - x, v - z) / 0.198); for (let i = 0; i < n; i++) for (const offset of [-0.78, 0, 0.78]) {
   const X = x + (u - x) * (i + 0.5) / n + (u === x ? offset : 0), Z = z + (v - z) * (i + 0.5) / n + (u === x ? 0 : offset);
   upRay.ray.origin.set(X, ground(X, Z) + 1.68, Z), assert(upRay.intersectObjects(roofs, !1).length, "missing cover at " + [X, Z]), paved(X, Z);
   for (const era of [0, 1]) { const sound = hear(X, Z, 0, era, -285, -78); assert(sound.roof > 0.5 && sound.surface === "roofed-concrete", "exposed " + [X, Z]); }
  }
 }
 for (let x = -161.07; x < -130.4; x += 0.177) for (let z = -21.083; z < -19.873; z += 0.115) paved(x, z);
 const mover = createVerticalMover({ world: worldV7, colliders, field: createSupportField({ ground }) }); let steps = 0; for (const bodyHeight of [1.18, 1.76]) {
  const p = { bodyHeight }, [x, z] = DK_WALK_VIEW.p; assert(mover.place(p, { x, z, id: "ground" })); for (const [u, v] of [...through, ...through.slice(0, -1).reverse(), [x, z]]) {
   const a2 = p.x, b = p.z, n = Math.ceil(Math.hypot(u - a2, v - b) / 0.063); for (let j = 1; j <= n; j++) {
    const X = a2 + (u - a2) * j / n, Z = b + (v - b) * j / n; mover.move(p, X - p.x, Z - p.z), assert(p.supportId === "ground" && Math.hypot(X - p.x, Z - p.z) < 1e-5, "miss " + [X, Z]), steps++;
   }
  }
 }
 t.diagnostic(samples + " visible surface samples, " + steps + " movements; deck " + min.toFixed(4) + " to " + max.toFixed(4));
}); test("West shelter sound eases into the real eave, not an entire street or lawn", () => {
 let last = 0; for (let i = 0; i <= 100; i++) { const q = hear(-145, -21.3 + i * 0.02, 0, 1, -285, -78); assert(q.roof >= last - 1e-5 && q.roof - last < 0.05), last = q.roof; }
 assert.equal(last, 1); for (const [x, z] of [[-145, -22.44], [-135, -6], [-144, 22.55], [-131.92, 7]])
  assert.equal(hear(x, z, 0, 1, -285, -78).roof, 0, "false roof " + [x, z]);
 const cpus = hear(-140, 25.45, 0, 1, -285, -78); assert.equal(cpus.roof, 1), assert.equal(cpus.surface, "roofed-concrete");
});
