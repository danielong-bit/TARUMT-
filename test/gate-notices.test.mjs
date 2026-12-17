import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {parseGate} from '../src/gate-model.mjs';
import {buildGateNotices,drawGateNotices} from '../src/gate-notices.mjs';

test('photo-based sign copy keeps both distinct roadside notices',()=>{
 const lines=[];
 drawGateNotices({fillRect(){},fillText(s){lines.push(s);},beginPath(){},moveTo(){},lineTo(){},stroke(){},strokeRect(){},arc(){}},640,144);
 assert.deepEqual(lines,['PARK AT YOUR','OWN RISK','THIS IS A SMOKE FREE CAMPUS','SMOKING AND VAPING','ARE PROHIBITED']);
});

test('Gate 1 Blender notice fits either side of centre mullion without hiding text behind thinner rails',async()=>{
 const bytes=readFileSync(new URL('../src/assets/gate1-blender.glb',import.meta.url));
 const gate=await parseGate(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
 const print=buildGateNotices(T,null,true);gate.add(print);gate.updateMatrixWorld(true);
 const ray=new T.Raycaster();
 for(const sign of [-1,1])for(let u=.044;u<.832;u+=.0125)for(const y of [.638,.709,.793,.880,1.007]){
  const x=sign*u;
  ray.set(new T.Vector3(x,y,3),new T.Vector3(0,0,-1));
  const hits=ray.intersectObject(gate,true);
  assert.equal(hits[0]?.object,print,'panel obscured '+[x,y]);
  const frame=hits[1],lap=hits[0].point.z-frame.point.z;
  assert(lap>.003&&lap<.150,'panel too far from its backing '+[x,y,lap]);
 }
 ray.set(new T.Vector3(0,.82,3),new T.Vector3(0,0,-1));
 assert.equal(ray.intersectObject(print,false).length,0,'centre mullion covered');
});
