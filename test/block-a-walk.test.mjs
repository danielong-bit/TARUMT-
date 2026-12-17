import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { campusProfile, campusGroundHeight, worldV7 } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { guideArrivals, createGuideTravel } from "../src/guide-travel.mjs";
import { BLOCK_A_PATH, BLOCK_A_VIEW, installBlockAWalk } from "../src/block-a-walk.mjs";
import { A_GRADE, blockAWalkGrade } from "../src/block-a-grade.mjs";
test("Local grade eases the drop-off, retains both endpoint levels and respects site boundaries", () => {
 const { x, near, far, half, feather } = A_GRADE; assert.ok(campusProfile(x, near) - campusProfile(x, far) > 1.5); let rise = 0;
 for (let z = near; z < far; z += 0.042) rise = Math.max(rise, Math.abs(campusProfile(x, z + 0.042) - campusProfile(x, z)) / 0.042);
 assert.ok(rise < 0.16, "updated knee slope " + rise), assert.equal(blockAWalkGrade(x, near, 1, () => 2), 1), assert.equal(blockAWalkGrade(x, far, 1, () => 2), 1), assert.equal(blockAWalkGrade(x + half + feather + 0.01, (far + near) / 2, 1, () => 2), 1);
}), test("Block A walking line preserves the ground beneath real brickwork and is reversible", () => {
 for (const lite of [!1, !0]) {
  const scene = new T.Group(), colliders = [], stats = installBlockAWalk(T, { scene, lite, sign() { }, block: (x, z, w, d) => colliders.push({ x, z, w, d }) }, campusProfile);
  assert.ok(stats.drawables <= 4 && stats.triangles < 1800), scene.updateMatrixWorld(!0); const ray = new T.Raycaster(new T.Vector3(0, 0, 0), new T.Vector3(0, -1, 0), 0, 2);
  for (let z = 50.4; z < 55.7; z += 0.123) {
   const h = campusGroundHeight(-127.25, z); ray.ray.origin.set(-127.25, h + 1, z); const hit = ray.intersectObject(scene, !0)[0]; assert.ok(hit && hit.point.y - h > 0.03 && hit.point.y - h < 0.14);
  }
  const field = createSupportField({ ground: campusGroundHeight, surfaces: [] }), mover = createVerticalMover({ field, colliders, world: worldV7 }); for (const offset of [-0.26, 0, 0.26]) {
   const p = { x: BLOCK_A_PATH[0][0] + offset, z: BLOCK_A_PATH[0][1], y: 0, bodyHeight: 1.76 }; assert.ok(mover.place(p, { x: p.x, z: p.z, id: "ground" })); const initial = { ...p };
   for (const points of [BLOCK_A_PATH, [...BLOCK_A_PATH].reverse()])
    for (const [x, z] of points.slice(1)) {
     const ax = p.x, az = p.z, n = Math.ceil(Math.hypot(x + offset - ax, z - az) / 0.081);
     for (let j = 1; j <= n; j++) { const X = ax + (x + offset - ax) * j / n, Z = az + (z - az) * j / n; mover.move(p, X - p.x, Z - p.z), assert.ok(Math.hypot(p.x - X, p.z - Z) < 5e-3); }
    }
   assert.ok(Math.hypot(p.x - initial.x, p.z - initial.z, p.y - initial.y) < 5e-3);
   const t = createGuideTravel({ mover, player: p, readView: () => ({ yaw: 0, pitch: 0 }), nodes: guideArrivals({ blockA: BLOCK_A_VIEW }) }); assert.ok(t.ready("block-a"));
  }
 }
});
