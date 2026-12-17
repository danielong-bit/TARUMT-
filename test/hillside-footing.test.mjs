import test from "node:test";
import { strict as assert } from "node:assert";
import * as T from "three";
import { map, buildWorld } from "../src/world.mjs";
import { campusProfile, campusGroundHeight, worldV7 } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
const targets = [["V", 990, 524, 29, 15, 8.4], ["M", 565, 493, 27, 19, 11.5], ["N", 475, 407, 17, 22, 7]];
function generate(highRelief) {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), colliders = [], cube = new T.BoxGeometry(), plane = new T.PlaneGeometry(), mat = (name, color) => new T.MeshBasicMaterial({ name, color });
 let calls = 0; buildWorld(T, {
  scene, present, after, highRelief, mat, canvasMat: mat, lite: !0, rng: () => (calls++, 0.435), block: (x, z, w, d, yaw = 0) => colliders.push({ x, z, w, d, yaw }),
  box(x, y, z, w, h, d, m, angle = 0) { const o = new T.Mesh(cube, m); return o.position.set(x, y, z), o.scale.set(w, h, d), o.rotation.y = angle, scene.add(o), o; },
  flat(x, z, w, d, m, y = 0) { const o = new T.Mesh(plane, m); return o.position.set(x, y, z), o.scale.set(w, d, 1), o.rotation.x = -Math.PI / 2, scene.add(o), o; },
  sign(text, x, y, z, w, h) { const o = new T.Mesh(plane, mat("sign", "#333333")); return o.position.set(x, y, z), o.scale.set(w, h, 1), scene.add(o), o; }
 }); const local = new T.Group(); for (const mesh of scene.children.slice())
  targets.some(([, u, v]) => { const [x, z] = map(u, v), p = mesh.userData.gradeAnchor; return p && p[0] === x && p[1] === z || mesh.position.x === x && mesh.position.z === z; }) && local.add(mesh);
 return highRelief && gradeLegacyScene(T, { roots: [local], grade: campusProfile, makeGround: !1 }), local.updateMatrixWorld(!0), { local, colliders: colliders.filter((o) => targets.some(([, u, v]) => {
  const [x, z] = map(u, v); return o.x === x && o.z === z;
 })), calls };
}
test("Hillside shell: sealed base below every sampled edge; no exposed tile more than .04 above or below ground", () => {
 const normal = generate(!1), fitted = generate(!0); assert.deepEqual(fitted.colliders, normal.colliders), assert.equal(fitted.calls, normal.calls);
 const mover = createVerticalMover({ field: createSupportField({ ground: campusGroundHeight }), colliders: fitted.colliders, world: worldV7 }), ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0));
 for (const [code, u, v, w, d, h] of targets) {
  const [x, z] = map(u, v), foot = fitted.local.getObjectByName("Hillside footing \xB7 " + code); assert(foot, code + " lost its retaining skirt");
  const below = new T.Box3().setFromObject(foot).min.y, tile = fitted.local.children.find((o) => o.position.x === x && o.position.z === z && o.material.name === "walk tile");
  assert(tile), assert(tile.geometry.index.count / 3 < 1500, "unbounded collar triangles");
  const rows = fitted.local.children.filter((o) => o.material.name === "fumed glass" && o.userData.gradeAnchor?.[0] === x); assert(rows.length >= 15); for (const win of rows)
   assert(win.position.y + 0.66 < campusProfile(x, z) + h), assert(win.position.y - 0.66 > campusProfile(win.position.x, win.position.z));
  const half = [w / 2, d / 2]; for (const side of [-1, 1]) for (const axis of [0, 1]) {
   let a = half[axis]; for (let s = -a; s <= a; s += 0.35) {
    const point = (offset) => axis ? [x + side * (w / 2 + offset), z + s] : [x + s, z + side * (d / 2 + offset)], [cx, cz] = point(0);
    assert(below < campusProfile(cx, cz) - 0.11), assert.equal(mover.open(cx, campusGroundHeight(cx, cz), cz), !1); for (const offset of [0.36, 0.68]) {
     const [px, pz] = point(offset), p = {}; assert(mover.place(p, { x: px, z: pz, id: "ground" })), ray.ray.origin.set(px, 31, pz); const top = ray.intersectObject(tile, !1)[0]?.point.y;
     assert(Number.isFinite(top) && Math.abs(top - p.y) < 0.04, code + " detached collar at " + px + "," + pz);
    }
   }
  }
 }
});
