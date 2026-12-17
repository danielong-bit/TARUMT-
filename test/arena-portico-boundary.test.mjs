import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { buildArena } from "../src/arena.mjs";
import { createRoadIndex } from "../src/campus-packs/campus-road-math.mjs";
import { publicGateWalkPoint } from "../src/gate-bus-stop.mjs";
import { campusProfile as grade } from "../src/campus-height.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
const roads = createRoadIndex({ recurve: !0 }), bend = roads.byId.get("malinja-bend"), drive = roads.byId.get("gate6-dropoff");
for (const lite of [!0, !1]) test("Arena portico ends before the KL162 walk, not on Jalan Malinja; lite=" + lite, () => {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(); scene.userData.campusMalinjaRecurve = !0, buildArena(T, { scene, present, after, lite, highRelief: !0, support() {
 }, block() {
 } }), gradeLegacyScene(T, {
  roots: [scene, present, after], grade, lite, makeGround: !1, pads: [{ x: 0, z: 0, names: ["Arena \xB7 colonnade", "Arena \xB7 monsoon"] }]
 }), scene.updateMatrixWorld(!0); const parts = ["Arena side road", "parking enamel", "black kerb"].map((name) => {
  const m = scene.getObjectByName("Arena / " + name); return assert(m?.isMesh, name), m;
 }), ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 2);
 function hit([x, z], meshes = parts) { return ray.ray.origin.set(x, grade(x, z) + 1, z), ray.intersectObjects(meshes, !1)[0]?.object; }
 for (const p of [[31.76, 44.36], [30.49, 41.23], [34.44, 42.3], [27.54, 37.06]]) assert(!hit(p), "old tail " + p); for (let i = -48; i <= 145; i++) {
  const s = i / 10; for (const k of [-1, 0, 1]) assert(!hit(publicGateWalkPoint(bend, s, k)), "walk " + [s, k]); if (s >= 0) for (const k of [3, 5, 6.4]) assert(!hit(bend.at(s, k)), "road " + [s, k]);
 }
 for (const p of [[25.7, 34.99], [28.77, 32.64], [15.69, 43.31]]) assert.equal(hit(p), parts[1], "lost paint " + p);
 for (const p of [[28.28, 31.82], [31.26, 31.9]]) assert(!hit(p), "uphill spill " + p); for (let i = 0; i <= 20; i++) {
  const p = drive.at(drive.length - i * 0.1); assert(hit(p, [parts[0]]), "lost service surface " + p), assert(!hit(p, [parts[1], parts[2]]), "kerb across service road " + p);
 }
 ray.far = 0.12; for (const [z, dir] of [[32.14, 1], [36.12, -1]]) for (let i = 0; i <= 20; i++) {
  const x = 24.3 + i * 0.245; ray.ray.origin.set(x, grade(x, z) - 0.04, z - 0.07 * dir), ray.ray.direction.set(0, 0, dir); const h = ray.intersectObject(parts[0], !1)[0];
  assert(h && Math.abs(h.point.z - z) < 1e-3, "open portico edge " + [x, z, lite]);
 }
});
