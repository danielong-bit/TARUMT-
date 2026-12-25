import test from 'node:test';
import assert from 'node:assert/strict';
import {gate3RoadQuads,subtractGate3Road} from '../src/campus-packs/gate3-paving-seam.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-roads.mjs';
import {gate3SeamScreen} from '../scripts/qa/gate3-seam-screen.mjs';
const area=p=>Math.abs(p.reduce((a,v,i)=>a+v[0]*p[(i+1)%p.length][1]-v[1]*p[(i+1)%p.length][0],0))/2;

test('Gate 3 clipping conserves exposed paver area and leaves an unrelated slab exact',()=>{
 const clip={polygon:[[0,0],[4,0],[4,4],[0,4]],bounds:[0,0,4,4]};
 const square=[[-1,-1],[5,-1],[5,5],[-1,5]];
 const parts=subtractGate3Road(square,[clip]);
 assert.equal(parts.reduce((a,p)=>a+area(p),0),20);
 assert.deepEqual(subtractGate3Road([[1,1],[3,1],[3,3],[1,3]],[clip]),[]);
 const far=[[7,3],[9,3],[9,4],[7,4]];
 assert.deepEqual(subtractGate3Road(far,[clip]),[far]);
 const index=createRoadIndex({recurve:true}),road=index.byId.get('gate3-spur');
 assert.equal(gate3RoadQuads(road).length,road.s.length-1);
});
for(const lite of [true,false])test('actual '+(lite?'Lite':'Full')+' Gate 3 cap, verge and route remain continuous without paver/paint bleed',(t)=>{
 const r=gate3SeamScreen(lite,{terrain:false});t.diagnostic(JSON.stringify(r));
 assert(r.motorSamples>15000);
 assert.equal(r.missingMotor,0);assert.equal(r.walkOverlapCount,0);assert.equal(r.protrusions,0);
 assert(r.maxPlayerVehicleGap<.03&&r.maxPlayerMotorGap<.03);
 assert(r.exposedSamples>100);assert.equal(r.missingExposed,0);assert.equal(r.invalidExposedFoot,0);
 assert.equal(r.blocked,0);assert.equal(r.movementSamples,1500);assert(r.maxMoveRise<.18);
 for(const p of r.pixelProbes){assert.equal(p.motorBehind,.066);assert.equal(p.topDatum,p.pixel[0]===570?.09:.066);}
 assert.equal(r.roadRefinement.capped,false);
});
