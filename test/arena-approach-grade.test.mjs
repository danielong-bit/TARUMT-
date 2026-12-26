import test from 'node:test';
import assert from 'node:assert/strict';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {campusProfile as grade, campusGroundHeight} from '../src/campus-height.mjs';
import {arenaApproachGrade} from '../src/arena-approach-grade.mjs';
import {refineGround} from '../src/refine-ground.mjs';

test('The court bank ends before the Arena portico and inner service road', t=>{
 const q=createRoadIndex({recurve:true}).byId.get('gate6-dropoff');
 let peak=0,rise=0;
 for(let i=0;i<=700;i++){
  const s=q.length-i*.05;
  const edge=offset=>grade(...q.at(s,offset));
  peak=Math.max(peak,Math.abs(edge(-q.half)-edge(q.half)));
  for(const side of [-1,0,1]){
   const offset=side*q.half, h=edge(offset);
   assert.equal(h,campusGroundHeight(...q.at(s,offset)));
   if(i)rise=Math.max(rise,Math.abs(h-grade(...q.at(s+.05,offset))));
  }
 }
 assert(peak<.06, 'crossfall across the 4.6m asphalt: '+peak);
 assert(rise<.005,'sudden drop on the longitudinal grade: '+rise);
 t.diagnostic('35m from portico to bend, greatest crossfall '+(peak*100).toFixed(2)+' cm');
 for(const [x,z] of [[31,20],[58,25.94],[15,38],[64,53],[73,33],[200,-5]]){
  assert.equal(arenaApproachGrade(x,z,3,1),3);
 }
});

test('A capped refinement round spends remaining space on the worst edge, preserving shared triangles and reserve',()=>{
 // Two triangles whose common diagonal passes through a sharp summit.
 const pos=[0,0,0, 0,0,1, 1,0,0, 1,0,1],uv=Array(8).fill(0),rgb=Array(12).fill(1),stats={};
 const profile=(x,z)=>.2*Math.sin(x*Math.PI)+.3*Math.sin(z*Math.PI);
 const index=refineGround({pos,uv,rgb,idx:[0,1,2,1,3,2],profile,datum:0,
  vertexLimit:7,reserve:2,stats,tolerance:.012});
 assert.equal(stats.added,1);
 assert.equal(stats.capped,true);
 assert.deepEqual(pos.slice(12),[.5,.5,.5]);
 assert.equal(index.length,12);
 assert.equal(index.filter(i=>i===4).length,4);
 assert.equal(pos.length/3+2,7);
});
