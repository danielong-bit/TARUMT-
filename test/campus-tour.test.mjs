import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {CAMPUS_TOUR_START,CAMPUS_TOUR_LANDING,CAMPUS_TOUR_DURATION,CAMPUS_TOUR_EXTENDED_DURATION,campusTourChapters,campusTourLocationNames,createCampusTour} from '../src/campus-tour.mjs';
import {gateEntranceSpawn} from '../src/gate-alignment.mjs';
import {FLIGHT_LANDING} from '../src/arena-flight.mjs';
import {buildWorld,map,landmarks} from '../src/world.mjs';
import {buildArena} from '../src/arena.mjs';
import {applyCampusPacks} from '../src/campus-packs/index.mjs';
import {campusProfile,campusGroundHeight,configureCampusCuts,worldV7} from '../src/campus-height.mjs';
import {gateFooting} from '../src/pintu-paving.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';

const near=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,`${a} ≠ ${b}`);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);

test('campus tour starts at Gate 1, holds the logo, ends in the original validated landing column and keeps scratch/reduced motion contracts',()=>{
 const from=.076,to=.112,tour=createCampusTour(from,to),out={unused:true};
 assert.equal(tour.duration,CAMPUS_TOUR_DURATION);assert.equal(campusTourLocationNames.length,campusTourChapters.length);
 const a=tour.pose(0),b=tour.pose(CAMPUS_TOUR_DURATION);
 assert.deepEqual([a.x,a.z],gateEntranceSpawn);assert.equal(a.y,from);assert.deepEqual(CAMPUS_TOUR_START,{x:a.x,z:a.z,id:'ground'});
 assert.equal(CAMPUS_TOUR_LANDING,FLIGHT_LANDING);near(b.x,FLIGHT_LANDING.x);near(b.z,FLIGHT_LANDING.z);near(b.y,to);
 assert.deepEqual(tour.pose(-50),a);assert.deepEqual(tour.pose(500),b);
 assert.deepEqual(tour.pose(9),tour.pose(10),'stationary logo reveal is a single continuous hold');
 const at=tour.pose(18);assert.equal(tour.pose(18,false,out),out);assert.equal(out.unused,true);
 for(const [k,v] of Object.entries(at))assert.equal(out[k],v);
 assert.deepEqual(tour.pose(18,true),{...at,roll:0});assert.throws(()=>createCampusTour(NaN,to),TypeError);
});

test('camera position and unwrapped orientation are continuous; speed, vertical motion, pitch, and roll stay bounded',()=>{
 const tour=createCampusTour(.076,.112),n=Math.ceil(tour.duration*120),seen=new Set;let prev=tour.pose(0),speed=0,vertical=0,turn=0;
 seen.add(prev.chapter);
 for(let i=1;i<=n;i++){
  const t=Math.min(tour.duration,i/120),q=tour.pose(t);
  assert.ok([q.x,q.y,q.z,q.yaw,q.pitch,q.roll].every(Number.isFinite));
  speed=Math.max(speed,distance(q,prev)*120);vertical=Math.max(vertical,Math.abs(q.y-prev.y)*120);turn=Math.max(turn,Math.abs(q.yaw-prev.yaw)*120);
  assert.ok(Math.abs(q.pitch)<=1.25&&Math.abs(q.roll)<=.00800001);
  assert.ok(q.chapter===prev.chapter||q.chapter===prev.chapter+1);seen.add(q.chapter);prev=q;
 }
 assert.ok(speed<12,`peak speed ${speed}`);assert.ok(vertical<6.2,`peak vertical speed ${vertical}`);assert.ok(turn<.8,`peak heading rate ${turn}`);
 assert.deepEqual([...seen],campusTourChapters.map((_,i)=>i));
 // Septic easing has zero speed and roll at both sides of every join. The
 // approach and landing heights must never overshoot their key endpoints.
 for(const k of tour.keys){const p=tour.pose(k.t);assert.ok(distance(p,k)<1e-7);assert.equal(p.roll,0);for(const dt of [-.01,.01]){assert.ok(distance(p,tour.pose(k.t+dt))<.0001);assert.ok(Math.abs(p.yaw-tour.pose(k.t+dt).yaw)<.0001);}}
});

