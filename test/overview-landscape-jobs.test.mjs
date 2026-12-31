import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {runLandscapeJobs} from '../src/overview/landscape-jobs.mjs';
import {landscapeFaces,prependFloats} from '../src/overview/landscape-faces.mjs';
import {landscapeGrid,landscapeRoads} from '../src/overview/landscape.mjs';
import {campusLightWeight} from '../src/overview/night-reach.mjs';
import {campusPlan} from '../src/overview/plan.mjs';
import {buildNow} from '../src/build-stages.mjs';

function fixture(limit=2){
 const workers=[],plan={index:{at(){}},roads:[['road',[[1,2],[3,4]],5,'a']],wings:[],trees:[{x:4,z:7}]};
 class Worker {
  constructor(){if(workers.length===limit)throw Error('worker allocation');workers.push(this);}
  postMessage(data){this.data=structuredClone(data);}
  terminate(){this.closed=true;}
  send(data){this.onmessage({data});}
 }
 const ready=runLandscapeJobs(Worker,plan,false,[],true);
 return {workers,ready,plan};
}

test('parallel landscape waits for both parts and keeps owner draft edits in the canvas worker',async()=>{
 for(const first of [0,1]){
  const {workers,ready,plan}=fixture();
  assert.equal(workers[0].data.part,'canvas');
  assert.deepEqual(workers[0].data.plan.trees,plan.trees);
  assert.equal(workers[1].data.part,'grid');
  assert.deepEqual(workers[1].data.plan,{roads:plan.roads});
  let finished=false;
  ready.then(()=>{finished=true;});
  const parts=[{pixels:1},{position:2}];
  workers[first].send({progress:'start'});
  workers[first].send(parts[first]);
  await Promise.resolve();
  assert.equal(finished,false);
  assert.ok(workers[first].closed);
  workers[1-first].send(parts[1-first]);
  assert.deepEqual(await ready,{pixels:1,position:2});
  assert.ok(workers.every(w=>w.closed));
 }
});

test('worker limits preserve the complete single-worker and in-thread paths',async()=>{
 const {workers,ready}=fixture(1);
 assert.equal(workers[0].data.part,'all');
 workers[0].send({pixels:1,position:2});
 assert.deepEqual(await ready,{pixels:1,position:2});
 assert.equal(await fixture(0).ready,null);
 const bad=fixture();bad.workers[1].send({error:'unsupported'});
 assert.equal(await bad.ready,null);assert.ok(bad.workers.every(w=>w.closed));
});

test('district buffers retain exact triangle winding, linear colors, normals and night reach',()=>{
 const A=[-212.53123124,4,-33.8],B=[-241,6,-37],C=[-232,9,-19],D=[-217.35,0,-17.1];
 const faces=[[A,B,C,D,'#287f83'],[A,B,D,null,'#deddea']];
 const packed=buildNow(landscapeFaces(T,faces,true));
 const points=[A,B,C,C,D,A,A,B,D],geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
 geo.computeVertexNormals();
 assert.deepEqual(packed.position,geo.attributes.position.array);
 assert.deepEqual(packed.normal,geo.attributes.normal.array);
 assert.deepEqual(packed.nightNear,Float32Array.from(points,([x,,z])=>campusLightWeight(x,z)));
 assert.deepEqual(packed.color,new Float32Array(points.flatMap((_,i)=>new T.Color(faces[i<6?0:1][4]).toArray())));
 assert.deepEqual(prependFloats(packed.position,A),new Float32Array([...points.flat(),...A]));
});

test('real campus grid worker produces the same survey geometry and curb triangles as local generation',async t=>{
 const previous=globalThis.self;
 t.after(()=>{if(previous===undefined)delete globalThis.self;else globalThis.self=previous;});
 let result;
 globalThis.self={postMessage(data,transfer){if(!data.progress)result=structuredClone(data,{transfer});}};
 await import('../src/overview/landscape.worker.mjs');
 const plan=campusPlan();
 for(const lite of [false,true]){
  self.onmessage({data:{part:'grid',plan:{roads:plan.roads},lite}});
  assert.ok(!result.error,result.error);
  const faces=[];
  const geo=buildNow(landscapeGrid(T,landscapeRoads(plan.roads),lite,(...args)=>faces.push(args)));
  assert.ok(faces.length>10000);
  assert.deepEqual(result.parameters,geo.parameters);
  assert.deepEqual(result.index,geo.index.array);
  for(const key of ['position','uv','normal'])assert.deepEqual(result[key],geo.attributes[key].array);
  const pos=[],colors=[];
  for(const [a,b,c,d,tint] of faces){
   pos.push(...a,...b,...c,...c,...d,...a);
   const rgb=new T.Color(tint).toArray();
   for(let k=0;k<6;k++)colors.push(...rgb);
  }
  assert.deepEqual(result.curbBuffers.position,new Float32Array(pos));
  assert.deepEqual(result.curbBuffers.color,new Float32Array(colors));
 }
});
