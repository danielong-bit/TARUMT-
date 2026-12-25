import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import {campusPlan} from '../src/overview/plan.mjs';import {campusProfile} from '../src/campus-height.mjs';
import {libraryApproach,libraryOverviewGrade,drawLibraryApproach} from '../src/overview/library-approach.mjs';
import {terrainLevel,distanceToLine} from '../src/overview/perimeter.mjs';
const plan=campusPlan(),a=libraryApproach(plan),grade=libraryOverviewGrade(plan),near=(x,y,e=1e-7)=>assert.ok(Math.abs(x-y)<e,`${x} != ${y}`);
test('only the aerial map gets the moved stair, right turn, long slope and curve',()=>{
 const walk=campusPlan({walking:true});assert.equal(libraryApproach(walk),null);assert.equal(libraryOverviewGrade(walk),campusProfile);
 const left=plan.roads.find(r=>r[3]==='library-south'),original=walk.roads.find(r=>r[3]==='library-south');assert.equal(left[1].length,original[1].length);assert.deepEqual(left[1][0],original[1][0]);
 assert.deepEqual(a.center.at(-1),a.ramp[0].slice(0,2));assert.ok(a.center[1][1]<a.center[0][1]-4);assert.ok(a.ramp[4][0]-a.ramp[0][0]>13);assert.ok(a.ramp[7][1]<a.ramp[4][1]-10);assert.deepEqual(a.ramp.at(-1).slice(0,2),[-30.45,-72.08]);
 assert.deepEqual(plan.places.find(x=>x.arrival==='library'),walk.places.find(x=>x.arrival==='library'));
});
test('grade is explicit, stairs have equal risers, flat middle landing and uphill ramp',()=>{
 near(Math.atan2(a.rise,a.active)*180/Math.PI,24);assert.ok(a.rise>2.5);assert.equal(a.treads.filter(t=>t.landing).length,1);assert.ok(a.unit>.12&&a.unit<.18);assert.ok(a.tread>.28&&a.tread<.4);
 for(let i=1;i<a.treads.length;i++){const p=a.treads[i],q=a.treads[i-1];near(p.a[0],q.b[0]);near(p.a[1],q.b[1]);near(p.a[2]-q.b[2],p.landing?0:a.unit);}
 near(a.treads.at(-1).b[2],a.topLanding[0][2]);near(a.ramp[0][2],a.topLanding.at(-1)[2]);
 for(let i=1;i<a.ramp.length;i++)assert.ok(a.ramp[i][2]>a.ramp[i-1][2]);assert.ok(a.endY>a.topY);
 for(const p of [[0,0],[-100,40],[75,-117]])near(grade(...p),campusProfile(...p));
});
test('both actual terrain grid resolutions leave the stair and ramp visible',()=>{
 for(const [nx,nz] of [[248,164],[368,244]]){
  const geometry=new T.PlaneGeometry(1060,704,nx,nz).rotateX(-Math.PI/2).translate(30,0,0),v=geometry.attributes.position;
  for(let i=0;i<v.count;i++)v.setY(i,grade(v.getX(i),v.getZ(i)));
  const level=terrainLevel({geometry});let samples=0;
  for(const step of a.treads)for(const off of [-1.7,0,1.7])for(const t of [0,.25,.5,.75,1]){
   const x=step.a[0]+off,z=step.a[1]+t*(step.b[1]-step.a[1]);assert.ok(level(x,z)<step.a[2]-.04,`buried tread ${nx} ${x},${z}`);samples++;
  }
  for(let j=1;j<a.ramp.length;j++){const s=a.ramp[j-1],e=a.ramp[j],dx=e[0]-s[0],dz=e[1]-s[1],len=Math.hypot(dx,dz);for(const t of [0,.25,.5,.75,1])for(const d of [-1.6,0,1.6]){const x=s[0]+dx*t+dz*d/len,z=s[1]+dz*t-dx*d/len,h=s[2]+(e[2]-s[2])*t;assert.ok(level(x,z)<h-.04,`buried ramp ${nx} ${x},${z}`);samples++;}}
  assert.ok(samples>300);const boxes=[],faces=[];drawLibraryApproach(plan,(...r)=>boxes.push(r),(...r)=>faces.push(r),level);assert.ok(boxes.length>80&&faces.length>60);assert.ok(boxes.every(r=>r.slice(0,6).every(Number.isFinite)&&r.slice(3,6).every(n=>n>0)));assert.ok(faces.every(r=>r.slice(0,4).flat().every(Number.isFinite)));geometry.dispose();
 }
});
test('new red-line route does not cross the motor carriageway or Block M roofs',()=>{
 const motor=plan.roads.filter(r=>r[0]==='road');const blocks=plan.wings.filter(w=>w.name==='Block M');
 for(const rows of [a.center,a.ramp])for(let i=1;i<rows.length;i++)for(let k=0;k<=20;k++){
  const p=rows[i-1],q=rows[i],x=p[0]+(q[0]-p[0])*k/20,z=p[1]+(q[1]-p[1])*k/20;
  for(const [,pts,w] of motor)assert.ok(distanceToLine(x,z,pts)>=w/2+a.width/2-.05);
  assert.ok(blocks.every(b=>Math.abs(x-b.x)>b.w/2+a.width/2||Math.abs(z-b.z)>b.d/2+a.width/2));
 }
});
