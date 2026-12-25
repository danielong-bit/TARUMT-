import test from 'node:test';import assert from 'node:assert/strict';
import {campusPlan} from '../src/overview/plan.mjs';import {SKY,skyPath} from '../src/sports-plan.mjs';
import {ARENA_AERIAL,AERIAL_TRACK,aerialTrackPath,arenaAerialPoint,arenaOutline,arenaFrontageParking,arenaFrontageFence,ROOF_GATE,roofServiceFence} from '../src/overview/arena-aerial-fit.mjs';
import {distanceToLine} from '../src/overview/perimeter.mjs';import {campusProfile} from '../src/campus-height.mjs';
const p=campusPlan(),w=campusPlan({walking:true}),road=id=>p.roads.find(r=>r[3]===id),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8);
test('satellite fit elongates and narrows only the aerial Arena, retains eight lanes',()=>{
 assert.equal(SKY.lanes,8);assert.ok(ARENA_AERIAL.sx<1&&ARENA_AERIAL.sz>1);assert.ok(ARENA_AERIAL.yaw>0&&ARENA_AERIAL.yaw<Math.PI/8);
 const span=Math.hypot(...arenaAerialPoint(...skyPath(12,30.6)).map((n,i)=>n-arenaAerialPoint(...skyPath(44,30.6))[i]));near(span,86.2*ARENA_AERIAL.sz);
 assert.equal(w.roads.some(r=>r[3]==='arena-frontage-drive'),false);
 assert.deepEqual(road('gate1-to-library')[1][0],w.roads.find(r=>r[3]==='gate1-to-library')[1][0]);
});
test('registered NW road and Gate 6 drive clear the new roof and retain connections',()=>{
 const drive=road('arena-frontage-drive'),west=road('gate1-to-library');assert.deepEqual(drive[1][0],west[1][0]);assert.deepEqual(drive[1].at(-1),road('gate6-dropoff')[1].at(-1));
 assert.deepEqual(west[1].at(-1),road('arena-east')[1][0]);assert.deepEqual(west[1].at(-1),road('library-to-east')[1][0]);
 for(const [,points,width,id] of p.roads.filter(r=>['arena-frontage-drive','gate1-to-library','arena-east'].includes(r[3])))for(const q of arenaOutline)assert.ok(distanceToLine(...q,points)>width/2+.25,`roof crosses ${id}`);
 const parking=arenaFrontageParking(p);assert.ok(parking.length>=5);
 for(const q of parking){for(const c of q.corners)assert.ok(distanceToLine(...c,arenaOutline)>.59);assert.ok(q.d>4&&q.w>2);}
 const fence=[];arenaFrontageFence(p,(...r)=>fence.push(r),()=>{},campusProfile);assert.ok(fence.length>30);assert.ok(fence.every(r=>distanceToLine(r[0],r[2],drive[1])>=drive[2]/2-.15));
});
test('brick-room mesh leaves the intended open 1.25-unit pedestrian gate',()=>{
 const boxes=[],faces=[];roofServiceFence((...r)=>boxes.push(r),(...r)=>faces.push(r),20);assert.ok(boxes.length>35&&faces.length>20);near(ROOF_GATE.open[1]-ROOF_GATE.open[0],1.25);
 assert.ok(boxes.every(r=>Math.abs(r[2]-ROOF_GATE.z)>.025||r[0]<=ROOF_GATE.open[0]+.001||r[0]>=ROOF_GATE.open[1]-.001),'gateway remains clear');
 assert.ok(boxes.some(r=>r[2]>ROOF_GATE.z+.3&&Math.abs(r[0]-ROOF_GATE.open[0])<.01),'gate leaf visibly open');
});
test('Block M aerial rows are moved together, while walking geometry and arrival remain unchanged',()=>{
 const before=w.wings.filter(b=>b.name==='Block M'),after=p.wings.filter(b=>b.name==='Block M');assert.equal(before.length,4);assert.equal(after.length,4);
 for(let i=0;i<4;i++){assert.ok(after[i].z-before[i].z>2.7&&after[i].z-before[i].z<4);near(before[i].w,after[i].w);near(before[i].h,after[i].h);}
});

test('eight expanded track lanes stop clear of the east stand and the longer pitch fits the infield',()=>{
 const t=AERIAL_TRACK,outer=t.inner+t.lanes*t.laneWidth+.46;assert.equal(t.lanes,8);assert.ok(t.pitchD>SKY.pitchD&&t.pitchW>SKY.pitchW);
 const [east]=aerialTrackPath(24,outer);assert.ok(east<20.365);
 assert.ok(Math.hypot(t.pitchW/2,t.pitchD/2-t.halfStraight)<t.inner);
 for(let i=0;i<64;i++){const q=arenaAerialPoint(...aerialTrackPath(i,outer));assert.ok(distanceToLine(...q,arenaOutline)>.2);}
});
