import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { campusPositionSound } from "../src/campus-listener.mjs";
import { MELATI_PATH } from "../src/melati.mjs";
import { installCampusRoads } from "../src/campus-packs/campus-roads.mjs";
const listen = (x, z) => campusPositionSound(x, z, 0, 0, -280, -89); test("eaves change the acoustic cover but not the tarmac or dry walkway underfoot", () => {
 const scene = new T.Group(); installCampusRoads(T, { scene, present: new T.Group(), after: new T.Group(), block() { }, sign() { } }, { arcade: !0, recurveMalinja: !0 }), scene.updateMatrixWorld(!0);
 const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, 1, 0), 0.01, 4.8); for (const [x, z, roof, surface] of [
  [-36.2, 7.33, 1, "asphalt"], [-36.2, -0.47, 0, "asphalt"], [-36.2, 12.7, 0, "asphalt"], [-78.2, 70.33, 1, "roofed-concrete"], [-82.06, 68.5, 0, "asphalt"], [-88.04, 74, 0, "asphalt"],
  [-108.07, 76, 0, "grass"], [-25.8, -72.08, 0, "concrete"], [-30.07, 6.11, 1, "roofed-concrete"]
 ]) {
  const q = listen(x, z);
  ray.ray.origin.set(x, 1.7, z), assert.equal(+(ray.intersectObjects(scene.children).length > 0), roof, "overhead geometry " + x + "," + z), assert.equal(q.surface, surface, x + "," + z + " ground"), assert(Math.abs(q.roof - roof) < 0.01, x + "," + z + " cover");
 }
 for (let i = 0; i < MELATI_PATH.length - 1; i++) {
  const [x, z] = MELATI_PATH[i], b = MELATI_PATH[i + 1], q = listen((x + b[0]) / 2, (z + b[1]) / 2); assert.equal(q.surface, "roofed-concrete"), assert.ok(q.roof > 0.95);
 }
 assert.equal(listen(...MELATI_PATH[0]).roof, 0);
}), test("acoustic transition at the covered crossing has no hard 0-to-1 step", () => {
 let last = 0; for (let i = 0; i <= 200; i++) { const v = listen(-36.2, 2.25 + i * 0.025); assert(v.roof >= last - 1e-5 && v.roof < last + 0.075), assert.equal(v.surface, "asphalt"), last = v.roof; }
 assert.equal(last, 1);
});
