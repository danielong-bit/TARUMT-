import test from 'node:test';
import assert from 'node:assert/strict';
import {contourPaths,terrainShadeGrid,contourPathStages,terrainShadeGridStages} from '../src/grade-contours.mjs';
import {campusProfile} from '../src/campus-height.mjs';
import {projectPoint} from '../src/campus-guide.mjs';
import {buildInFrames} from '../src/build-stages.mjs';

test('cooperative map relief exactly preserves all campus contour paths and every hillshade byte',async()=>{
 const bounds=[-320,-155,390,201],config={sample:campusProfile,bounds,step:7,interval:2,project:projectPoint},shadeConfig={sample:campusProfile,bounds,step:5};
 const expectedPaths=contourPaths(config),expectedShade=terrainShadeGrid(shadeConfig);
 let turns=0;
 const pause=async()=>{turns++;await new Promise(resolve=>setImmediate(resolve));};
 const actualPaths=await buildInFrames(contourPathStages(config),pause);
 const actualShade=await buildInFrames(terrainShadeGridStages(shadeConfig),pause);
 assert.deepEqual(actualPaths,expectedPaths);
 assert.deepEqual(actualShade,expectedShade);
 assert.equal(actualShade.width,142);
 assert.equal(actualShade.height,72);
});

test('stages expose bounded batches and preserve original sampling order, voids and error checks',()=>{
 const bounds=[-20,-20,20,20],sample=(x,z)=>x>8?NaN:(x+z)*.14;
 for(const [stages,sync] of [[contourPathStages,contourPaths],[terrainShadeGridStages,terrainShadeGrid]]){
  let callsA=[],callsB=[],perBatch=0,next;
  const opts={bounds,step:1,interval:2},g=stages({...opts,sample(x,z){callsA.push([x,z]);perBatch++;return sample(x,z);}});
  do{perBatch=0;next=g.next();assert(perBatch<=48);}while(!next.done);
  const expected=sync({...opts,sample(x,z){callsB.push([x,z]);return sample(x,z);}});
  assert.deepEqual(callsA,callsB);
  assert.deepEqual(next.value,expected);
 }
 assert.throws(()=>contourPathStages({sample,bounds,step:.001}).next(),/too dense/);
 assert.throws(()=>terrainShadeGridStages({sample,bounds,step:.001}).next(),/too dense/);
});
