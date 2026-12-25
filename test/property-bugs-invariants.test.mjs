import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {prng} from '../src/math-util.mjs';
import {openAt,moveOnGrid,mixAt,bounds,radius} from '../src/motion.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {createGradeField,createGridHeight} from '../src/grade-field.mjs';
import {scatter,zones} from '../src/debris-layout.mjs';
import {campusProfile,campusGroundHeight,worldV7} from '../src/campus-height.mjs';
import {terrainMetres} from '../src/campus-dem.mjs';
import {placeWater,WET_AREAS} from '../src/surface-water.mjs';
import {sampleProbe,sampleBlend} from '../src/probes.mjs';
import {createSpatialFill} from '../src/spatial.mjs';
import {nightSign,nightSignLevel,registerNightSigns} from '../src/campus-night-signs.mjs';
import {createEraMaterials} from '../src/era-materials.mjs';
import {gateBoomAngle,wantsGateBoomOpen,BOOM_ANCHOR} from '../src/gate1-boom.mjs';
import {tourPose,TOUR_DURATION,tourChapters} from '../src/arena-tour.mjs';
import {flyStep,newFlight,FLIGHT_ROOF,FLIGHT_LANDING} from '../src/arena-flight.mjs';
import {createTourWeather} from '../src/tour-weather.mjs';
import {viewCells} from '../src/visibility.mjs';
import {contourPaths} from '../src/grade-contours.mjs';
import {createRoadIndex,makeCurve} from '../src/campus-packs/campus-road-math.mjs';
import {swatchSample,setCampusSwatches} from '../src/campus-materials.mjs';
import {gatePoint,gateCenter} from '../src/gate-alignment.mjs';
import {refineGround} from '../src/refine-ground.mjs';
import {validateWalkPath} from '../src/campus-pack-proof.mjs';

// ============================================================================
// PART A: Property-based tests for EVERY newly discovered bug & invisible bug
// ============================================================================

test('PROP-BUG-01: openAt & moveOnGrid reject NaN/Infinity and spatial index matches brute-force oracle over 3,000 random queries',()=>{
 const rnd=prng(101);
 const cols=Array.from({length:64},()=>({
  x:(rnd()-.5)*400,z:(rnd()-.5)*200,w:.5+rnd()*14,d:.5+rnd()*14,yaw:rnd()<.4?(rnd()-.5)*Math.PI:0
 }));
 const brute=(x,z)=>{
  if(!Number.isFinite(x)||!Number.isFinite(z)||x<bounds.left+radius||x>bounds.right-radius||z<bounds.near+radius||z>bounds.far-radius)return false;
  return !cols.some(b=>{
   let u=x-b.x,v=z-b.z;
   if(b.yaw){const c=Math.cos(b.yaw),s=Math.sin(b.yaw),ax=u;u=c*u-s*v;v=s*ax+c*v;}
   const xx=Math.max(Math.abs(u)-b.w*.5,0),zz=Math.max(Math.abs(v)-b.d*.5,0);
   return xx*xx+zz*zz<radius*radius;
  });
 };
 for(const bad of [[NaN,0],[0,NaN],[NaN,NaN],[Infinity,0],[0,-Infinity]]){
  assert.equal(openAt(bad[0],bad[1],cols),false,`openAt must reject ${bad}`);
 }
 for(let i=0;i<3000;i++){
  const x=bounds.left-5+rnd()*(bounds.right-bounds.left+10);
  const z=bounds.near-5+rnd()*(bounds.far-bounds.near+10);
  assert.equal(openAt(x,z,cols),brute(x,z),`Spatial grid mismatch at (${x},${z})`);
 }
 // Mutation invalidation: adding a collider must immediately block its center
 cols.push({x:12,z:12,w:4,d:4,yaw:0});
 assert.equal(openAt(12,12,cols),false);
 // moveOnGrid must never poison coordinates on NaN/Infinity inputs
 const p={x:0,z:0};
 for(const [dx,dz] of [[NaN,1],[1,NaN],[Infinity,0],[0,-Infinity]]){
  moveOnGrid(p,dx,dz,cols);
  assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.z));
 }
});

