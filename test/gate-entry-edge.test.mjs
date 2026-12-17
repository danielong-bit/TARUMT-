import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { buildGateEntryEdges } from "../src/gate-entry-edge.mjs";
import { buildGate } from "../src/gate.mjs";
import { gatePoint, gateCenter } from "../src/gate-alignment.mjs";
import { campusProfile } from "../src/campus-height.mjs";
test("Gate 1 painted curb stays inside the existing planted islands in both tiers", () => {
 for (const lite of [!0, !1]) {
  const [gx, gz] = gateCenter, scene = new T.Group();
  buildGateEntryEdges(T, { scene, lite, withCampusAxes: !0, block() { throw Error("decorative edge adds collision"); } }, gx, gz), assert.equal(scene.children.length, 4, "two batches per side");
  for (const mesh of scene.children) {
   mesh.geometry.computeBoundingBox(); const { min, max } = mesh.geometry.boundingBox;
   assert(Math.min(Math.abs(min.x), Math.abs(max.x)) >= 13.65), assert(Math.max(Math.abs(min.x), Math.abs(max.x)) <= 17.65), assert(min.z >= 1.3 && max.z <= 9.9), assert(min.y < 0.216 && max.y < 0.33, "sits within original slab and step height");
   const s = mesh.name.includes("left") ? -1 : 1; assert.deepEqual(mesh.userData.gradeAnchor, gatePoint(gx + s * 15.62, gz + 6.02)); for (const x of [min.x, max.x]) for (const z of [min.z, max.z])
    assert(Math.abs(campusProfile(...gatePoint(gx + x, gz + z)) - campusProfile(...mesh.userData.gradeAnchor)) < 0.012);
  }
 }
}), test("Gate 1 arrow chevrons point along each lane and do not run into the divider dashes", () => {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), m = new T.MeshStandardMaterial(), square = new T.PlaneGeometry(), boxGeometry = new T.BoxGeometry(), add = (geo, x, y, z, w, h, d) => {
  const q = new T.Mesh(geo, m); return q.position.set(x, y, z), q.scale.set(w, h, d), scene.add(q), q;
 }, mat = () => m; buildGate(T, {
  scene, present, after, mat, canvasMat: mat, rng: () => 0.43, sign() { }, block() { }, box: (x, y, z, w, h, d) => add(boxGeometry, x, y, z, w, h, d),
  flat: (x, z, w, d, m2, y) => { const q = add(square, x, y, z, w, d, 1); return q.rotation.x = -Math.PI / 2, q; }
 }, 0, 0), scene.updateMatrixWorld(!0); const shafts = scene.children.filter((q) => q.name.endsWith("arrow shaft")), arms = scene.children.filter((q) => q.name.endsWith("arrow head"));
 assert.equal(shafts.length, 4), assert.equal(arms.length, 8); for (const q of shafts) {
  const s = Math.sign(q.position.x), ends = arms.filter((a) => Math.abs(a.position.x - q.position.x) < 0.31); assert.equal(ends.length, 2); for (const a of ends) {
   const A = a.localToWorld(new T.Vector3(0, 0.5, 0)), B = a.localToWorld(new T.Vector3(0, -0.5, 0)), [tip, heel] = Math.abs(A.x - q.position.x) < Math.abs(B.x - q.position.x) ? [A, B] : [B, A];
   assert(Math.abs(tip.x - q.position.x) < 5e-3), assert(s * (tip.z - heel.z) > 0.55 && s * (tip.z - q.position.z) > 0.9);
  }
  for (const dash of scene.children.filter((a) => a.geometry === square && a.scale.x === 0.105 && Math.abs(a.position.x - q.position.x) < 0.16))
   assert(dash.position.z - dash.scale.y / 2 > q.position.z + q.scale.y / 2 + 0.5);
 }
});