// Current source emission, not a hand-authored building replica. This is a
// conservative headless core fixture: it includes actual world/arena/campus
// pack collision registration, but omits DOM textures, ecology and late main
// installers. Full browser/mesh/occlusion validation remains a separate gate.
function currentCoreFixture(){
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),colliders=[],surfaces=[],cuts=[],mats=new Map(),geo=new T.BoxGeometry();
 let seed=13887;const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const mat=(name,color)=>{const key=name+color;if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({name,color}));return mats.get(key);};
 const api={scene,present,after,mat,canvasMat:mat,rng,lite:true,highRelief:true,dk6:true,scTutorial:true,seStudios:true,d108:true,gate2Street:true,citcSetback:true,
  box(x,y,z,w,h,d,m,angle=0){const q=new T.Mesh(geo,m);q.position.set(x,y,z);q.rotation.y=angle;q.scale.set(w,h,d);scene.add(q);return q;},
  flat(x,z,w,d,m,y=0){const q=new T.Mesh(new T.PlaneGeometry(w,d),m);q.position.set(x,y,z);q.rotation.x=-Math.PI/2;scene.add(q);return q;},
  sign(){},block(x,z,w,d,yaw=0,range={}){colliders.push({x,z,w,d,yaw,...range});},
  support(s){const q={...s};if(q.yEnd!==undefined){const d=q.axis==='x'?q.w:q.d,sl=(q.yEnd-q.y)/d;q.y=(q.yEnd+q.y)/2;q[q.axis==='x'?'slopeX':'slopeZ']=sl;}surfaces.push(q);},
  terrainCut(r){cuts.push({...r,feather:r.feather??.1,delta:null});}
 };
 buildWorld(T,api);buildArena(T,api);applyCampusPacks(T,api,{map,landmarks,lite:true,dem:true});configureCampusCuts(cuts);
 for(const s of surfaces)s.y+=campusProfile(...(s.gradeAnchor??[s.x,s.z]));
 for(const b of colliders){const y=campusProfile(...(b.gradeAnchor??[b.x,b.z]));if(b.minY!==undefined)b.minY+=y;if(b.maxY!==undefined)b.maxY+=y;}
 scene.updateMatrixWorld(true);const logo=scene.getObjectByName('Arena / freestanding entrance letters');assert.ok(logo?.isGroup);
 const logoBounds=new T.Box3().setFromObject(logo).translate(new T.Vector3(0,campusProfile(0,0),0));
 return {colliders,supports:surfaces,logoBounds};
}
function checkSwept(tour,mover){
 let count=0;
 for(let k=1;k<tour.keys.length;k++){
  const a=tour.keys[k-1],b=tour.keys[k],steps=Math.max(1,Math.ceil(distance(a,b)/.06));
  for(let i=0;i<=steps;i++){
   const f=i/steps,x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f,z=a.z+(b.z-a.z)*f;
   // Buffer is in addition to the ordinary player capsule. Keep unbounded
   // contact footprints here; the production air mover ignores these so this
   // independent corridor test is intentionally more restrictive.
   for(const [u,v] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])assert.ok(mover.open(x+u,y,z+v,1.76),`blocked at segment ${k}, ${[x+u,y,z+v].map(v=>v.toFixed(3))}`);
   count++;
  }
 }
 assert.ok(count>5000,`only ${count} sampled poses`);
}
test('Gate to logo to campus and return clears every swept leg against historical full and current core emitted collision data',()=>{
 const historical=JSON.parse(readFileSync(new URL('../docs/qa/v17-rebuild/full-grade-inputs.json',import.meta.url),'utf8')),latest=currentCoreFixture();
 assert.ok(historical.colliders.length>2500&&latest.colliders.length>2000);
 for(const {colliders,supports} of [historical,latest]){
  const field=createSupportField({ground:gateFooting(campusGroundHeight),surfaces:supports}),mover=createVerticalMover({field,colliders,world:worldV7});
  const from={},to={};assert.ok(mover.place(from,{...CAMPUS_TOUR_START}));assert.ok(mover.place(to,{...CAMPUS_TOUR_LANDING}));
  const tour=createCampusTour(from.y,to.y);checkSwept(tour,mover);
 }
 // Project the actual emitted Arena lettering bounds through the opening
 // camera. This is a frame-containment check, not a renderer beauty/occlusion
 // claim. The camera must frame the full large logo, not a roof substitute.
 const p=createCampusTour().pose(9.5),cam=new T.PerspectiveCamera(60,1.6,.065,1250);cam.position.set(p.x,p.y+1.68,p.z);cam.rotation.set(p.pitch,p.yaw,p.roll,'YXZ');cam.updateMatrixWorld(true);
 const {min,max}=latest.logoBounds,points=[];for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z])points.push(new T.Vector3(x,y,z).project(cam));
 for(const v of points)assert.ok(v.z>0&&v.z<1&&Math.abs(v.x)<.75&&Math.abs(v.y)<.75,`logo clipped ${v.toArray()}`);
 assert.ok(Math.max(...points.map(v=>v.x))-Math.min(...points.map(v=>v.x))>.7,'logo too small');
});

