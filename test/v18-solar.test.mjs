import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { buildArena } from "../src/arena.mjs";
import { installHall } from "../src/teaching-courts/hall.mjs";
import { workshop } from "../src/teaching-courts/bay-kit.mjs";
import { installCampusInfill } from "../src/campus-packs/campus-infill.mjs";
import { DK_LAYOUT } from "../src/campus-packs/infill-surround.mjs";
import { mapRoad as map } from "../src/campus-packs/campus-road-plan.mjs";

function model(lite) {
 return { scene: new T.Group(), present: new T.Group(), after: new T.Group(), lite,
  block() {}, box() {}, sign() {}, mat: (name, color) => new T.MeshStandardMaterial({ name, color }) };
}

function instances(root, color) {
 const result = [], m = new T.Matrix4(), tint = new T.Color();
 root.traverse(o => {
  if (!o.isInstancedMesh || !o.instanceColor) return;
  for (let i = 0; i < o.count; i++) {
   o.getColorAt(i, tint);
   if (tint.getHex() !== color) continue;
   o.getMatrixAt(i, m);
   result.push(new T.Vector3().setFromMatrixPosition(m));
  }
 });
 return result;
}

for (const lite of [true, false]) {
 test(`DTAR panels slope away from the service aisle, lite=${lite}`, () => {
  const api = model(lite), kit = workshop(T, api);
  installHall(kit, [0, 0]);
  const { meshes } = kit.finish();
  const metal = meshes.find(o => o.name === "DTAR · Block T / metal");
  const height = (x, z) => new T.Raycaster(new T.Vector3(x, 15, z), new T.Vector3(0,-1,0))
   .intersectObject(metal)[0].point.y;
  for (const x of [-6.28, 7.32]) for (const z of [-8, -3, 3, 8]) {
   const high = height(x, z - Math.sign(z)), low = height(x, z + Math.sign(z));
   assert(low > 8.81 && Math.abs(Math.atan((high - low) / 2) - .1) < .001);
  }
  assert(Math.abs(height(.23, 0) - 8.8115) < .001);
 });
 test(`Arena, V and W arrays use existing roof bays and DK colours stay distinct, lite=${lite}`, () => {
  const arena = instances(buildArena(T, model(lite)), 0x1e3a5f);
  assert.equal(arena.filter(p => p.x > 20 && p.x < 26 && p.y > 26).length, 2);
  assert.equal(arena.filter(p => p.x > 27 && p.x < 30 && p.y > 29).length, 2);
  const api = model(lite);
  installCampusInfill(T, api, { map, dem: true });
  const panels = instances(api.scene, 0x1e3a5f);
  const [vx, vz] = map(990, 524), [wx, wz] = map(980.9, 466.5);
  assert.equal(panels.filter(p => Math.abs(p.x-vx) < 14 && Math.abs(p.z-vz) < 7.5 && p.y > 8.72).length, 4);
  assert.equal(panels.filter(p => Math.abs(p.x-wx) < 5 && Math.abs(p.z-wz) < 3 && p.y > 7).length, 2);
  const hips = api.scene.getObjectByName("Campus / infill hip");
  for (const [name, px, py] of DK_LAYOUT) {
   const [x,z] = map(px,py);
   const tone = ["DK W","DK X","DK Y","DK Z"].includes(name) ? 0xb54836 : 0x665f5c;
   assert(instances(hips, tone).some(p => Math.hypot(p.x-x, p.z-z) < .001), name);
  }
 });
}
