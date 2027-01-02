import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {locateActivityStations,activityBeat,makeActivityRig,diningFurniture} from '../src/life-student-activities.mjs';
import {StudentGroup} from '../src/life-student-model.mjs';
import {installDiners,tableGroups} from '../src/block-l/table-life.mjs';
import {washBay} from '../src/block-l/placement.mjs';
import {buildYumYum} from '../src/yum-yum.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {campusProfile,campusGroundHeight,worldV7} from '../src/campus-height.mjs';
import {createVerticalMover,createSupportField} from '../src/vertical-motion.mjs';
function diningHall(lite){
 const root=new T.Group(),scene=new T.Group(),present=new T.Group(),after=new T.Group(),surfaces=[],colliders=[];
 root.add(scene,present,after);
 buildYumYum(T,{scene,present,after,lite,highRelief:true,block:(x,z,w,d,yaw)=>colliders.push({x,z,w,d,yaw}),support:s=>surfaces.push({...s,y:s.y+campusProfile(...s.gradeAnchor)})});
 gradeLegacyScene(T,{roots:[scene,present,after],grade:campusProfile,makeGround:false});
 const field=createSupportField({surfaces,ground:campusGroundHeight}),mover=createVerticalMover({field,colliders,world:worldV7});
 return {root,mover,stations:locateActivityStations(T,root,mover)};
}
for(const lite of [true,false])test('Yum Yum · clear east aisle, shared meals and study groups · lite='+lite,()=>{
 const {root,mover,stations}=diningHall(lite);
 const seats=tableGroups(diningFurniture(T,root),stations);
 for(const task of ['lunch','phone','laptop'])assert.ok(seats.filter(s=>s.task===task).length>=3,task);
 for(const seat of seats){
  assert(!stations.some(s=>Math.hypot(s.x-seat.x,s.z-seat.z)<.49));
  for(const z of [-2.63,2.95])assert(Math.hypot(seat.x+51.01,seat.z-z)>.49);
 }
 for(const [x,z,d] of [[-49.72,5.9,-25],[-47.78,-8.7,-2.4],[-46.8,-8.7,-2.4]]){
  const p={bodyHeight:1.76};
  assert(mover.place(p,{x,z,id:z<0?'yum-rear':'yum-hall'}));
  mover.move(p,0,d,1);
  assert(Math.abs(p.z-z-d)<.01,'blocked at '+p.x+' '+p.z);
 }
 const p={x:-49.72,y:seats[0].y,z:-3.75};
 assert(!mover.open(washBay.x,p.y,washBay.z,1.76));
 assert(mover.open(washBay.binX,p.y,washBay.binZ,1.76));
 const diners=installDiners(T,root,seats,false),group=root.getObjectByName('Yum Yum / table groups');
 diners.tick(1,p,0,12.5,true);
 const count=group.getObjectByName('Head').count;
 assert(count>=10);
 assert(group.children.length<=14);
 for(const m of group.children)assert(m.count<=m.instanceMatrix.count&&m.instanceMatrix.array.every(Number.isFinite));
 diners.tick(2,p,0,18,true);assert(group.getObjectByName('Head').count<count);
 diners.tick(3,p,0,1,true);assert(!group.visible);
 diners.tick(4,p,1,12,true);assert(!group.visible);
 diners.dispose();assert(!group.parent);
});
test('in both campus presets each diner occupies an actual furnished seat, facing a real meal',()=>{
 for(const lite of [true,false]){
  const diners=diningHall(lite).stations.filter(p=>p.kind==='eat');assert.equal(diners.length,4);
  for(const p of diners){
   assert(Math.abs(p.seat-.4665)<.003);assert(Math.abs(p.tray.y-p.y-.794)<.004);
   const dx=p.tray.x-p.x,dz=p.tray.z-p.z,d=Math.hypot(dx,dz);
   assert(d>.45&&d<.8);assert((dx*Math.sin(p.heading)+dz*Math.cos(p.heading))/d>.82);
  }
 }
});
test('every role has a distinct routine and reduced motion freezes its phase',()=>{
 for(const role of ['eat','wait','read','talk']){
  const actions=new Set(Array.from({length:60},(_,i)=>activityBeat(role,i*.51,8).action));assert(actions.size>1);
  assert.deepEqual(activityBeat(role,0,8,true),activityBeat(role,850,8,true));
 }
 assert.notEqual(activityBeat('talk',2,8).action,activityBeat('talk',2,9).action);
});
function actualRestRig(wrapper=new T.Group()){
 // Read the joint hierarchy/transforms directly from the shipped binary, without
 // requiring a graphics context/image decoder in the node unit-test process.
 const glb=fs.readFileSync(new URL('../src/assets/student-yuri.glb',import.meta.url));
 const j=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)));
 const nodes=j.nodes.map(n=>{const o=new T.Bone();o.name=n.name;o.position.fromArray(n.translation||[0,0,0]);o.quaternion.fromArray(n.rotation||[0,0,0,1]);o.scale.fromArray(n.scale||[1,1,1]);return o;});
 j.nodes.forEach((n,i)=>(n.children||[]).forEach(k=>nodes[i].add(nodes[k])));
 const pivot=new T.Group();wrapper.add(pivot);j.scenes[0].nodes.forEach(i=>pivot.add(nodes[i]));return {wrapper,pivot};
}
test('hidden students skip the scene matrix pass and wake in their current animated pose',()=>{
 const scene=new T.Scene(),cabin=new T.Group(),avatar=actualRestRig(new StudentGroup());
 scene.add(cabin);cabin.add(avatar.wrapper);
 const rig=makeActivityRig(T,avatar),wrist=rig.getBone('arm right wrist');
 const station={kind:'queue',position:0};
 let visits=0;
 wrist.updateMatrix=function(){visits++;T.Bone.prototype.updateMatrix.call(this);};
 scene.updateMatrixWorld(true);
 for(const hidden of [avatar.wrapper,cabin]){
  hidden.visible=false;
  cabin.position.x+=13;avatar.wrapper.rotation.y+=.81;
  rig.pose(station,{lift:.7,look:.05,breath:.003});
  const expected=wrist.getWorldPosition(new T.Vector3());
  wrist.matrixWorld.identity();visits=0;
  scene.updateMatrixWorld(true);
  assert.equal(visits,0);
  assert.equal(scene.getObjectById(wrist.id),wrist,'resources remain discoverable');
  hidden.visible=true;
  scene.updateMatrixWorld();
  assert.equal(visits,1);
  assert(new T.Vector3().setFromMatrixPosition(wrist.matrixWorld).distanceTo(expected)<1e-7);
 }
});
test('IK samples refresh a moving parent once and retain the same seated hand placement',()=>{
 const avatar=actualRestRig(),bus=new T.Group();bus.add(avatar.wrapper);
 const rig=makeActivityRig(T,avatar),station={kind:'ride',seat:.42},beat={lift:0,breath:.006,look:.14};
 const wrist=rig.getBone('arm right wrist'),tip=rig.getBone('arm right finger 3 b');
 const local=o=>bus.worldToLocal(o.getWorldPosition(new T.Vector3()));
 let updates=0;
 bus.updateMatrix=function(){updates++;T.Group.prototype.updateMatrix.call(this);};
 rig.pose(station,beat);
 const initialWrist=local(wrist),initialTip=local(tip);
 for(const angle of [.8,-1.27,2.34]){
  bus.position.set(31+angle,3,72);bus.rotation.set(.02,angle,-.03);
  updates=0;rig.pose(station,beat);
  assert.equal(updates,1,'a pose should not walk up to the bus on each finger adjustment');
  assert(local(wrist).distanceTo(initialWrist)<1e-6);
  assert(local(tip).distanceTo(initialTip)<1e-6);
 }
});
test('seated boarding riders suspend hidden IK and rejoin at the current time',async()=>{
 const {createCoachBoarders}=await import('../src/coach-boarding.mjs');
 const scene=new T.Scene(),bus=new T.Group(),cabin=new T.Group();scene.add(bus);bus.add(cabin);
 const walk=new T.AnimationClip('Walk',1,[]),avatars=[];
 const template={originalHeight:1.65,walk,stride:1.5,instantiate(){
  const a=actualRestRig(),mixer=new T.AnimationMixer(a.pivot);
  avatars.push(a);return {...a,mixer,action:mixer.clipAction(walk),clear(){mixer.stopAllAction();}};
 }};
 const make=()=>createCoachBoarders(T,scene,bus,cabin,{loadStudent:()=>template,lite:true,stop:{x:0,y:0,z:0,yaw:0}});
 const baseline=make(),subject=make(),near={x:0,z:0},far={x:80,z:80};
 try{
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(avatars.length,2);
  const advance=(n,p)=>{for(let i=0;i<n;i++){
   bus.rotation.y+=.01;
   baseline.update(.05,1,1,false,true,near);subject.update(.05,1,1,false,true,p);
  }};
  advance(170,near);
  assert.equal(subject.stats().seated,1);
  const [reference,rider]=avatars;
  let samples=0;
  rider.wrapper.updateMatrix=function(){samples++;T.Group.prototype.updateMatrix.call(this);};
  advance(30,far);
  assert.equal(subject.stats().actors[0].visible,false);
  assert.equal(samples,0,'no IK while the rider is hidden');
  advance(1,near);
  assert.equal(samples,1);
  assert.deepEqual(subject.stats(),baseline.stats());
  const rotations=a=>{const r=[];a.pivot.traverse(o=>{if(o.isBone)r.push(o.quaternion.toArray());});return r;};
  assert.deepEqual(rotations(rider),rotations(reference));
 }finally{baseline.dispose();subject.dispose();}
});
test('native GLB thighs rest above chair, shins under knees, wrist rises to mouth, reset restores gait rig',()=>{
 const {wrapper,pivot}=actualRestRig(),rig=makeActivityRig(T,{wrapper,pivot});assert(rig.usable);
 const V=()=>new T.Vector3(),pos=n=>rig.getBone(n).getWorldPosition(V()),original=pos('leg left ankle');
 const station={kind:'eat',seat:.4665,tray:{x:0,y:.794,z:.57}};
 const beat={lift:0,breath:0,look:0};
 rig.pose(station,beat);const hip=pos('leg left thigh'),knee=pos('leg left knee'),ank=pos('leg left ankle'),wrist=pos('arm right wrist');
 assert(Math.abs(hip.y-.5475)<.002);assert(knee.z-hip.z>.33);assert(knee.y-ank.y>.33);assert(ank.y>-.02&&ank.y<.19);
 assert(wrist.y>station.tray.y);rig.pose(station,{...beat,lift:1});
 const up=pos('arm right wrist'),head=pos('head neck upper');
 assert(up.y-wrist.y>.15);assert(head.distanceTo(up)<.20);
 // Previously this type of pooled skeleton could carry its bent legs into a walk.
 rig.reset();assert(original.distanceTo(pos('leg left ankle'))<1e-5);
});
test('a walking student arrives at the bus bay, dwells and departs in both directions with no position jump',async()=>{
 const {stopOnWalk}=await import('../src/life-student-activities.mjs');
 const {lifeRouteClock}=await import('../src/campus-life.mjs');const stop={s:4,duration:6,kind:'wait'};
 const at=t=>stopOnWalk(10,t,1,stop,lifeRouteClock);
 assert(at(3.99).moving);assert.equal(at(4).activity.kind,'wait');assert.equal(at(9.99).s,4);
 assert(Math.abs(at(10.01).s-4.01)<.001);
 assert.equal(at(23.81).dir,-1);assert.equal(at(23.81).activity.kind,'wait');assert(Math.abs(at(29.81).s-3.99)<.001);
});
test('100 repeated meal cycles do not accumulate forearm twist',()=>{
 const avatar=actualRestRig(),rig=makeActivityRig(T,avatar);avatar.wrapper.rotation.y=-1.76;
 const station={kind:'eat',seat:.4665,tray:{x:-.54,y:.794,z:-.1}},beat={lift:.11,look:.21,breath:.005};
 rig.pose(station,beat);const forearm=rig.getBone('arm right elbow'),first=forearm.quaternion.clone();
 for(let i=0;i<100;i++)rig.pose(station,activityBeat('eat',i*.32,12));
 rig.pose(station,beat);assert(first.angleTo(forearm.quaternion)<.0001);
});
test('utensil is held at the posed middle knuckle at every tested bite height',()=>{
 const avatar=actualRestRig(),rig=makeActivityRig(T,avatar),prop=new T.Group();avatar.wrapper.add(prop);
 const station={kind:'eat',seat:.4665,tray:{x:.18,y:.794,z:.55}};
 avatar.wrapper.rotation.y=.91; avatar.wrapper.scale.setScalar(.94);
 for(const lift of [0,.5,1]){
  rig.pose(station,{lift,look:0,breath:0},prop);
  const grip=rig.getBone('arm right finger 3 b').getWorldPosition(new T.Vector3());
  assert(grip.distanceTo(prop.getWorldPosition(new T.Vector3()))<.008);
 }
});
test('coach passenger uses actual bent legs, hands near lap and relaxed changing head pose',()=>{
 const avatar=actualRestRig(),rig=makeActivityRig(T,avatar);
 const station={kind:'ride',seat:.42},beat={lift:0,breath:0,look:0};
 rig.pose(station,beat);const p=n=>rig.getBone(n).getWorldPosition(new T.Vector3());
 const hip=p('leg left thigh'),knee=p('leg left knee'),ank=p('leg left ankle'),wrist=p('arm right wrist');
 assert(Math.abs(hip.y-.501)<.005);assert(knee.z-hip.z>.32&&knee.y-ank.y>.32);
 assert(wrist.y<hip.y+.30&&wrist.y>hip.y-.10);assert(ank.y>-.10&&ank.y<.22);
 const head=rig.getBone('head neck lower'),rest=head.quaternion.clone();rig.pose(station,{...beat,look:.35,breath:.01});assert(head.quaternion.angleTo(rest)>.2);
});
test('coach lap pose separates both hands, aligns palms over their own thighs and relaxes each real finger chain',()=>{
 const a=actualRestRig(),rig=makeActivityRig(T,a);rig.pose({kind:'ride',seat:.42},{lift:0,breath:0,look:0});
 const p=n=>rig.getBone(n).getWorldPosition(new T.Vector3());
 for(const [side,sign] of [['left',1],['right',-1]]){
  const wrist=p('arm '+side+' wrist'),mid=p('arm '+side+' finger 3 a'),idx=p('arm '+side+' finger 2 a'),pink=p('arm '+side+' finger 5 a');
  assert(wrist.x*sign>.075);assert(mid.z-wrist.z>.05);assert(Math.abs(mid.y-wrist.y)<.04);
  assert((idx.x-pink.x)*sign<-.035);assert(Math.abs(idx.y-pink.y)<.025);
  // The left middle finger is named a->c->b in the actual rig; follow hierarchy.
  for(let i=2;i<=5;i++){const root=rig.getBone('arm '+side+' finger '+i+' a'),next=root.children.find(o=>o.isBone),tip=next.children.find(o=>o.isBone);const q=root.getWorldPosition(new T.Vector3()),r=next.getWorldPosition(new T.Vector3()),s=tip.getWorldPosition(new T.Vector3());assert(r.z>q.z&&s.z>r.z&&s.y<q.y+.002);}
 }
 assert(p('arm left wrist').x-p('arm right wrist').x>.16);
});
test('driver sits on driver cushion and reaches both sides of wheel without hand overlap',()=>{
 const a=actualRestRig(),rig=makeActivityRig(T,a);
 const st={kind:'drive',seat:.46,wheel:{x:0,y:.75,z:.42},radius:.18};
 for(const steer of [-.4,0,.4]){rig.pose(st,{lift:0,breath:.001,look:steer*.12,steer});const p=n=>rig.getBone(n).getWorldPosition(new T.Vector3());
  assert(Math.abs(p('leg left thigh').y-.541)<.005);
  const L=p('arm left wrist'),R=p('arm right wrist');assert(L.x-R.x>.22);assert(L.z>.28&&R.z>.28);
  assert(Math.abs(L.y-.75)<.16&&Math.abs(R.y-.75)<.16);
 }
});

