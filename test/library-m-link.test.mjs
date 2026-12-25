import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installLibraryLink} from '../src/library-link.mjs';
import {campusGroundHeight as ground} from '../src/campus-height.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {librarySteps,libraryRamp} from '../src/overview/arena-access.mjs';

test('Block M steps turn east, climb to the Library path and allow the return descent',()=>{
 const scene=new T.Group(),surfaces=[],colliders=[];
 installLibraryLink(T,{scene,lite:true,support:s=>surfaces.push(s),
  block:(x,z,w,d,yaw,range)=>colliders.push({x,z,w,d,yaw,...range})},ground);
 assert.ok(scene.children[0].children.length);
 const field=createSupportField({surfaces,ground}),mover=createVerticalMover({field,colliders});
 const pts=[librarySteps[2],...libraryRamp];
 const p={},visited=new Set();
 assert.ok(mover.place(p,{x:pts[0][0],z:pts[0][1],id:'ground'}));
 for(const [x,z] of [...pts.slice(1),...pts.slice(0,-1).reverse()]){
  const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.06),dx=(x-p.x)/n,dz=(z-p.z)/n;
  for(let i=0;i<n;i++){
   const h=p.y;
   mover.move(p,dx,dz);
   visited.add(p.supportId);
   assert.ok(Math.abs(p.y-h)<.22);
  }
  assert.ok(Math.hypot(x-p.x,z-p.z)<.001,JSON.stringify(p));
 }
 for(const s of surfaces)assert.ok(visited.has(s.id),s.id);
 assert.equal(p.supportId,'ground');
});
