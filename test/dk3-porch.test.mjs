import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { installTeachingCourts } from "../src/teaching-courts/index.mjs";
import { createRoadIndex } from "../src/campus-packs/campus-road-math.mjs";
import { campusProfile, campusGroundHeight, worldV7 } from "../src/campus-height.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
for (const lite of [!0, !1]) test("Closed DK 3 doorstep clears Red Bricks Avenue in both directions; lite=" + lite, (t) => {
 const scene = new T.Group(), colliders = [], surfaces = [], a = {
  lite, highRelief: !0, dk6: !0, d108: !0, scene, present: new T.Group(), after: new T.Group(), block: (x, z, w, d, yaw = 0, range = {}) => colliders.push({ x, z, w, d, yaw, ...range }),
  support: (s) => surfaces.push({ ...s, y: s.y + campusProfile(...s.gradeAnchor ?? [s.x, s.z]) })
 }; installTeachingCourts(T, a), gradeLegacyScene(T, { roots: [scene], grade: campusProfile, lite, makeGround: !1 }), scene.updateMatrixWorld(!0);
 const stone = scene.getObjectByName("DK 1\u20134 \xB7 lecture court / stone"); assert(stone?.isMesh);
 const mover = createVerticalMover({ field: createSupportField({ ground: campusGroundHeight, surfaces }), colliders, world: worldV7 }), avenue = createRoadIndex({ recurve: !0 }).byId.get("red-bricks-avenue"), ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 1.76), X = -142.3794, Z = -22.44, cast = (x, y, z) => {
  ray.ray.origin.set(x, y + 1.76, z); const hit = ray.intersectObject(stone, !1)[0]; return hit ? hit.point.y - y : null;
 }, edge = cast(X, campusGroundHeight(X, -22.89), -22.89); assert.ok(!mover.place({}, { x: X, z: -23.25, id: "ground" })); let samples = 0;
 for (const lateral of [-0.31, -0.16, 0, 0.16, 0.31]) for (const dir of [-1, 1]) {
  const p = {}, z = Z + lateral; assert(mover.place(p, { x: X - 2.05 * dir, z, id: "ground" })); for (let i = 0; i <= 410; i++) {
   const x = X + (i * 0.01 - 2.05) * dir; lateral || assert(avenue.nearest([x, z]).distance < 1e-6), mover.move(p, x - p.x, 0), assert(Math.hypot(p.x - x, p.z - z) < 1e-6 && p.supportId === "ground");
   const lift = cast(p.x, p.y, p.z); assert.ok(lift === null || lift <= 0.1, "DK 3 threshold intersects walking lane at " + [p.x, p.z, lift]), samples++;
  }
 }
 assert.ok(edge > 0.085 && edge < 0.14, "lost or raised DK 3 sill: " + edge), t.diagnostic(JSON.stringify({ standingColumns: samples, porchAboveGrade: edge }));
});
