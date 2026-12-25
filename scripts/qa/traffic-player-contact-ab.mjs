// Paired CPU diagnostic of actual walking traffic producers, not browser FPS.
// Run from candidate with node scripts/qa/traffic-player-contact-ab.mjs /path/to/baseline/src/traffic.mjs.
import * as T from 'three';
import {pathToFileURL} from 'node:url';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import {campusPlan} from '../../src/overview/plan.mjs';
import {campusProfile} from '../../src/campus-height.mjs';
import {traffic as candidateTraffic} from '../../src/traffic.mjs';
const {traffic:baseTraffic}=await import(pathToFileURL(process.argv[2]));
const player={x:0,z:0,y:campusProfile(0,0)},roads=campusPlan({walking:true}).roads;
const samples=[];
function run(producer,lite,proposed){
 const scene=new T.Scene();let calls=0;const level=(x,z)=>{calls++;return campusProfile(x,z)+.066;};
 const update=producer(T,scene,roads,level,false,lite);
 for(let i=0;i<20;i++)update(i*.04,player,true);
 calls=0;let guardCalls=0;
 const start=performance.now();for(let i=20;i<140;i++){update(i*.04,player,true);if(proposed)for(let k=0;k<4;k++){assert(update.walkOpen(player.x+k*.02,player.y,player.z,1.76,player));guardCalls++;}}
 const ms=performance.now()-start,poses=scene.children.flatMap(m=>Array.from({length:m.count},(_,i)=>Array.from(m.instanceMatrix.array.slice(i*16,i*16+16))));
 return {ms,calls,guardCalls,poses};
}
for(const lite of [true,false]){
 for(let repetition=0;repetition<4;repetition++){
  const order=repetition%2===0?['base','candidate']:['candidate','base'],pair={lite,repetition};
  for(const kind of order)pair[kind]=run(kind==='base'?baseTraffic:candidateTraffic,lite,kind==='candidate');
  assert.deepEqual(pair.candidate.poses,pair.base.poses,'unobstructed rendered traffic trajectories changed');
  assert.equal(pair.candidate.calls,pair.base.calls,'unobstructed terrain sample count changed');
  for(const k of ['base','candidate']){pair[k].cars=pair[k].poses.length;delete pair[k].poses;}
  samples.push(pair);
 }
}
console.log(JSON.stringify({kind:'local CPU producer only, not hardware FPS',player,framesPerRun:120,samples},null,2));
