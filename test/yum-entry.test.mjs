import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { buildYumYum } from "../src/yum-yum.mjs";
import { createArt } from "../src/block-l/surfaces.mjs";
import { threshold, tile } from "../src/block-l/placement.mjs";

for (const lite of [true, false]) test((lite ? "Lite" : "Full") + " Mini Mart corner screens clear the beams from the Yum Yum arrival", () => {
 const scene = new T.Group(), present = new T.Group();
 buildYumYum(T, { scene, present, after: new T.Group(), lite, highRelief: true });
 const { uv } = createArt(T,lite);
 const meshes = [];
 for (const root of [scene, present]) {
  root.updateMatrixWorld(true);
  root.traverse(o => { if (o.isMesh) meshes.push(o); });
 }
 const screen = present.getObjectByName("Block L / present/screen");
 const g = screen.geometry;
 const eye = new T.Vector3(threshold.x, tile + 1.68, threshold.z);
 for (const name of ["openDay","campus"]) {
  const [u,v] = uv[name];
  const base = g.attributes.uv;
  const i = Array.from({length:base.count}, (_,i) => i).find(i =>
   Math.abs(base.getX(i)-u) < .00001 && Math.abs(base.getY(i)-v) < .00001);
  assert.notEqual(i, undefined, name);
  const point = j => new T.Vector3().fromBufferAttribute(g.attributes.position,i+j).applyMatrix4(screen.matrixWorld);
  const left = point(0), right = point(1), top = point(3);
  // Sample just below the lintel as well as across the title and foot of
  // each panel. A beam in front of the sign used to obscure the Open Day D.
  for (const h of [.02,.55,.8,.98]) for (let j=0;j<32;j++) {
   const target = left.clone().lerp(right,(j+.5)/32);
   target.y = T.MathUtils.lerp(left.y,top.y,h);
   const ray = new T.Raycaster(eye,target.clone().sub(eye).normalize());
   const hit = ray.intersectObjects(meshes,false)[0];
   assert(hit && hit.object === screen && hit.point.distanceTo(target) < .001,
    name + " at " + target.toArray() + " obscured by " + hit?.object.name);
  }
 }
});
