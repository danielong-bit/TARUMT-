import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildYumYum,YUM_YUM_ROUTES} from '../src/yum-yum.mjs';
import {campusProfile,campusGroundHeight,configureCampusCuts,worldV7} from '../src/campus-height.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {YUM_SERVICE_STALLS} from '../src/block-l/counters.mjs';
import {locateYumQueues,yumQueueStepClear,resolveYumQueueStep,yumServiceOpen,yumQueueScheduled,yumQueueBeat,yumQueueMayDraw,yumStaffPose,installYumStaff} from '../src/block-l/service-life.mjs';

function fixture(lite){
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),root=new T.Group(),surfaces=[],colliders=[],cuts=[];
 root.add(scene,present,after);
 const model=buildYumYum(T,{scene,present,after,lite,highRelief:true,block:(x,z,w,d,yaw,range)=>colliders.push({x,z,w,d,yaw,...range}),support:s=>surfaces.push({...s,y:s.y+campusProfile(...s.gradeAnchor)}),terrainCut:r=>cuts.push({...r,delta:null,feather:.1})});
 configureCampusCuts(cuts);gradeLegacyScene(T,{roots:[scene,present,after],grade:campusProfile,makeGround:false});
 const field=createSupportField({surfaces,ground:campusGroundHeight}),mover=createVerticalMover({field,colliders,world:worldV7});
 return {root,model,field,mover};
}
test('wider Yum Yum service lane supports four customers and a separate complete walking path',()=>{
 for(const lite of [true,false]){
  const {model,field,mover}=fixture(lite),queue=locateYumQueues(mover);
  assert.equal(queue.length,4);assert.equal(model.counts.stalls,6);assert(model.counts.tables>=40);assert(model.counts.chairs>=160);
  for(const a of queue){
   assert(field.at(a.x,a.z).some(q=>q.id==='yum-rear'&&Math.abs(q.y-a.y)<.001));assert(mover.open(a.x,a.y,a.z,1.76));
   assert(YUM_SERVICE_STALLS.some(stall=>a.stall===stall[0]));
   for(const b of queue.filter(b=>b!==a))assert(Math.hypot(a.x-b.x,a.z-b.z)>.90);
  }
  const path=YUM_YUM_ROUTES['service-queue'];
  for(const points of [path,[...path].reverse()]){
   const [x,z]=points[0],feet={bodyHeight:1.76};
   assert(field.at(x,z).some(q=>q.id.startsWith('yum-')&&mover.place(feet,{x,z,id:q.id})));
   for(let i=1;i<points.length;i++){
    const [ax,az]=points[i-1],[bx,bz]=points[i],n=Math.ceil(Math.hypot(bx-ax,bz-az)/.07);
    for(let j=1;j<=n;j++){
     const before={...feet},x=ax+(bx-ax)*j/n,z=az+(bz-az)*j/n;
     mover.move(feet,x-feet.x,z-feet.z,.04);
     assert(Math.hypot(feet.x-x,feet.z-z)<.003,'Blocked furniture or support near '+x+','+z);
     assert(yumQueueStepClear(before,feet,queue),'Queue occupies reserved bypass near '+x+','+z);
    }
   }
  }
 }
});
test('queue is absent without a real supported cafeteria; all four customers appear during lunch and afternoon',()=>{
 const flat=createVerticalMover({field:createSupportField({ground:()=>0})});
 assert.deepEqual(locateYumQueues(flat),[]);
 for(const hour of [0,7.25,17,23])assert(!yumServiceOpen(hour));
 assert(yumServiceOpen(7.5));assert(yumServiceOpen(null));
 for(const hour of [7.5,12,15.75])assert(yumQueueScheduled(hour,{position:0}));
 assert(!yumQueueMayDraw(.2,0,true),'exceptional landing must not put camera inside actor');
 assert(!yumQueueMayDraw(.6,0,false));assert(yumQueueMayDraw(.66,0,true));assert(yumQueueMayDraw(.69,0,false));assert(yumQueueMayDraw(.2,1,false));
 assert(!yumQueueScheduled(8,{position:1}));assert(yumQueueScheduled(12,{position:1}));assert(yumQueueScheduled(15,{position:1}));assert(!yumQueueScheduled(16.75,{position:1}));
});
test('queue contact sweeps fast motion, admits tangential walking and lets teleported players escape',()=>{
 const a={kind:'queue',x:0,y:0,z:0},far={kind:'queue',x:3,y:5,z:0};
 assert(!yumQueueStepClear({x:-2,y:0,z:0},{x:2,y:0,z:0},[a]));
 assert(yumQueueStepClear({x:-2,y:0,z:.67},{x:2,y:0,z:.67},[a]));
 assert(yumQueueStepClear({x:.2,y:0,z:0},{x:1,y:0,z:0},[a]));
 assert(yumQueueStepClear({x:1,y:0,z:0},{x:5,y:0,z:0},[far]));
 const flat=createVerticalMover({field:createSupportField({ground:()=>0})});
 const before={x:-1,y:0,z:.1,supportId:'ground',bodyHeight:1.76,groundSkin:0},p={...before};
 flat.move(p,2,.72);assert(resolveYumQueueStep(flat,p,before,[a]));
 assert(yumQueueStepClear(before,p,[a]));assert(Math.abs(p.x+1)<.001&&p.z>.8);
});
test('worker poses stay behind the counter, change continuously, freeze in reduced motion and have bounded scoped render life',()=>{
 for(const phase of [1,3]){
  assert.deepEqual(yumStaffPose(0,phase,true),yumStaffPose(200,phase,true));
  assert.notDeepEqual(yumStaffPose(0,phase),yumStaffPose(3,phase));
  for(let t=0;t<30;t+=.07)for(const p of [yumStaffPose(t,phase).right,yumStaffPose(t,phase).left]){
   assert(p.every(Number.isFinite));assert(p[2]<-.24&&p[2]>-.42);assert(p[1]>.99&&p[1]<1.40);
  }
 }
 const station={stall:3,position:0},follow={stall:3,position:1};
 for(const s of [station,follow]){
  const steps=Array.from({length:50},(_,i)=>yumQueueBeat(s,i*.45));
  assert(new Set(steps.map(x=>x.action)).size>=2);
  assert.deepEqual(yumQueueBeat(s,0,true),yumQueueBeat(s,560,true));
 }
 const {root,mover}=fixture(true),staff=installYumStaff(T,root,mover,true,false);
 assert.deepEqual(staff.stats(),{workers:2,visible:0});
 const p={x:-55,y:mover.field.at(-55,-15).find(s=>s.id==='yum-rear').y,z:-15};
 staff.tick(0,p,0,12);assert.equal(staff.stats().visible,2);
 const host=root.getObjectByName('Block L / active food service');assert(host.visible);
 for(const w of host.children){
  const [,layout]=/worker (\d+)$/.exec(w.name)||[];assert(YUM_SERVICE_STALLS.some(s=>s[0]===Number(layout)));
  assert.equal(w.position.y,p.y);w.updateMatrixWorld(true);const before=new T.Box3().setFromObject(w);
  assert(before.min.y>=p.y-.002&&before.max.y<=p.y+1.85);
  w.traverse(o=>{if(o.isMesh)assert(o.matrixWorld.elements.every(Number.isFinite));});
 }
 staff.hide();assert.equal(staff.stats().visible,0);staff.tick(3.1,p,0,12);assert.equal(staff.stats().visible,2);
 staff.tick(4,p,1,12);assert.equal(staff.stats().visible,0);
 staff.tick(5,p,0,22);assert.equal(staff.stats().visible,0);
 staff.tick(6,{...p,x:100},0,12);assert.equal(staff.stats().visible,0);
 staff.dispose();assert(!root.getObjectByName('Block L / active food service'));
});