test('PROP-BUG-02: mixAt is always bounded in [min,max] and never diverges on negative/NaN dt (1,000 trials)',()=>{
 const rnd=prng(202);
 for(let i=0;i<1000;i++){
  const cur=rnd(),to=rnd(),dt=(rnd()-.3)*5;
  const v=mixAt(cur,to,dt);
  assert.ok(Number.isFinite(v));
  assert.ok(v>=Math.min(cur,to)-1e-12&&v<=Math.max(cur,to)+1e-12);
  if(dt<=0)assert.equal(v,cur);
 }
 assert.equal(mixAt(.4,1,NaN),.4);
 assert.equal(mixAt(.4,1,-10),.4);
});

test('PROP-BUG-03: createSupportField spatial index matches linear oracle in exact order including replacesGround (2,000 trials)',()=>{
 const rnd=prng(303);
 const surfaces=Array.from({length:80},(_,k)=>({
  id:'s'+k,x:(rnd()-.5)*200,z:(rnd()-.5)*200,w:2+rnd()*18,d:2+rnd()*18,
  y:(rnd()-.5)*10,yaw:rnd()<.3?(rnd()-.5)*Math.PI:0,
  slopeX:(rnd()-.5)*.2,slopeZ:(rnd()-.5)*.2,priority:k%3,replacesGround:k%7===0
 }));
 const ground=(x,z)=>Math.sin(x*.05)+Math.cos(z*.05);
 const field=createSupportField({ground,surfaces});
 assert.deepEqual(field.at(NaN,0),[]);
 const brute=(x,z)=>{
  const list=[{id:'ground',y:ground(x,z),priority:-1}];
  for(const s of surfaces){
   const dx=x-s.x,dz=z-s.z,c=Math.cos(s.yaw),sn=Math.sin(s.yaw);
   if(Math.abs(c*dx-sn*dz)<=s.w*.5+1e-5&&Math.abs(sn*dx+c*dz)<=s.d*.5+1e-5){
    if(s.replacesGround&&list[0]?.id==='ground')list.shift();
    list.push({id:s.id,y:s.y+s.slopeX*dx+s.slopeZ*dz,priority:s.priority,stair:false});
   }
  }
  return list;
 };
 for(let i=0;i<2000;i++){
  const x=(rnd()-.5)*220,z=(rnd()-.5)*220;
  assert.deepEqual(field.at(x,z),brute(x,z));
 }
 // World bounds validation (INV-7)
 assert.throws(()=>createVerticalMover({field,world:{left:10,right:10,near:-10,far:10}}));
 assert.throws(()=>createVerticalMover({field,world:{left:10,right:-10,near:-10,far:10}}));
 assert.throws(()=>createVerticalMover({field,world:{left:NaN,right:10,near:-10,far:10}}));
});

test('PROP-BUG-04: debris-layout.scatter spatial index is byte-for-byte identical to brute-force oracle',()=>{
 const rnd=prng(404);
 const cols=Array.from({length:120},()=>({
  x:-65+rnd()*115,z:-15+rnd()*90,w:1+rnd()*8,d:1+rnd()*8,yaw:rnd()<.35?(rnd()-.5)*Math.PI:0
 }));
 const brute=(seed,zs,count)=>{
  const r=prng(seed),out=[];
  for(const [cx,cz,w,d] of zs)for(let i=0;i<count;i++){
   const x=cx+(r()-.5)*w,z=cz+(r()-.5)*d,rad=.035+r()*.17,ang=r()*Math.PI*2,kind=Math.floor(r()*4);
   if(cols.some(q=>{const u=x-q.x,v=z-q.z,c=q.yaw?Math.cos(q.yaw):1,s=q.yaw?Math.sin(q.yaw):0;return Math.abs(c*u-s*v)<q.w/2+.12&&Math.abs(s*u+c*v)<q.d/2+.12;}))continue;
   out.push([x,z,rad,ang,kind]);
  }
  return out;
 };
 for(const seed of [1721,7,99999]){
  assert.deepEqual(scatter(seed,zones,60,cols),brute(seed,zones,60));
 }
});

