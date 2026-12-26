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

test('marked crossbar keeps the same 10 treads and top with an equal-height toe',async()=>{
 const {stairTreads}=await import('../src/overview/library-terrace.mjs');
 const steps=stairTreads(ground),top=steps[0][3],base=ground(steps[0][0],steps.at(-1)[2]);
 assert.equal(steps.length,11);assert.equal(steps.at(-1)[2],-46.4);
 assert.equal(steps[0][1],librarySteps[0][1]-.96);
 assert.equal(top,ground(...[librarySteps[0][0],librarySteps[0][1]-.96])+.09);
 const rise=(top-base)/11;assert(rise>.12&&rise<.18);
 for(let i=1;i<steps.length;i++){
  assert(Math.abs(steps[i-1][3]-steps[i][3]-rise)<1e-8);
  assert(Math.abs(steps[i][2]-steps[i][1]-.3)<1e-8);
 }
 assert(Math.abs(steps.at(-1)[3]-base-rise)<1e-8);
});
