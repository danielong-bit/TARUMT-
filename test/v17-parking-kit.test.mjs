import test from 'node:test';import assert from 'node:assert/strict';
import {LOT_PLANS,bayCorners,parkingThroat} from '../src/campus-packs/official-parking-layout.mjs';
import {OFFICIAL_PARKING,parkingContains} from '../src/campus-packs/official-parking.mjs';import {parkingMask,sampleParkingMask} from '../src/campus-packs/parking-mask.mjs';
import {PARKING_OCCUPIED} from '../src/campus-packs/official-parking-kit.mjs';
import {parkingRoadIntervals} from '../src/campus-packs/parking-road-mouths.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
test('All twelve parcels have real stall paint, physically contained occupied envelopes and unique stall centers',()=>{
 const tex=parkingMask();assert.equal(LOT_PLANS.length,12);assert.equal(LOT_PLANS.flatMap(p=>p.bays).length,191);
 for(const plan of LOT_PLANS){const parcel=OFFICIAL_PARKING.find(p=>p.sourceSeq===plan.id);const used=new Set(PARKING_OCCUPIED[plan.id]);assert.equal(used.size,plan.occupancy);
  for(const [i,b] of plan.bays.entries()){const corners=bayCorners(b);assert(corners.every(p=>parkingContains(parcel.polygon,...p)),'stall outside parcel: '+[plan.id,i]);
   const [a,c]=corners,d=[(a[0]+c[0])/2,(a[1]+c[1])/2];assert(sampleParkingMask(tex,...d)>143,'missing actual bay side: '+[plan.id,i]);}
 }
});
test('North parking #23 is the four parallel stalls along the actual lot, not the sports hall',()=>{
 const p=LOT_PLANS.find(l=>l.id===23);assert.deepEqual(PARKING_OCCUPIED[23].map(i=>p.bays[i]).map(b=>[+b.x.toFixed(1),+b.z.toFixed(1)]),[[-98.7,-92.1],[-92.9,-92.1],[-81.3,-92.1]]);
});
test('Every registered entrance has an interruption in its road-side kerb, preserving opposing kerb and lane',()=>{
 const roads=createRoadIndex({recurve:true});for(const p of LOT_PLANS){const q=roads.byId.get(p.entry.road),found=[];
 for(const side of [-1,1])for(let i=1;i<q.s.length;i++)for(const [a,b,m]of parkingRoadIntervals(q,side,q.s[i-1],q.s[i]))if(m){const point=q.at((a+b)/2,side*q.half);if(Math.hypot(point[0]-p.entry.to[0],point[1]-p.entry.to[1])<3)found.push([side,b-a]);}
 assert.equal(new Set(found.map(a=>a[0])).size,1,'wrong number of road sides opened: '+p.id);assert(Math.abs(found.reduce((n,a)=>n+a[1],0)-4.10)<.035,'opening width: '+p.id);
 const h=parkingThroat(p);if(h.length){const pts=h.reduce((a,v)=>[a[0]+v[0]/4,a[1]+v[1]/4],[0,0]);assert(sampleParkingMask(parkingMask(),...pts)>=128,'unstyled throat: '+p.id);}
 }});
