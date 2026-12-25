// Measure first invocation in fresh Node processes, alternating A/B order.
// Usage: node scripts/qa/weather-map-cold-bench.mjs /absolute/path/to/baseline-age.mjs [pairs=15]
// Materialize baseline: git show <commit>:src/age.mjs > /tmp/baseline-age.mjs
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import * as T from 'three';
const self=fileURLToPath(import.meta.url), candidate=fileURLToPath(new URL('../../src/age.mjs',import.meta.url));
const HASH='7a0a67ba5bee376902db553b57a11021d32437b915d245d0b5673a0fbbdc0e21';
if(process.argv[2]==='--measure'){
 const {weatherMap}=await import(pathToFileURL(process.argv[3]).href);
 const cpu=process.cpuUsage(),start=performance.now(),t=weatherMap(T),wallMs=performance.now()-start,spent=process.cpuUsage(cpu);
 try {
  const hash=createHash('sha256').update(t.image.data).digest('hex');assert.equal(hash,HASH);
  assert.deepEqual([t.image.width,t.image.height,t.image.data.length,t.wrapS,t.wrapT,t.generateMipmaps,t.minFilter,t.magFilter,t.format,t.type,t.version,t.unpackAlignment,t.flipY],
   [512,512,512*512*4,T.RepeatWrapping,T.RepeatWrapping,true,T.LinearMipmapLinearFilter,T.LinearFilter,T.RGBAFormat,T.UnsignedByteType,1,1,false]);
  console.log(JSON.stringify({wallMs,cpuMs:(spent.user+spent.system)/1000,hash}));
 } finally {t.dispose();}
}else{
 assert(process.argv[2],'Pass baseline module path');
 const baseline=resolve(process.argv[2]),pairs=Number(process.argv[3]||15);assert(Number.isInteger(pairs)&&pairs>0&&pairs<=100);
 const results={baseline:[],candidate:[]};
 for(let i=0;i<pairs;i++)for(const key of i%2?['candidate','baseline']:['baseline','candidate']){
  const r=spawnSync(process.execPath,[self,'--measure',key==='baseline'?baseline:candidate],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr||'Child measurement failed');results[key].push(JSON.parse(r.stdout));
 }
 const median=values=>{const a=values.slice().sort((x,y)=>x-y),i=Math.floor(a.length/2);return a.length%2?a[i]:(a[i-1]+a[i])/2;};
 const summary={};for(const m of ['wallMs','cpuMs'])summary[m]={baseline:median(results.baseline.map(x=>x[m])),candidate:median(results.candidate.map(x=>x[m])),pairedRatio:median(results.baseline.map((x,i)=>results.candidate[i][m]/x[m]))};
 console.log(JSON.stringify({node:process.version,pairs,summary,results},null,2));
}
