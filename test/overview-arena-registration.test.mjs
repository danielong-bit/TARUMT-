import test from 'node:test';
import assert from 'node:assert/strict';
import {imagery,register} from '../src/overview/registration.mjs';
import {campusPlan} from '../src/overview/plan.mjs';
import {campusProfile} from '../src/campus-height.mjs';
import {distanceToLine as distance} from '../src/overview/perimeter.mjs';
import {roundBends} from '../src/overview/approaches.mjs';
import {arena,arenaWorld,arenaLocal,arenaMasts,outline,trackRing,roofEdge} from '../src/overview/arena-plan.mjs';
import {bayPoint,bayDepth,bayCount,drive,driveWidth,pagar,promenade,librarySteps} from '../src/overview/arena-access.mjs';
import {stairTreads} from '../src/overview/library-terrace.mjs';
import {trafficRoutes} from '../src/traffic.mjs';

const plan=campusPlan(),road=id=>plan.roads.find(r=>r[3]===id)[1];
const close=path=>[...path,path[0]];
function inside([x,z],polygon){
 let inPoly=false;
 for(let i=0;i<polygon.length;i++){
  const [a,b]=polygon[i],[c,d]=polygon[(i+1)%polygon.length];
  if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inPoly=!inPoly;
 }
 return inPoly;
}

test('The longer Arena follows the satellite axis, with a clear track on all sides',()=>{
 const local=outline(),edge=close(local),track=trackRing(8);
 const [west,east]=[Math.min,Math.max].map(fn=>fn(...local.map(p=>p[0])));
 const [north,south]=[Math.min,Math.max].map(fn=>fn(...local.map(p=>p[1])));
 assert.ok((south-north)/(east-west)>1.6&&(south-north)/(east-west)<1.72);
 assert.ok(Math.abs(arena.yaw*180/Math.PI-8.5)<1);
 // Four pitch corners picked from Esri World Imagery, clockwise from NW.
 // z19 mosaic starts at col 410296 / row 257455. The z17 registration
 // origin used by the campus is one z19 tile south of that mosaic origin.
 const world=register(imagery);
 const reference=[[134,558],[361,524],[416,861],[186,895]].map(([u,v])=>world(u/4,v/4-64));
 function meanError(position){
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  return corners.reduce((sum,[a,b],i)=>{
   const [x,z]=position(a,b);
   return sum+Math.hypot(x-reference[i][0],z-reference[i][1])/4;
  },0);
 }
 const original=meanError((x,z)=>[12*x,18.75*z]); // a181129
 const revised=meanError((x,z)=>arenaWorld(x*arena.pitchW/2,z*arena.pitchD/2));
 assert.ok(revised<5&&revised<original*.42);
 for(const p of track){
  assert.ok(inside(p,local)&&distance(...p,edge)>1.7);
  const q=arenaLocal(...arenaWorld(...p));
  assert.ok(Math.hypot(q[0]-p[0],q[1]-p[1])<1e-8);
 }
 for(const p of arenaMasts){
  const q=arenaLocal(...p);
  assert.ok(inside(q,local)&&!inside(q,track)&&distance(...q,close(track))>.86);
 }
 for(const x of [-1,1])for(const z of [-1,1])
  assert.ok(inside([x*arena.pitchW/2,z*arena.pitchD/2],trackRing(0)));
 const pin=plan.places.find(p=>p.arrival==='arena-roof');
 assert.deepEqual([pin.x,pin.z],arenaWorld(0,0));
});

test('No motor road reaches the revised roof edge, including after corner rounding',()=>{
 for(const [type,points,width,id] of plan.roads){
  if(type!=='road')continue;
  const line=roundBends(points,6);
  for(const p of roofEdge)assert.ok(distance(...p,line)>width/2+.7,id);
  for(const p of line)assert.ok(!inside(p,roofEdge)&&distance(...p,close(roofEdge))>width/2+.7,id);
 }
});

test('The footpath, marked parking, drop-off, fence and outer road remain separate',()=>{
 const line=roundBends(drive,6);
 assert.ok(distance(...drive[0],road('gate1-apron'))<.01);
 assert.deepEqual(drive.at(-1),road('gate6-dropoff').at(-1));
 for(let i=0;i<=bayCount;i++){
  assert.ok(distance(...bayPoint(i,bayDepth),promenade)>1.15);
  assert.ok(distance(...bayPoint(i),line)>=driveWidth/2-.01);
 }
 for(const p of outline(5.12))assert.ok(distance(...arenaWorld(...p),promenade)>1.45);
 for(const p of pagar){
  assert.ok(distance(...p,line)>driveWidth/2+.82);
  for(const [,,w,id] of plan.roads.filter(r=>['existing-jalan-malinja','malinja-bend'].includes(r[3])))
   assert.ok(distance(...p,road(id))>w/2+.61);
 }
 for(const {line} of trafficRoutes(plan.roads,true))for(let i=0;i<line.length;i+=.5){
  const {x,z}=line.at(i);
  assert.ok(distance(x,z,pagar)>2);
 }
});

test('Library and lower Block M have a continuous stepped connection to the drive',()=>{
 const elevation=w=>campusProfile(w.x,w.z)+w.h;
 const group=name=>plan.wings.filter(w=>w.name===name);
 const lower=group('Block M').map(elevation);
 assert.ok(Math.max(...lower)-Math.min(...lower)<.01);
 assert.ok(group('Library').every(w=>elevation(w)>lower[0]+3));
 const ramp=road('library-ramp');
 assert.deepEqual(ramp[0],librarySteps[0]);
 assert.ok(ramp[1][0]>ramp[0][0]+2.5&&ramp[1][1]===ramp[0][1]);
 assert.ok(distance(...ramp.at(-1),road('library-south'))<.15);
 // The marked crossbar is now the foot of the flight. Keep one long
 // eastward run followed by the northbound approach, without a zigzag.
 assert.equal(librarySteps[1][1],-46.4);
 assert.ok(ramp[1][0]-ramp[0][0]>8);
 assert.ok(ramp.slice(1).every(p=>p[0]===ramp[1][0]));
 const steps=stairTreads(campusProfile);
 assert.ok(steps[0][3]-steps.at(-1)[3]>1.35);
 assert.ok(campusProfile(...ramp.at(-1))>steps[0][3]+.28);
 assert.ok(distance(...librarySteps.at(-1),road('gate1-to-library'))<.5);
 let prev;
 for(const [x,a,b,h] of stairTreads(campusProfile)){
  assert.ok(h>campusProfile(x,a)&&b>a);
  if(prev)assert.ok(Math.abs(prev.end-a)<.001&&prev.h>h&&prev.h-h<.23);
  for(const w of group('Block M'))assert.ok(x-.99>w.x+w.w/2);
  prev={end:b,h};
 }
});

test('Review changes preserve registered walking checkpoints and the on-foot road network',()=>{
 const walk=campusPlan({walking:true});
 assert.equal(walk.roads.some(r=>['arena-dropoff','library-steps'].includes(r[3])),false);
 assert.ok(walk.wings.filter(w=>w.name==='Block M').every(w=>w.h===11.5));
 const pin=walk.places.find(p=>p.arrival==='arena-roof');
 assert.deepEqual([pin.x,pin.z],[0,0]);
 assert.deepEqual(plan.gates[0],walk.gates[0]);
});
