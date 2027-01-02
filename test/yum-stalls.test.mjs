import assert from "node:assert/strict";
import { test } from "node:test";
import * as T from "three";
import { kit } from "../src/block-l/kit.mjs";
import { tile } from "../src/block-l/placement.mjs";
import { counters, YUM_SERVICE_STALLS } from "../src/block-l/counters.mjs";
import { foods } from "../src/block-l/surfaces.mjs";

for (const lite of [false, true]) test((lite ? "Lite" : "Full") + " service signs and cooks are visible from the queue", () => {
 const scene = new T.Group(), present = new T.Group();
 const k = kit(T, {scene, present, after: new T.Group(), lite});
 const panels = new Map();
 const draw = k.artFace;
 k.artFace = (id, x, y, z, width, ...args) => {
  // Use the overhead menu, excluding smaller cards on the cases.
  if (width > .8) panels.set(id, new T.Vector3(x, y+tile, z));
  draw(id, x, y, z, width, ...args);
 };
 counters(k);
 k.finish(true);
 const meshes = [];
 for (const root of [scene, present]) {
  root.updateMatrixWorld(true);
  root.traverse(o => { if (o.isMesh) meshes.push(o); });
 }
 assert.deepEqual(foods, ["MASAKAN MALAYSIA","ROTI CANAI","NOODLES","CHICKEN RICE","MIXED RICE"]);
 assert.ok(panels.has("bento") && panels.has("wash"));
 for (const [id, x, z, , yaw] of YUM_SERVICE_STALLS) {
  if (id >= foods.length) continue;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const at = (u, h, v) => new T.Vector3(x+c*u+s*v, tile+h, z-s*u+c*v);
  const staffed = id === 1 || id === 3;
  const eye = at(staffed ? .63 : 0, 1.6, .97);
  function obstruction(target) {
   const direction = target.clone().sub(eye);
   const ray = new T.Raycaster(eye, direction.clone().normalize(), 0, direction.length()-.002);
   return ray.intersectObjects(meshes, false)[0]?.object.name;
  }
  for (const prefix of ["food","menu"]) {
   const panel = panels.get(prefix+id);
   assert(panel, foods[id]+" "+prefix);
   assert.equal(obstruction(panel), undefined, foods[id]+" "+prefix+" hidden");
  }
  if (staffed) assert.equal(obstruction(at(-.36, 1.65, -.51)), undefined, foods[id]+" cook hidden");
 }
});