test('optional CITC director cut preserves original course, verified opening/landing, route timing and camera bounds',()=>{
 const legacy=createCampusTour(.076,.112),tour=createCampusTour(.076,.112,{includeCITC:true});
 assert.equal(legacy.duration,95);assert.equal(tour.duration,CAMPUS_TOUR_EXTENDED_DURATION);assert.equal(tour.duration,203);
 assert.deepEqual(legacy.keys.slice(0,10),tour.keys.slice(0,10));
 for(let i=0;i<57.2*120;i++)assert.deepEqual(tour.pose(i/120),legacy.pose(i/120));
 const final=tour.pose(tour.duration),old=legacy.pose(legacy.duration);
 near(final.x,old.x);near(final.y,old.y);near(final.z,old.z);near(Math.sin(final.yaw),Math.sin(old.yaw));near(final.pitch,old.pitch);
 assert.match(tour.chapters[7][1],/CITC/);assert.match(tour.chapters[8][1],/Gate 2/);
 const facade=tour.pose(120),gate=tour.pose(126);
 assert.deepEqual([facade.x,facade.y,facade.z],[-105,6,146]);
 assert.deepEqual([gate.x,gate.y,gate.z],[-94,2,144]);
 let prev=tour.pose(0),speed=0,vertical=0,turn=0;
 for(let i=1;i<Math.ceil(tour.duration*120);i++){
  const v=tour.pose(i/120);assert.ok([v.x,v.y,v.z,v.yaw,v.pitch,v.roll].every(Number.isFinite));
  speed=Math.max(speed,distance(v,prev)*120);vertical=Math.max(vertical,Math.abs(v.y-prev.y)*120);turn=Math.max(turn,Math.abs(v.yaw-prev.yaw)*120);
  assert(Math.abs(v.roll)<=.00800001&&Math.abs(v.pitch)<=1.25);prev=v;
 }
 assert(speed<12&&vertical<6.2&&turn<.8,JSON.stringify({speed,vertical,turn}));
 for(const k of tour.keys){assert(distance(tour.pose(k.t),k)<1e-7);assert.equal(tour.pose(k.t).roll,0);}
});
test('CITC extended route is independently clear with buffered samples against both emitted core and historical mover geometry',()=>{
 const historical=JSON.parse(readFileSync(new URL('../docs/qa/v17-rebuild/full-grade-inputs.json',import.meta.url),'utf8')),latest=currentCoreFixture();
 for(const {colliders,supports} of [historical,latest]){
  const field=createSupportField({ground:gateFooting(campusGroundHeight),surfaces:supports}),mover=createVerticalMover({field,colliders,world:worldV7}),from={},to={};
  assert(mover.place(from,{...CAMPUS_TOUR_START}));assert(mover.place(to,{...CAMPUS_TOUR_LANDING}));
  checkSwept(createCampusTour(from.y,to.y,{includeCITC:true}),mover);
 }
});
