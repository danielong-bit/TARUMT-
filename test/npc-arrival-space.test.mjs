import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildWorld} from '../src/world.mjs';
import {installRimba,RIMBA_ARRIVAL} from '../src/campus-packs/rimba.mjs';
import {campusGroundHeight as ground,campusProfile as grade,worldV7,configureCampusCuts} from '../src/campus-height.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {campusLifeRoutes,preflightLifeRoute,installCampusLife} from '../src/campus-life.mjs';
import {createGuideTravel,guideArrivals} from '../src/guide-travel.mjs';
import {ARRIVAL_CLEARANCE,AVOID_RADIUS,arrivalSpaceClear,reserveYieldArrival} from '../src/life-student-yield.mjs';
import {STORY_ID} from '../src/campus-story.mjs';
import {buildYumYum} from '../src/yum-yum.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {locateYumQueues} from '../src/block-l/service-life.mjs';

const bounds={left:-400,right:400,near:-200,far:200};
function flatMover(world=bounds){return createVerticalMover({field:createSupportField({ground:()=>0}),world});}
function fakeTemplate(){
 const walk=new T.AnimationClip('Walk',1,[]);
 return {originalHeight:1.65,walk,stride:1.5,dispose(){},instantiate(){
  const wrapper=new T.Group(),pivot=new T.Group();wrapper.add(pivot);
  const mixer=new T.AnimationMixer(pivot);return {wrapper,pivot,mixer,action:mixer.clipAction(walk),clear(){mixer.stopAllAction();mixer.uncacheRoot(pivot);}};
 }};
}
async function useLife(mover,scene,preparedRoutes,fn){
 const old=globalThis.document;
 // Existing non-rendering campus-life tests use the same shadow canvas shim;
 // the collision, support, player travel and all life scheduling are real.
 globalThis.document={createElement:()=>({width:64,height:64,getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
 let life;
 try{life=installCampusLife(T,scene,{mover,lite:true,reduce:false,loadStudent:()=>Promise.resolve(fakeTemplate()),preparedRoutes});await life.ready;
  const camera=new T.PerspectiveCamera(),tick=(t,dt,p,options={})=>{camera.position.set(p.x,p.y+1.68,p.z);camera.rotation.y=0;camera.updateMatrixWorld();life.tick(t,dt,p,camera,0,{hour:12.5,interactionAllowed:false,...options});};
  await fn(life,tick);
 }finally{life?.dispose();if(old===undefined)delete globalThis.document;else globalThis.document=old;}
}
function prepared(name,points,count,mover){
 const route=preflightLifeRoute(points,mover);assert(route);return {name,points,count,route};
}
const at=(m,x,z)=>{const p={bodyHeight:1.76};assert(m.place(p,{x,z,id:'ground'}));return p;};
const separation=(a,p)=>Math.hypot(a.x-p.x,a.z-p.z);
const named=(life,name)=>life.stats().visibleActors.find(a=>a.location===name);
function rimbaFixture(){
 // The existing Rimba acceptance builds the same authored geometry and real
 // grade/mover (no arbitrary flat Rimba). This isolated route fixture avoids
 // relying on unrelated geometry, GPU visibility or actor model loading.
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),mat=name=>new T.MeshBasicMaterial({name,side:T.DoubleSide}),unit=new T.BoxGeometry(),plane=new T.PlaneGeometry(),surfaces=[],colliders=[];
 const a={scene,present,after,highRelief:true,lite:false,mat,canvasMat:mat,rng:()=>.47,
  box(x,y,z,w,h,d,m,r=0){const o=new T.Mesh(unit,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=r;scene.add(o);return o;},
  flat(x,z,w,d,m,y=0){const o=new T.Mesh(plane,m);o.position.set(x,y,z);o.scale.set(w,d,1);o.rotation.x=-Math.PI/2;scene.add(o);return o;},
  sign(){},terrainCut(){},support:s=>surfaces.push({...s,y:s.y+grade(...s.gradeAnchor??[s.x,s.z])}),
  block(x,z,w,d,yaw=0,range={}){const b={x,z,w,d,yaw,...range};for(const k of ['minY','maxY'])if(b[k]!==undefined)b[k]+=grade(...b.gradeAnchor??[x,z]);colliders.push(b);}
 };
 buildWorld(T,a);installRimba(T,a);
 return {scene,mover:createVerticalMover({field:createSupportField({ground,surfaces}),colliders,world:worldV7})};
}

test('arrival reservation is a support-checked bounded sidestep, cannot invent space in a pocket',()=>{
 const field=createSupportField({ground:(x,z)=>.08*x}),mover=createVerticalMover({field,world:bounds,colliders:[{x:.6,z:0,w:.2,d:1.3}]});
 const feet=at(mover,0,0),p=at(mover,-.1,0),anchor={...feet,dx:0,dz:1},before={...p};
 const fixed=reserveYieldArrival(mover,feet,anchor,p);assert(fixed);assert(separation(fixed,p)>=ARRIVAL_CLEARANCE);
 assert(separation(fixed,anchor)<=AVOID_RADIUS+.001);assert(mover.open(fixed.x,fixed.y,fixed.z));assert.equal(fixed.y,.08*fixed.x);assert.deepEqual(p,before);
 const pocket=flatMover({left:-.5,right:.5,near:-.5,far:.5}),atPocket=at(pocket,0,0);
 assert.equal(reserveYieldArrival(pocket,atPocket,{...atPocket,dx:1,dz:0},atPocket),null);
 assert(arrivalSpaceClear(.1,1.4));assert(!arrivalSpaceClear(.1,.1));
});

test('new moving walker cannot render inside stationary player, ordinary nearby approach never hides existing walker',async()=>{
 const m=flatMover(),p=at(m,-.2,0),route=prepared('Test straight walk',[[-2,0],[2,0]],1,m);
 await useLife(m,new T.Group(),[route],(life,tick)=>{
  tick(0,.016,p);let a=named(life,route.name);
  assert(a&&separation(a,p)>=ARRIVAL_CLEARANCE,'new appearing walker must start with valid clearance');
  assert(m.open(a.x,a.y,a.z));assert.equal(a.yielding,true);
  const current=at(m,a.x,a.z);Object.assign(p,current);
  tick(.016,.016,p);a=named(life,route.name);
  assert(a,'ordinary approach to previously rendered actor must not hide it');
  assert(separation(a,p)<ARRIVAL_CLEARANCE,'ordinary yielding should remain gradual, not a teleport');
  const before={...p};life.reserveArrival();tick(.032,.016,p);
  const reserved=named(life,route.name);
  assert(reserved&&separation(reserved,p)>=ARRIVAL_CLEARANCE,'explicit arrival at already visible walker must reserve room');
  assert.deepEqual(p,before);
 });
});

test('fixed story station defers only exceptional arrival into its own position and is accessible when the player backs away',async()=>{
 const m=flatMover(),p=at(m,-31.95,-81.13);
 await useLife(m,new T.Group(),[],(life,tick)=>{
  life.setStoryState({enabled:true,phase:'library'});
  life.reserveArrival();tick(0,.016,p);
  assert(!life.stats().visibleActors.some(a=>a.storyId===STORY_ID),'story actor must not overlap guide/player body');
  Object.assign(p,at(m,-31.95,-79.98));tick(.05,.05,p);
  const story=life.stats().visibleActors.find(a=>a.storyId===STORY_ID);
  assert(story);assert.equal(story.x,-31.95);assert.equal(story.z,-81.13);assert.equal(story.role,'read');
  Object.assign(p,at(m,-31.95,-81.13));tick(.10,.05,p);
  assert.equal(life.stats().visibleActors.find(a=>a.storyId===STORY_ID)?.id,story.id,'normal approach must not hide story actor');
 });
});

test('actual Rimba guide arrival preserves exact pose and reserves real graded route terminus on the first frame',async tlog=>{
 const {scene,mover}=rimbaFixture(),name='Rimba walk',raw=campusLifeRoutes.find(r=>r[0]===name),r=prepared(name,raw[1],raw[2],mover);
 const node=guideArrivals().find(n=>n.key==='rimba'),p=at(mover,-114,18.3);
 const travel=createGuideTravel({mover,player:p,nodes:[node],readView:()=>({yaw:0,pitch:0})});
 const end=r.route.samples.at(-1);
 assert(separation(end,RIMBA_ARRIVAL)<.32,'fixture must exercise actual intersecting Rimba route and guide pose');
 await useLife(mover,scene,[r],(life,tick)=>{
  // Let the seeded actor reach and pause at the *actual* route endpoint
  // instead of spawning a fake NPC at the target. Player stays outside radius.
  let t=0,phase=r.route.length/1.02*.45/2;
  for(;t<=r.route.length/1.02-phase+.5;t+=.05)tick(t,.05,p);
  const waiting=life.stats().visibleActors.find(a=>a.id===0);
  assert(waiting&&!waiting.moving);assert(separation(waiting,RIMBA_ARRIVAL)<.32);
  assert(travel.ready('rimba'));const pose=travel.jump('rimba');assert(pose);
  assert.equal(p.x,node.x);assert.equal(p.z,node.z);assert.equal(p.supportId,'ground');
  const original={...p};life.reserveArrival();tick(t,.016,p);
  const visible=life.stats().visibleActors.find(a=>a.id===waiting.id);
  assert(visible,'Rimba has usable real space, so the arriving walker stays visible');
  assert(separation(visible,p)>=ARRIVAL_CLEARANCE,'first live frame must clear the arrival body/camera');
  assert(separation(visible,end)<=AVOID_RADIUS+.001);assert(mover.open(visible.x,visible.y,visible.z));
  tlog.diagnostic(JSON.stringify({arrival:[p.x,p.y,p.z],routeEndpoint:[end.x,end.y,end.z],oldStationDistance:separation(end,p),reservedDistance:separation(visible,p),support:'ground'}));
  assert.equal(visible.y,ground(visible.x,visible.z));assert.deepEqual(p,original);
  for(let i=1;i<=30;i++)tick(t+i*.05,.05,p);
  assert(life.stats().visibleActors.some(a=>a.id===waiting.id&&a.distance>=ARRIVAL_CLEARANCE));
  assert(travel.back());life.reserveArrival();tick(t+1.6,.05,p);
  assert(Math.hypot(p.x+114,p.z-18.3)<1e-8,'previous spot remains exact');
 });
});

test('actual Yum queue retains role and workers, only an exceptional too-close arrival defers the customer',async()=>{
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),host=new T.Group(),surfaces=[],colliders=[],cuts=[];
 host.add(scene,present,after);
 buildYumYum(T,{scene,present,after,lite:true,highRelief:true,block:(x,z,w,d,yaw,range)=>colliders.push({x,z,w,d,yaw,...range}),
  support:s=>surfaces.push({...s,y:s.y+grade(...s.gradeAnchor)}),terrainCut:r=>cuts.push({...r,delta:null,feather:.1})});
 configureCampusCuts(cuts);gradeLegacyScene(T,{roots:[scene,present,after],grade,makeGround:false});
 const m=createVerticalMover({field:createSupportField({surfaces,ground}),colliders,world:worldV7});
 const queues=locateYumQueues(m);assert.equal(queues.length,4);
 const q=queues.find(a=>a.position===1),spots=[];
 // Find a legal apron vector away from every other actual queue actor.
 for(let i=0;i<16&&!spots.length;i++){
  const angle=Math.PI*i/8,c=Math.cos(angle),s=Math.sin(angle);
  const p=[.68,.9].map(r=>{const a={bodyHeight:1.76};return m.place(a,{x:q.x+r*c,z:q.z+r*s,id:'yum-rear'})?a:null;});
  if(p.every(x=>x&&queues.every(b=>b===q||separation(x,b)>.74)))spots.push(...p);
 }
 assert.equal(spots.length,2,'real food queue has a legal near and back-out approach');
 const [near,safe]=spots,p={...safe};
 await useLife(m,host,[],(life,tick)=>{
  const actor=()=>life.stats().visibleActors.find(a=>a.role==='queue'&&separation(a,q)<1e-6);
  tick(0,.05,p);const before=actor();assert(before);assert.equal(life.stats().foodService.visible,2);
  Object.assign(p,near);tick(.05,.05,p);assert.equal(actor()?.id,before.id,'ordinary queue approach preserves actor');
  life.reserveArrival();tick(.10,.05,p);assert(!actor(),'exceptional arrival must clear queue body');assert.equal(life.stats().foodService.visible,2);
  Object.assign(p,safe);tick(.15,.05,p);assert.equal(actor()?.id,before.id,'same customer returns at its exact counter position');
  assert.equal(life.stats().visibleActors.filter(a=>a.role==='queue').length,4);
 });
});