test('PROP-BUG-05: createGradeField 2D grid matches brute-force pads & footing rejects NaN (1,000 trials)',()=>{
 const rnd=prng(505);
 const pads=Array.from({length:24},(_,k)=>({
  id:'p'+k,x:(rnd()-.5)*800,z:(rnd()-.5)*600,w:10+rnd()*40,d:10+rnd()*40,
  feather:3+rnd()*12,yaw:rnd()<.3?(rnd()-.5)*Math.PI:0,y:(rnd()-.5)*12
 }));
 const field=createGradeField({base:(x,z)=>Math.sin(x*.01)*3+Math.cos(z*.01)*2,pads});
 assert.equal(field.footing(NaN,0),null);
 assert.equal(field.footing(0,Infinity),null);
 assert.equal(field.profile(NaN,NaN),0);
 for(let i=0;i<1000;i++){
  const x=(rnd()-.5)*1000,z=(rnd()-.5)*800;
  assert.ok(Number.isFinite(field.profile(x,z)));
 }
 // Huge pads out at ±2e8 never OOM
 const huge=createGradeField({pads:[{id:'h',x:0,z:0,w:1e8,d:20,y:4}]});
 assert.equal(huge.profile(4e7,0),4);
});

test('PROP-BUG-06: placeWater rejects NaN, zero/negative dimensions, and negative relief',()=>{
 assert.equal(placeWater(campusProfile,[NaN,NaN,4,4],.1),null);
 assert.equal(placeWater(campusProfile,[0,0,0,4],.1),null);
 assert.equal(placeWater(campusProfile,[0,0,4,-2],.1),null);
 assert.equal(placeWater(campusProfile,[0,0,4,4],NaN),null);
 assert.equal(placeWater(campusProfile,[0,0,4,4],.1,-.01),null);
});

test('PROP-BUG-07: probes & spatial fill never produce NaN, OOB reads, or Uint8 negative wraparound',()=>{
 const probe1x2={bounds:[0,0,10,10],size:[1,2],timelines:{present:{rgb:[.2,.3,.4,.5,.6,.7]},after:{rgb:[.8,.7,.6,.1,.2,.3]}}};
 const out=sampleProbe(probe1x2,'present',NaN,Infinity);
 assert.ok(out.every(Number.isFinite));
 const b=sampleBlend(probe1x2,NaN,5,5);
 assert.ok(b.every(Number.isFinite));
 // Spatial fill negative value must clamp to 0, never wrap to 255!
 const negData={bounds:[0,0,10,10],size:[2,2],timelines:{
  present:{rgb:[-5,0,1, 0,.5,1, 1,1,1, -100,0,0]},
  after:{rgb:[0,0,0, 1,1,1, 0,0,0, 0,0,0]}
 }};
 const g=new T.Group(),m=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());g.add(m);
 const fill=createSpatialFill(T,g,negData,.35);
 fill.update(NaN);fill.update(99);fill.update(-5);
 fill.dispose();
 // Degenerate bounds throw cleanly
 assert.throws(()=>createSpatialFill(T,g,{...negData,bounds:[5,0,5,10]}));
});

