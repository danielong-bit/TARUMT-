import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { workshop } from "../src/teaching-courts/bay-kit.mjs";
import { installRedBricks } from "../src/teaching-courts/red-bricks.mjs";

for (const lite of [false, true]) test("Red Bricks: three proud fittings on entrance only, Lite="+lite, () => {
 const scene=new T.Group(), present=new T.Group(), after=new T.Group();
 const kit=workshop(T,{scene,present,after,block(){},lite});
 installRedBricks(kit,[0,0]);
 const {meshes,solids}=kit.finish();
 scene.updateMatrixWorld(true);
 const mesh=meshes.find(o=>o.name==="The Red Bricks · Block G / metal");
 assert.ok(mesh);
 const upFrom=(x,z)=>new T.Raycaster(new T.Vector3(x,3.5,z),new T.Vector3(0,1,0),0,.29).intersectObject(mesh,false).length>0;
 for (const x of [-1.65,-.22,1.21]) {
  assert.ok(upFrom(x,-12.83),"a dark head projects clear of the north fascia");
  assert.equal(upFrom(x,12.83),false,"no mirrored fittings on the other facade");
  assert.ok(!solids.some(r=>Math.abs(x-r.x)<r.w/2 && Math.abs(-12.83-r.z)<r.d/2),"no blockage at the new fitting");
 }
 assert.equal(upFrom(-.94,-12.83),false,"daylight between the separate fittings");
 assert.equal(upFrom(.5,-12.83),false);
});
