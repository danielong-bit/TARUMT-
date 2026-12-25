// Exact parity on emitted Full/Lite pavement; scoped CPU timings, not browser FPS.
// node --expose-gc scripts/qa/vehicle-pavement-index-ab.mjs proof.json
import * as T from 'three';
import {execFileSync} from 'node:child_process';
import {vehicleSpaceFixture} from './vehicle-space-fixture.mjs';
import {campusProfile,configureCampusCuts} from '../../src/campus-height.mjs';
import {trafficRoutes} from '../../src/traffic.mjs';
import {campusPlan} from '../../src/overview/plan.mjs';
import {campusBusPose,busCircuitLength} from '../../src/life-campus-bus.mjs';
import {vehiclePavement as after} from '../../src/vehicle-pavement.mjs';
const base=process.env.PAVEMENT_BASE_REF||'b3d20538cf659902ebc2771db2464c13d97bb3a4';
const previous=execFileSync('git',['show',base+':src/vehicle-pavement.mjs']);
const {vehiclePavement:before}=await import('data:text/javascript;base64,'+previous.toString('base64'));
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out=process.argv[2]||'/tmp/vehicle-pavement-ab.json',report=[];
for(const lite of [true,false]){
 const {scene}=vehicleSpaceFixture(lite,{graded:true});
 const bounds={west:-320,east:375,north:-145,south:245};
 let t=performance.now(),a=before(T,scene,bounds),buildA=performance.now()-t;
 t=performance.now();const b=after(T,scene,bounds),buildB=performance.now()-t;
 const road=trafficRoutes(campusPlan({walking:true}).roads,false)[0].line,queries=[];
 for(const [len,pose] of [[road.length,s=>road.at(s)],[busCircuitLength,campusBusPose]])for(let s=0;s<len;s+=.42){
  const {x,z,dx,dz}=pose(s);for(const u of [-2,-1.115,-1.015,-.915,0,.915,1.015,1.115,2])for(const v of [-1.9,0,1.9]){
   const X=x+dz*u+dx*v,Z=z-dx*u+dz*v;queries.push([X,Z,campusProfile(X,Z)]);
  }
 }
 let hits=0,missing=0;
 for(const q of queries){const x=a(...q),y=b(...q);assert(Object.is(x,y),JSON.stringify({q,x,y}));if(x===null)missing++;else hits++;}
 const ms=[];
 const bench=f=>{let sum=0;const t=performance.now();for(let i=0;i<8;i++)for(const [x,z,ref] of queries)sum+=f(x,z,ref)??-7;return {ms:performance.now()-t,sum};};
 bench(a);bench(b);
 for(let i=0;i<5;i++){let x,y;if(i%2===0){x=bench(a);y=bench(b);}else{y=bench(b);x=bench(a);}assert.equal(x.sum,y.sum);ms.push({baseline:x.ms,candidate:y.ms});}
 const buildPairs=[];
 const build=f=>{global.gc?.();const t=performance.now();const fn=f(T,scene,bounds);const ms=performance.now()-t;assert.equal(fn(...queries[1000]),a(...queries[1000]));return ms;};
 for(let i=0;i<5;i++){let baseline,candidate;if(i%2){candidate=build(after);baseline=build(before);}else{baseline=build(before);candidate=build(after);}buildPairs.push({baseline,candidate});}
 const record={base,lite,queries:queries.length,hits,missing,exactParity:true,buildA,buildB,ms,buildPairs};report.push(record);console.log(JSON.stringify(record));fs.writeFileSync(out,JSON.stringify(report,null,2));
 configureCampusCuts([]);
 }
