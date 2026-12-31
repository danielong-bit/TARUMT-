import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildInFrames} from '../src/build-stages.mjs';
import {campusRoadStages,installCampusRoads} from '../src/campus-packs/campus-roads.mjs';

for(const lite of [true,false])test('road build yields between routes without changing geometry or blockers, lite='+lite,async()=>{
 function fixture(){
  const blockers=[];
  return {scene:new T.Group(),after:new T.Group(),present:new T.Group(),lite,highRelief:true,
   blockers,block:(...args)=>blockers.push(args)};
 }
 const context={recurveMalinja:true,arcade:true},a=fixture(),b=fixture();
 const expected=installCampusRoads(T,a,context);
 let pauses=0;
 const result=await buildInFrames(campusRoadStages(T,b,context),async()=>{pauses++;},0);
 assert.ok(pauses>=expected.routes.lines.length);
 assert.deepEqual(result.stats,expected.stats);
 assert.deepEqual(b.blockers,a.blockers);
 for(const root of ['scene','present','after']){
  const before=a[root].children,after=b[root].children;
  assert.deepEqual(after.map(o=>o.name),before.map(o=>o.name));
  before.forEach(({geometry:g},i)=>{
   const other=after[i].geometry;
   assert.deepEqual(other.index.array,g.index.array);
   for(const name in g.attributes)assert.deepEqual(other.attributes[name].array,g.attributes[name].array);
  });
 }
});
