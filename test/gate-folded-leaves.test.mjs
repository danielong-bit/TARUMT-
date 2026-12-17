import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {buildGate} from '../src/gate.mjs';
import {parseGate} from '../src/gate-model.mjs';
import {gateAssembly,gateCenter,gatePoint} from '../src/gate-alignment.mjs';
import {campusGroundHeight,worldV7} from '../src/campus-height.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';

const glb=readFileSync(new URL('../src/assets/gate1-blender.glb',import.meta.url));
const asset=await parseGate(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength));
const local=(u,v)=>gatePoint(gateCenter[0]+u,gateCenter[1]+v);
function assemble(gateVisual,lite){
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),colliders=[];
 const mat=(name,color)=>new T.MeshStandardMaterial({name,color});
 const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),add=(geo,x,y,z,m)=>{
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);scene.add(o);return o;
 };
 const api={scene,present,after,colliders,gateVisual,lite,mat,canvasMat:mat,rng:()=>.43,sign(){},
  box(x,y,z,w,h,d,m,yaw=0){const o=add(cube,x,y,z,m);o.scale.set(w,h,d);o.rotation.y=yaw;return o;},
  flat(x,z,w,d,m,y=0){const o=add(plane,x,y,z,m);o.scale.set(w,d,1);o.rotation.x=-Math.PI*.5;return o;},
  block:(x,z,w,d,yaw)=>colliders.push({x,z,w,d,yaw}),
 };
 gateAssembly(T,api,...gateCenter,buildGate,()=>{});
 for(const group of [scene,present,after])group.updateMatrixWorld(true);
 return {scene,present,after,colliders};
}
const create=colliders=>createVerticalMover({field:createSupportField({ground:campusGroundHeight}),colliders,world:worldV7});
function reach(m,{u,from,to,height}){
 const [x,z]=local(u,from),[goalX,goalZ]=local(u,to),p={bodyHeight:height};
 assert(m.place(p,{x,z,id:'ground'}),'playable approach launch '+[u,from,height]);
 for(let i=1;i<=60;i++){
  const t=i/60,mx=x+(goalX-x)*t,mz=z+(goalZ-z)*t;
  m.move(p,mx-p.x,mz-p.z);
 }
 return Math.hypot(p.x-goalX,p.z-goalZ);
}

for(const lite of [true,false])test('Gate 1: fitted stowed leaves stop passage only over visible steel; lite='+lite,()=>{
 const {present,after,colliders}=assemble(asset,lite),fixed=create(colliders);
 assert(present.getObjectByName('Gate 1 / Blender model'));
 for(const side of [-1,1])for(const height of [1.18,1.76])for(const [from,to] of [[3.55,.37],[.37,3.55]]){
  for(const u of [12.08,12.45,12.90,13.22]){
   assert(reach(fixed,{u:u*side,from,to,height})<1e-6,'a player should pass the visible free corner '+[u,side,height,from]);
  }
  for(const u of [7.52,9.69,11.64]){
   assert(reach(fixed,{u:u*side,from,to,height})>.50,'the visible folded lattice remains solid '+[u,side,height,from]);
  }
 }
 const leaves=after.children.flatMap(o=>{const a=[];o.traverse(n=>{if(n.name==='Gate 1 / aligned weathered stowed leaves')a.push(n);});return a;});
 assert(leaves.length===1,'the abandoned silhouette must match the same envelope');
});

test('Gate 1: the no-GLB procedural fallback retains its original stowed fence and physical reach',()=>{
 const {present,after,colliders}=assemble(null,true),m=create(colliders);
 assert(!present.getObjectByName('Gate 1 / Blender model'));
 assert(!after.getObjectByName('Gate 1 / aligned weathered stowed leaves'));
 for(const side of [-1,1])for(const [from,to] of [[3.55,.37],[.37,3.55]]){
  assert(reach(m,{u:12.45*side,from,to,height:1.76})>.5,'no-asset fallback still displays the wider lattice');
 }
});
