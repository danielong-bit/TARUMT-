import * as T from "three";
import test from "node:test";
import assert from "node:assert/strict";
import { map } from "../src/world.mjs";
import { installSouthCourts, SOUTH_FLOORS } from "../src/south-courts.mjs";
import { campusProfile } from "../src/campus-height.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
const testFloors = (lite) => {
 const roots = Array.from({ length: 3 }, () => new T.Group()), [scene, present, after] = roots, old = installSouthCourts(T, { scene, present, after, block() {
 }, lite, highRelief: !0 }, map), stash = scene.children.map((m) => [m, m.userData.gradeAnchor]);
 assert(old.triangles > 7e3 && old.triangles < 21e3), gradeLegacyScene(T, { roots, grade: campusProfile, makeGround: !1, lite }); for (const [mesh, anchor] of stash)
  assert(anchor?.length === 2), assert(Math.abs(mesh.position.y - campusProfile(...anchor)) < 1e-7);
 scene.updateMatrixWorld(!0); const down = new T.Vector3(0, -1, 0), y = []; for (const [id, px, py, w, d] of SOUTH_FLOORS) {
  const [x, z] = map(px, py), g = campusProfile(x, z); y.push(g); for (const [dx, dz] of [[0, 0], [0.4, 0.4], [-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4]]) {
   const sx = x + dx * w, sz = z + dz * d, h = campusProfile(sx, sz); assert(Math.abs(h - g) < 1e-4, id + " grading is not level");
   const court = new T.Raycaster(new T.Vector3(sx, g + 0.22, sz), down, 0, 0.3).intersectObjects(scene.children).find((s) => s.object.name.includes("/ acrylic /"));
   assert(court && court.point.y - h < 0.1 && court.point.y - h > -0.025, id + " visible floor misses foot datum");
  }
 }
 assert(y[0] === y[1] && y[3] < y[0], "covered courts connect level; outdoor half-court is lower");
}; test("V7 south courts: structural meshes and real acrylic align with all tiered foot elevations", () => {
 testFloors(!0), testFloors(!1);
}), test("V7 south courts: the Gate-to-bus crossing stays continuous between the adjacent platforms", () => {
 for (let x = -58.5; x < -55.5; x += 0.025) assert.ok(Math.abs(campusProfile(x + 0.025, 70.63) - campusProfile(x, 70.63)) < 0.02);
}), test("V7 south courts: the lower outdoor half-court has a walkable approach, not a sudden shelf", () => {
 for (let z = 77.2; z <= 83; z += 0.025) assert.ok(Math.abs(campusProfile(-66.84, z + 0.025) - campusProfile(-66.84, z)) <= 0.02 + 1e-9);
});
