import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { buildYumYum } from "../src/yum-yum.mjs";
import { tile } from "../src/block-l/placement.mjs";
import { createArt } from "../src/block-l/surfaces.mjs";

function model(lite) {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group();
 buildYumYum(T, { scene, present, after, lite, highRelief: true });
 function meshes(root) {
  const list = [];
  root.updateMatrixWorld(true);
  root.traverse(q => { if (q.isMesh) list.push(q); });
  return list;
 }
 const common = meshes(scene);
 return { common, open: common.concat(meshes(present)), closed: common.concat(meshes(after)) };
}

function hit(meshes, [x,y,z], direction) {
 const ray = new T.Raycaster(new T.Vector3(x,y+tile,z), new T.Vector3(...direction).normalize());
 const first = ray.intersectObjects(meshes, false)[0];
 assert(first, "No surface at " + [x,y,z]);
 return first;
}

for (const lite of [false, true]) {
 const tier = lite ? "Lite" : "Full";
 const { common, open, closed } = model(lite);
 test(tier + " Yum Yum aisle sightlines reach the kiosk, end sign and column flyer", () => {
  const { uv } = createArt(T, lite);
  // The signs share a single mesh and atlas. Check the first visible texel,
  // so an obstruction or another sign from the same batch cannot pass.
  function see(meshes, name, eye, target, lit) {
   const { object, face, uv: point } = hit(meshes, eye, target.map((v,i) => v-eye[i]));
   assert.equal(object.material.name, lit ? "Block L / screen" : "Block L / poster", name);
   const [left,bottom,right,top] = uv[name];
   assert(point.x > left && point.x < right && point.y > bottom && point.y < top, name);
   if (!lit && meshes === closed) {
    const tint = new T.Color().fromBufferAttribute(object.geometry.attributes.color, face.a);
    assert(Math.max(tint.r,tint.g,tint.b) < .5, name + " still bright in 2126");
   }
  }
  for (const [name, eye, target] of [
   ["juiceSign", [-51.9,1.68,-18.46], [-53.9,2.61,-19.32]],
   ["yum", [-49.75,1.68,-9.22], [-49.86,2.25,-20.81]]
  ]) {
   see(open, name, eye, target, true);
   see(closed, name, eye, target, false);
  }
  see(common, "lunchPoster", [-49.75,1.68,-12.36], [-53.2,1.61,-12.36], false);
 });

 test(tier + " checkerboard turns with the counters and acoustic tiles span the cross aisle", () => {
  for (const [x,z,style] of [
   [-57.2,-9.04,"checker"], [-57.2,-18.46,"checker"], [-53.8,-18.46,"checker"],
   [-55.48,-17.56,"ceramic"], [-55.48,-9.04,"ceramic"]
  ]) {
   const floor = hit(common, [x,.1,z], [0,-1,0]);
   assert.equal(floor.object.material.name, "Block L / " + style);
   assert(Math.abs(floor.point.y - tile) < .001);
   assert(floor.uv.distanceTo(new T.Vector2(x/2.4,-z/2.4)) < .00001, "grout grid shifted");
  }
  for (const z of [-14, 2, 6.16, 12]) {
   const ceiling = hit(common, [-49.75,2.5,z], [0,1,0]);
   assert.equal(ceiling.object.material.name, "Block L / acoustic");
   assert(Math.abs(ceiling.point.y - tile - 3.19) < .001);
  }
 });
}
