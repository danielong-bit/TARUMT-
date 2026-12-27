// node --expose-gc scripts/qa/teaching-build.mjs ../baseline
// Use a local checkout for the baseline. Both builds get the same Three
// version and no DOM. Time only the geometry installer, then compare bytes.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as T from 'three';
import {installTeachingCourts as current} from '../../src/teaching-courts/index.mjs';

assert.ok(process.argv[2]&&global.gc,'Use node --expose-gc scripts/qa/teaching-build.mjs ../baseline');
const file=resolve(process.argv[2],'src/teaching-courts/index.mjs');
const {installTeachingCourts:baseline}=await import(pathToFileURL(file));

function sample(build,lite){
 const roots={scene:new T.Group(),present:new T.Group(),after:new T.Group()};
 const api={...roots,highRelief:true,support(){},block(){},lite};
 global.gc();
 const start=performance.now();
 build(T,api);
 const ms=performance.now()-start;
 const hash=createHash('sha256');
 let size=0;
 for(const root of Object.values(roots))root.traverse(o=>{
  if(!o.geometry)return;
  const attrs=[o.geometry.index,...Object.values(o.geometry.attributes),o.instanceMatrix,o.instanceColor];
  for(const a of attrs)if(a){
   hash.update(a.array);
   size+=a.array.byteLength;
  }
 });
 return {ms,size,hash:hash.digest('hex')};
}

function median(times){
 const sorted=[...times].sort((a,b)=>a-b);
 const mid=sorted.length/2;
 return (sorted[mid-1]+sorted[mid])/2;
}

function compare(lite){
 const builders={A:baseline,B:current};
 const {size,hash:reference}=sample(baseline,lite);
 const result={A:[],B:[],size,reference};
 function check({hash,size:bytes}){
  assert.equal(bytes,size);
  assert.equal(hash,reference,'Teaching vertex, index or instance bytes changed');
 }
 check(sample(current,lite));
 for(const id of 'ABBAABBAABBA'){
  const run=sample(builders[id],lite);
  check(run);
  result[id].push(run.ms);
 }
 return {...result,oldMs:median(result.A),newMs:median(result.B)};
}

console.log(JSON.stringify({lite:compare(true),full:compare(false)}));
