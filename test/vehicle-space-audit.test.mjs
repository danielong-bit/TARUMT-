import assert from 'node:assert/strict';
import test from 'node:test';
import {audit} from '../scripts/qa/vehicle-space-audit.mjs';
const required={'Library-car':7,'Library-motorcycle':8,'Melati-display':3,'legacy-coach':2,'CITC-bays':11,'Malinja-residential':16,'Malinja-start':9,'Gate2-streetview':13,'Rimba-cars':4};
test('registered parked vehicles leave footways, known route centerlines and solids clear; moving coach clears full circuit',()=>{
 const d=audit(true);
 for(const [producer,min] of Object.entries(required))assert(d.counts[producer]>=min,producer+' missing vehicles: refusing an empty pass');
 assert.equal(d.counts['Arena-display']??0,0,'legacy Gate 1 display cars removed, other producers retained');
 assert(d.walkRoutes>=108&&d.footwayCount>=34&&d.roadCount>=23&&d.blockCount>2100);
 for(const v of d.list) {
  assert.deepEqual(v.hits,[],v.id+' intersects solid');
  assert(v.routes.gap>.31,v.id+' obstructs a known pedestrian route');
  assert(v.footways.gap>.31,v.id+' occupies a mapped footway center');
 }
 const slopes=d.list.filter(q=>q.id.startsWith('Melati-display'));
 assert(slopes.every(q=>Math.abs(Math.sin(q.yaw))>.65),'rotated parked cars need rotated solid bodies');
 assert(d.bus.sampleCount>=1300&&d.bus.length>170);assert.deepEqual(d.bus.hits,[]);
});