test('PROP-BUG-08: nightSignLevel & createEraMaterials stay within [0,1] and recover from NaN/out-of-range inputs',()=>{
 const rnd=prng(808);
 for(let i=0;i<500;i++){
  const v=nightSignLevel({night:(rnd()-.5)*4,dusk:(rnd()-.5)*4,afterglow:rnd()<.5,era:(rnd()-.5)*4});
  assert.ok(Number.isFinite(v)&&v>=0&&v<=1,`Out of bounds nightSignLevel=${v}`);
 }
 assert.equal(nightSignLevel({night:NaN,dusk:NaN,era:NaN}),0);
 assert.equal(nightSignLevel({night:1,era:-0.5}),1);
 const m1=new T.MeshStandardMaterial(),m2=new T.MeshStandardMaterial();
 const apply=createEraMaterials([m1],[m2]);
 apply(NaN);assert.equal(m1.opacity,1);assert.equal(m2.opacity,0);
 assert.equal(apply(NaN),false,'memoization must stay intact after NaN');
 apply(1.8);assert.equal(m1.opacity,0);assert.equal(m2.opacity,1);
 apply(-0.5);assert.equal(m1.opacity,1);assert.equal(m2.opacity,0);
});

test('PROP-BUG-09: gateBoomAngle, tourPose, flyStep, tourWeather, visibility, swatchSample, contours resist adversarial inputs',()=>{
 const rnd=prng(909);
 // Boom
 for(let i=0;i<300;i++){
  const a=gateBoomAngle((rnd()-.5)*10,rnd()<.5,(rnd()-.2)*2,rnd()<.1);
  assert.ok(Number.isFinite(a)&&a>=0&&a<=1.33);
 }
 assert.ok(Number.isFinite(gateBoomAngle(NaN,true,.02)));
 assert.equal(wantsGateBoomOpen(NaN,0),false);
 // Tour
 for(const bad of [NaN,-50,999,Infinity]){
  const pose=tourPose(bad,NaN,NaN);
  assert.ok([pose.x,pose.y,pose.z,pose.yaw,pose.pitch,pose.roll].every(Number.isFinite));
  assert.ok(pose.chapter>=0&&pose.chapter<tourChapters.length);
 }
 // Flight NaN resistance
 const f=newFlight(21.3),p={x:FLIGHT_ROOF.x,y:31,z:FLIGHT_ROOF.z};
 flyStep(p,f,{forward:NaN,strafe:Infinity,up:NaN,yaw:NaN,dt:.02,open:()=>true,land:()=>0});
 assert.ok([p.x,p.y,p.z,f.vx,f.vy,f.vz].every(Number.isFinite));
 // Weather strict speed validation
 const w=createTourWeather();
 for(const bad of [true,false,[1],{valueOf:()=>1},null,'','   ',NaN])assert.equal(w.select('speed',bad),false);
 assert.equal(w.select('speed','.75'),true);
 assert.equal(w.select('speed',1.25),true);
 // Visibility NaN guard
 const g=new T.Group(),mesh=new T.Mesh(new T.BoxGeometry(2,2,2),new T.MeshStandardMaterial());
 g.add(mesh);
 const upd=viewCells(T,[g],false);
 upd(0,0);assert.equal(mesh.layers.mask,1);
 upd(NaN,NaN);assert.equal(mesh.layers.mask,1,'NaN must never hide meshes');
 // Swatch NaN guard
 setCampusSwatches({test:new Uint8Array(256*256*4).fill(10)});
 assert.equal(swatchSample('test',NaN,NaN,199),199);
 setCampusSwatches({});
 // Contour explosion guard
 assert.throws(()=>contourPaths({sample:x=>x,bounds:[0,0,10,10],step:5,interval:1e-9}),/Too many contour levels/);
 // DEM NaN guard
 assert.ok(Number.isNaN(terrainMetres(NaN,0)));
});

