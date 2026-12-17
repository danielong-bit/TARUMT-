import test from 'node:test';
import assert from 'node:assert/strict';
import {createEraMaterials} from '../src/era-materials.mjs';

test('stable era performs no repeated material writes; intermediate and return states still update',()=>{
 let writes=0;
 const m=(userData={})=>({userData,z:'',a:0,set depthWrite(v){writes++;this.z=v;},set opacity(v){writes++;this.a=v;}});
 const day=m(),after=m({phaseOpacity:.6,phaseKeepTransparent:true});
 const update=createEraMaterials([day],[after]);
 assert(update(0));assert.equal(writes,4);assert.deepEqual([day.a,day.z,after.a,after.z],[1,true,0,false]);
 for(let i=0;i<600;i++)assert.equal(update(0),false);
 assert.equal(writes,4);
 assert(update(.25));assert.deepEqual([day.a,day.z,after.a,after.z],[.75,false,.15,false]);
 assert(update(1));assert.deepEqual([day.a,day.z,after.a,after.z],[0,false,.6,false]);
 assert(update(0));assert.equal(day.a,1);assert.equal(writes,16);
});
