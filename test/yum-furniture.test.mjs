import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { buildYumYum } from "../src/yum-yum.mjs";

function positions(mesh, y) {
 const m = new T.Matrix4();
 const points = [];
 for (let i = 0; i < mesh.count; i++) {
  mesh.getMatrixAt(i, m);
  const p = new T.Vector3().setFromMatrixPosition(m);
  if (Math.abs(p.y - y) < .001) points.push(p);
 }
 return points;
}

for (const lite of [false, true]) {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group();
 const { counts } = buildYumYum(T, { scene, present, after, lite, highRelief: true });
 const tier = lite ? "Lite" : "Full";
 test(tier + " Yum Yum seats have two open windows and a supported centre rib", () => {
  const backs = scene.getObjectByName("Block L / salon/poly/back");
  assert.equal(backs.count, counts.chairs);
  const shell = new T.Mesh(backs.geometry, backs.material);
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, 0, -1));
  function solid(x, y) {
   ray.ray.origin.set(x, y, 1);
   return ray.intersectObject(shell).length > 0;
  }
  for (const side of [-1, 1]) {
   assert(!solid(.21 * side, -.05));
   assert(solid(.21 * side, .32));
   assert(solid(.004 * side, -.04));
   assert.equal(solid(.033 * side, -.03), lite);
  }
 });
 test(tier + " Yum Yum fixtures fit their ceiling and leave the fan sweeps clear", () => {
  const lights = positions(present.getObjectByName("Block L / present/lamp/drum"), 3.166);
  const fans = positions(scene.getObjectByName("Block L / salon/metal/drum"), 2.869);
  assert.equal(fans.length, counts.fans);
  assert(lights.length >= 40);
  const roof = scene.getObjectByName("Block L / Yum Yum Cafeteria").children.filter(o => o.isMesh);
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, 1, 0), 0, .25);
  for (const { x, z } of [...fans, ...lights]) {
   ray.ray.origin.set(x, 3, z);
   const hit = ray.intersectObjects(roof)[0];
   assert(hit && Math.abs(hit.point.y - 3.19) < .01, "missing ceiling above " + [x, z]);
  }
  for (const fan of fans) for (const light of lights) {
   assert(Math.hypot(light.x - fan.x, light.z - fan.z) > .78);
  }
 });
}