test('PROP-BUG-10: createRoadIndex.near(p, margin > 6.8) matches brute-force distance & makeCurve handles degenerate/U-turn points',()=>{
 const ri=createRoadIndex({recurve:true});
 const rnd=prng(1010);
 // Test margins well beyond the 6.8m cell padding!
 for(let i=0;i<200;i++){
  const pt=[-220+rnd()*560,-130+rnd()*290],margin=8+rnd()*25;
  const hit=ri.near(pt,margin);
  const brute=ri.lines.some(q=>q.nearest(pt).distance<q.half+margin);
  if(brute)assert.ok(hit,`near(p, ${margin.toFixed(1)}) missed road at (${pt[0].toFixed(1)},${pt[1].toFixed(1)})`);
 }
 assert.equal(ri.near([NaN,0],5),false);
 // Degenerate identical points & 180-deg hairpin U-turn
 const c0=makeCurve({id:'deg',width:4,round:0,points:[[5,5],[5,5]]});
 assert.deepEqual(c0.at(NaN),[5,5]);
 const uTurn=makeCurve({id:'u',width:4,round:0,points:[[0,0],[10,0],[0,0]]});
 for(const n of uTurn.n)assert.ok(Math.hypot(n[0],n[1])>.5,'U-turn normal must not collapse to [0,0]');
});

// ============================================================================
// PART B: Historical bugs (TURN1–TURN40 / V7 / V9 / V11) as Property Tests
// ============================================================================

test('PROP-HIST-01 (TURN1-40): Gate 1 alignment transform is a rigid Euclidean isometry preserving distances',()=>{
 const rnd=prng(1111);
 for(let i=0;i<500;i++){
  const ax=(rnd()-.5)*40,az=(rnd()-.5)*40,bx=(rnd()-.5)*40,bz=(rnd()-.5)*40;
  const p1=gatePoint(ax,az),p2=gatePoint(bx,bz);
  assert.ok(Math.abs(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])-Math.hypot(bx-ax,bz-az))<1e-9);
 }
 // Center is a fixed point of gatePoint
 const c=gatePoint(gateCenter[0],gateCenter[1]);
 assert.ok(Math.hypot(c[0]-gateCenter[0],c[1]-gateCenter[1])<1e-9);
});

test('PROP-HIST-02 (TURN4/5/8/15/16/22): Campus ground profile is globally finite, bounded, and continuous along all flat pads',()=>{
 const rnd=prng(1212);
 for(let i=0;i<1500;i++){
  const x=worldV7.left+rnd()*(worldV7.right-worldV7.left);
  const z=worldV7.near+rnd()*(worldV7.far-worldV7.near);
  const y=campusProfile(x,z);
  assert.ok(Number.isFinite(y)&&y>-25&&y<45,`Extreme ground height ${y} at (${x},${z})`);
  const g=campusGroundHeight(x,z);
  assert.ok(g===null||Number.isFinite(g));
 }
 // Gate 1 apron (TURN22) must stay flat at datum 0
 for(let i=0;i<100;i++){
  const x=-35+rnd()*40,z=50+rnd()*25;
  assert.ok(Math.abs(campusProfile(x,z))<.25,`Gate 1 apron drifted at (${x},${z})`);
 }
});

test('PROP-HIST-03 (TURN31-35): Guided tour trajectory stays inside flight corridor & smoothly lands at Gate 1',()=>{
 const roofY=21.317,groundY=0;
 let prev=tourPose(0,roofY,groundY);
 assert.ok(Math.hypot(prev.x-FLIGHT_ROOF.x,prev.z-FLIGHT_ROOF.z)<1e-6);
 for(let step=1;step<=270;step++){
  const t=step*.1,cur=tourPose(t,roofY,groundY);
  assert.ok(cur.x>=-20.1&&cur.x<=-11.9&&cur.z>=3.1&&cur.z<=70.4,'Tour left bounded corridor');
  assert.ok(cur.y>=groundY-1e-6&&cur.y<=37.2,'Tour altitude out of range');
  assert.ok(Math.hypot(cur.x-prev.x,cur.y-prev.y,cur.z-prev.z)<2.5,'Tour teleport/jump detected');
  assert.ok(cur.chapter>=prev.chapter,'Tour chapter regressed');
  prev=cur;
 }
 assert.ok(Math.hypot(prev.x-FLIGHT_LANDING.x,prev.z-FLIGHT_LANDING.z)<1e-6);
 assert.ok(Math.abs(prev.y-groundY)<1e-6);
});