test('queue followers settle hands at their sides; ordering raises just one wrist with real relaxed finger joints',()=>{
 const a=actualRestRig(),rig=makeActivityRig(T,a),beat={lift:0,look:0,breath:0};
 const p=n=>rig.getBone(n).getWorldPosition(new T.Vector3());
 rig.pose({kind:'queue',position:1},beat);
 for(const side of ['left','right']){
  const elbow=p('arm '+side+' elbow'),wrist=p('arm '+side+' wrist'),shoulder=p('arm '+side+' shoulder 2');
  assert(elbow.y-wrist.y>.17);assert(Math.abs(wrist.z-shoulder.z)<.20);
  const f=rig.getBone('arm '+side+' finger 3 a'),j=f.children.find(o=>o.isBone),tip=j.children.find(o=>o.isBone);
  const segments=[j.getWorldPosition(new T.Vector3()).sub(f.getWorldPosition(new T.Vector3())),tip.getWorldPosition(new T.Vector3()).sub(j.getWorldPosition(new T.Vector3()))];
  assert(segments[0].angleTo(segments[1])>.06,'fingers must not be rigidly collinear');
 }
 const initialRight=p('arm right wrist'),initialLeft=p('arm left wrist');
 rig.pose({kind:'queue',position:0},{...beat,lift:1});
 assert(p('arm right wrist').y-initialRight.y>.12);
 assert(p('arm right wrist').z-initialRight.z>.12);
 assert(p('arm left wrist').distanceTo(initialLeft)<.01);
});
