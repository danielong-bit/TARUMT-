// Exact playable sidestep + the visual Gate 1 mount, in the two fidelity modes.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {buildGate} from '../src/gate.mjs';
import {parseGate} from '../src/gate-model.mjs';
import {gateAssembly,gateAngle,gateCenter,gatePoint,gateEntranceYaw} from '../src/gate-alignment.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {campusGroundHeight,campusProfile,worldV7} from '../src/campus-height.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';

const glb=readFileSync(new URL('../src/assets/gate1-blender.glb',import.meta.url));
const gateVisual=await parseGate(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength));
const [gx,gz]=gateCenter;
const local=(u,z)=>gatePoint(gx+u,gz+z);
const eq=(a,b,eps=.00005)=>assert(Math.abs(a-b)<eps,a+' != '+b);
const fixture={x:-22.55612606770188,z:57.8771754767119,dir:[-.8538883394297633,.5204562457939009],reach:2.15,frames:30,impact:[-23.87242,1.68,58.67947]};
function assemble(lite,withAsset=true){
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),colliders=[];
 const plane=new T.PlaneGeometry(),cube=new T.BoxGeometry(),mat=(name,color)=>new T.MeshStandardMaterial({name,color});
 const add=(g,m,x,y,z,w,h,d,rot)=>{
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=rot;o.scale.set(w,h,d);scene.add(o);return o;
 };
 const sign=(label,x,y,z,w,h,options)=>{
  const m=mat('Sign',options.background);m.side=T.DoubleSide;
  const o=add(plane,m,x,y,z,w,h,1,options.yaw||0);o.name=label;return o;
 };
 const api={scene,present,after,lite,gateVisual:withAsset?gateVisual:null,mat,canvasMat:mat,rng:()=>.43,sign,
  block:(x,z,w,d,yaw)=>colliders.push({x,z,w,d,yaw}),
  box:(x,y,z,w,h,d,m,yaw=0)=>add(cube,m,x,y,z,w,h,d,yaw),
  flat(x,z,w,d,m,y=0){const o=add(plane,m,x,y,z,w,d,1,0);o.rotation.x=-Math.PI/2;return o;},
 };
 gateAssembly(T,api,gx,gz,buildGate,()=>{});
 gradeLegacyScene(T,{roots:[scene,present,after],grade:campusProfile,makeGround:false,lite});
 [scene,present,after].forEach(g=>g.updateMatrixWorld(true));
 return {scene,present,after,colliders};
}
function point(o,u=0,v=0){return new T.Vector3(u,v,0).applyMatrix4(o.matrixWorld);}
const mountName='Gate 1 / weathered plate clamp';
for(const lite of [true,false])test('Aftermath Gate 1: the readable plate is bolted to the west post and clear of the former eye clip ('+(lite?'lite':'full')+')',t=>{
 const {present,after,colliders}=assemble(lite),plate=after.getObjectByName('GATE 1'),clamps=[];
 after.traverse(o=>{if(o.name===mountName)clamps.push(o);});
 assert(present.getObjectByName('Gate 1 / Blender model'));
 const tips=present.getObjectByName('Gate 1 / stowed leaf tips'),tip=new T.Matrix4(),tipPoint=new T.Vector3();
 assert.equal(tips?.count,24);
 assert.equal(after.getObjectByName('Gate 1 / stowed leaf tips'),undefined);
 for(let i=0;i<24;i++){
  tips.getMatrixAt(i,tip);tipPoint.setFromMatrixPosition(tip);
  eq(Math.abs(tipPoint.x),7.40+.39*(i%12));
  eq(tipPoint.y,1.27);eq(tipPoint.z,1.72);
 }
 assert.equal(present.getObjectByName('GATE 1'),undefined);
 assert(plate?.isMesh);assert.equal(clamps.length,2);
 const [px,pz]=local(-8.71,1.699),center=point(plate);
 eq(center.x,px);eq(center.z,pz);eq(center.y,2.43);
 eq(point(plate,0,-.5).y,2.205);eq(point(plate,.5,0).distanceTo(point(plate,-.5,0)),1.4);
 const [postX,postZ]=local(-8.71,1.57);
 assert(colliders.some(b=>Math.hypot(b.x-postX,b.z-postZ)<1e-6&&b.w===.22&&b.d===.22));
 for(const [i,o] of clamps.entries()){
  const q=o.getWorldPosition(new T.Vector3());
  const xy=gatePoint(q.x,q.z,-gateAngle);
  eq(xy[0],gx-8.71);eq(xy[1],gz+1.616);
  eq(q.y,2.43+(i===0?-.135:.135));
  assert(o.scale.z*.5>.046+.022,'clamp crosses the metal post centre');
  eq(.129-(.046+o.scale.z*.5),.003);
 }
 const g=createVerticalMover({field:createSupportField({ground:campusGroundHeight}),colliders,world:worldV7});
 const p={bodyHeight:1.76};assert(g.place(p,{x:fixture.x,z:fixture.z,id:'ground'}));
 const old=new T.Mesh(new T.PlaneGeometry(1.4,.45),new T.MeshBasicMaterial({side:T.DoubleSide})),[ox,oz]=local(-7.35,1.93);
 old.position.set(ox,1.77,oz);old.rotation.y=gateAngle;old.updateMatrixWorld(true);
 const ray=new T.Raycaster(),objects=[plate,...clamps],probes=[.78,1.12,1.68,1.76];
 let accepted=0,oldHits=0,newHits=0;
 for(let i=1;i<=fixture.frames;i++){
  const oldPos={...p},idx=i*fixture.reach/fixture.frames;
  const x=fixture.x+fixture.dir[0]*idx,z=fixture.z+fixture.dir[1]*idx;
  g.move(p,x-p.x,z-p.z);
  if(Math.hypot(p.x-x,p.z-z)>1e-5)break;
  accepted++;
  const dir=new T.Vector3(p.x-oldPos.x,p.y-oldPos.y,p.z-oldPos.z),dist=dir.length();
  for(const lift of probes){
   ray.set(new T.Vector3(oldPos.x,oldPos.y+lift,oldPos.z),dir.clone().normalize());
   ray.near=0;ray.far=dist+1e-6;
   const orig=ray.intersectObject(old);
   if(lift===1.68&&orig.length){
    assert.deepEqual(orig[0].point.toArray().map(n=>+n.toFixed(5)),fixture.impact);
    oldHits++;
   }
   newHits+=ray.intersectObjects(objects,false).length;
  }
 }
 assert(accepted>=22,'could not exercise trial 46');assert.equal(oldHits,1,'pre-fix witness no longer reproduced');assert.equal(newHits,0);
 for(const v of [13.2,8.2]){
  const [x,z]=local(-5.62,v),camera=new T.PerspectiveCamera(60,1.6,.065,180);
  camera.position.set(x,campusGroundHeight(x,z)+1.68,z);camera.rotation.set(.058,gateEntranceYaw,0,'YXZ');camera.updateMatrixWorld(true);
  for(const t of [-.47,0,.47]){
   const face=point(plate,t,0),uv=face.clone().project(camera);
   assert(Math.abs(uv.x)<.95&&Math.abs(uv.y)<.95,'plate leaves the ordinary approach view: '+uv.toArray());
   const gaze=face.clone().sub(camera.position);
   ray.set(camera.position,gaze.clone().normalize());ray.near=.001;ray.far=gaze.length()+.0001;
   assert(ray.intersectObject(plate).length,'plate invisible from arrival direction');
   assert.equal(ray.intersectObjects(clamps,false).length,0,'clamp is in front of the sign');
  }
 }
 t.diagnostic(JSON.stringify({presentAsset:true,accepted,legacyEyeClips:oldHits,currentBodyRayHits:newHits,bottom:2.205}));
});
test('No-GLB fallback keeps Present at the original pose; only Aftermath moves',()=>{
 const {scene,present,after}=assemble(true,false);
 assert.equal(scene.getObjectByName('GATE 1'),undefined);
 const old=present.getObjectByName('GATE 1'),fixed=after.getObjectByName('GATE 1');
 assert(old?.isMesh&&fixed?.isMesh);
 const [x,z]=local(-7.35,1.93),[a,b]=local(-8.87,1.949),orig=point(old),modern=point(fixed);
 eq(orig.x,x);eq(orig.y,1.77);eq(orig.z,z);eq(modern.x,a);eq(modern.y,2.43);eq(modern.z,b);
});