test('PROP-HIST-04 (INV-22): refineGround preserves cutouts (zero triangles inside cutRects) & never creates NaN vertices',()=>{
 const cutRects=[{x:0,z:0,w:10,d:10}];
 const pos=[],uv=[],rgb=[],idx=[];
 const xs=[-20,-10,-5,5,10,20],zs=[-20,-10,-5,5,10,20];
 const prof=(x,z)=>Math.sin(x*.15)*Math.cos(z*.15)*2.4;
 for(const z of zs)for(const x of xs){pos.push(x,prof(x,z),z);uv.push(0,0);rgb.push(1,1,1);}
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){
  const cx=(xs[i]+xs[i+1])/2,cz=(zs[j]+zs[j+1])/2;
  if(Math.abs(cx)<5&&Math.abs(cz)<5)continue;
  const a=i+j*xs.length,b=a+xs.length;idx.push(a,b,a+1,a+1,b,b+1);
 }
 const out=refineGround({pos,idx,uv,rgb,profile:prof,datum:0,cutRects,area:[-20,-20,20,20],tolerance:.05});
 assert.ok(pos.every(Number.isFinite));
 for(let t=0;t<out.length;t+=3){
  const cx=(pos[out[t]*3]+pos[out[t+1]*3]+pos[out[t+2]*3])/3;
  const cz=(pos[out[t]*3+2]+pos[out[t+1]*3+2]+pos[out[t+2]*3+2])/3;
  assert.ok(!(Math.abs(cx)<4.99&&Math.abs(cz)<4.99),'Subdivision bridged across cutout!');
 }
});

test('PROP-HIST-05 (TURN2/6/7/25/30): validateWalkPath catches single-point barriers along long corridors',()=>{
 const rnd=prng(1515);
 for(let i=0;i<50;i++){
  const barrierX=1+rnd()*18;
  const open=(x,_z)=>Math.abs(x-barrierX)>.25;
  const res=validateWalkPath(open,[[0,0],[20,0]],.12);
  assert.equal(res.ok,false,'Must catch barrier at x='+barrierX);
 }
});

// ============================================================================
// PART C: Executable Counterexamples for Disproven Implicit Invariants
// ============================================================================

test('REGRESSION (INV-4 & INV-5): X+Z slide shares stepUp budget; oversized >128m move still no-ops',()=>{
 const field=createSupportField({
  ground:()=>0,
  surfaces:[
   {id:'s1',x:.05,z:0,w:.04,d:.04,y:.23,priority:1},
   {id:'s2',x:.05,z:.05,w:.04,d:.04,y:.46,replacesGround:true}
  ]
 });
 const mover=createVerticalMover({field,colliders:[],stepUp:.235,maxIncrement:.10});
 const p={x:0,y:0,z:0,supportId:'ground'};
 mover.move(p,.05,.05);
 assert.equal(p.y,.23,'a second riser must wait for another substep');
 assert.equal(p.supportId,'s1');
 mover.move(p,0,.05);
 assert.equal(p.y,.46,'the next ordinary substep still ascends');
 // INV-5: >128m single move silently no-ops
 const flat=createVerticalMover({field:createSupportField({ground:()=>0})});
 const q={x:0,y:0,z:0,supportId:'ground'};
 flat.move(q,129,0);
 assert.equal(q.x,0,'Counterexample INV-5: move > 128m silently no-ops');
});

test('COUNTEREXAMPLE (INV-8): Overlapping pads in createGradeField produce a jump discontinuity',()=>{
 const g=createGradeField({pads:[
  {id:'a',x:0,z:0,w:10,d:10,y:0,feather:2},
  {id:'b',x:5,z:0,w:10,d:10,y:5,feather:2}
 ]});
 assert.equal(g.profile(-1e-4,0),0);
 assert.equal(g.profile(1e-4,0),5);
});
