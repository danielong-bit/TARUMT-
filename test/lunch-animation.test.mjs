import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {makeLunchWardrobe} from '../src/life-student-model.mjs';
import {makeActivityRig} from '../src/life-student-activities.mjs';
import {fingerHinges} from '../src/life-student-fingers.mjs';
import {YUM_SERVICE_STALLS} from '../src/block-l/counters.mjs';
import {installYumStaff} from '../src/block-l/service-life.mjs';

test('A served portion stays behind the display while both workers share six batches',()=>{
 const root=new T.Group(),player={x:-55,y:-.718,z:-12};
 const staff=installYumStaff(T,root,{field:{at:()=>[{id:'yum-rear',y:player.y}]}},true,false);
 const group=root.getObjectByName('Block L / active food service');
 let draws=0;
 group.traverse(o=>{if(o.isMesh){assert(o.isInstancedMesh);draws++;}});
 assert.equal(draws,6);
 for(let i=0;i<85;i++){
  staff.tick(i/10,player,0,12);
  for(const worker of group.children){
   const bounds=new T.Box3();
   for(const mesh of worker.children){
    mesh.computeBoundingBox();bounds.union(mesh.boundingBox);
   }
   assert(bounds.max.z<-.012&&bounds.min.z>-.9,'worker overlaps glazing or back bench');
   assert(bounds.max.y<=1.85&&bounds.min.y>=-.0001);
  }
 }
 staff.dispose();
});

test('All 30 bound finger segments flex at the counter, repeat without drift and release on reset',()=>{
 const bytes=fs.readFileSync(new URL('../src/assets/student-yuri.glb',import.meta.url));
 const glb=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
 const nodes=glb.nodes.map(n=>{
  const bone=new T.Bone();bone.name=n.name;
  if(n.translation)bone.position.fromArray(n.translation);
  if(n.rotation)bone.quaternion.fromArray(n.rotation);
  if(n.scale)bone.scale.fromArray(n.scale);
  return bone;
 });
 glb.nodes.forEach((n,i)=>n.children?.forEach(c=>nodes[i].add(nodes[c])));
 const wrapper=new T.Group(),pivot=new T.Group();wrapper.add(pivot);
 glb.scenes[0].nodes.forEach(i=>pivot.add(nodes[i]));
 const rig=makeActivityRig(T,{wrapper,pivot}),hinges=fingerHinges(T,pivot);
 assert.equal(hinges.length,30);
 const capture=()=>hinges.map(({bone})=>bone.quaternion.clone().normalize());
 const rest=capture();
 function sample(handPhase,lift){
  rig.pose({kind:'queue',position:0},{handPhase,lift,breath:0,look:0});return capture();
 }
 const pose=sample(0,0),opening=sample(1.46,1),closing=sample(3.1,.42);
 for(let i=0;i<pose.length;i++){
  assert(Math.max(pose[i].angleTo(opening[i]),pose[i].angleTo(closing[i]))>.001);
 }
 const repeated=sample(0,0);
 repeated.forEach((q,i)=>assert(q.angleTo(pose[i])<1e-6));
 rig.reset();capture().forEach((q,i)=>assert(q.angleTo(rest[i])<1e-6));
});

test('Lunch fabric variants reuse the GLB texture, leave skin alone and restore the story outfit',()=>{
 const root=new T.Group(),base=new T.MeshStandardMaterial(),skin=new T.MeshStandardMaterial();
 base.name='dress';base.map=new T.Texture();skin.name='skin';
 const shirt=new T.Mesh(new T.BoxGeometry(),base),hand=new T.Mesh(new T.BoxGeometry(),skin);
 root.add(shirt,hand);
 const wardrobe=makeLunchWardrobe(),clothes=new Set();
 for(let i=0;i<20;i++)for(const stall of [1,3])for(const position of [0,1]){
  wardrobe.dress(root,{stall,position});
  assert.equal(shirt.material.map,base.map);assert.equal(hand.material,skin);
  clothes.add(shirt.material);
 }
 assert.equal(clothes.size,4);assert.equal(new Set([...clothes].map(c=>c.color.getHex())).size,4);
 wardrobe.dress(root,null);assert.equal(shirt.material,base);
 let freed=0;for(const m of clothes)m.addEventListener('dispose',()=>freed++);
 wardrobe.dispose();assert.equal(freed,3);
});


test('The six perpendicular serving counters do not share prep space',()=>{
 const regions=[];
 for(const [id,x,z,width,yaw] of YUM_SERVICE_STALLS){
  const s=Math.sin(yaw),c=Math.cos(yaw);
  const p={id,x:x-s*.493,z:z-c*.493,w:Math.abs(c)*width+Math.abs(s)*1.85,d:Math.abs(s)*width+Math.abs(c)*1.85};
  for(const q of regions)assert(Math.abs(q.x-p.x)>=(q.w+p.w)/2-1e-6||Math.abs(q.z-p.z)>=(q.d+p.d)/2-1e-6,
   'overlapping stall '+id+' and '+q.id);
  regions.push(p);
 }
 assert.equal(regions.length,6);
});
