import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {timeWave} from '../src/overview/time-wave.mjs';
import {arenaDrive} from '../src/overview/arena-drive.mjs';
import {historicPad} from '../src/overview/arena-history.mjs';
import {arenaLocal} from '../src/overview/arena-plan.mjs';
import {buildNow} from '../src/build-stages.mjs';

test('the two 2025 views retire the entire sign and both entrance roofs with the Arena',()=>{
 const scene=new T.Scene(),wave=timeWave(T,[-19,53]),fixed=[],modern=[];
 buildNow(arenaDrive(T,scene,(...args)=>fixed.push(args),()=>{},()=>0,0,wave,(...args)=>modern.push(args)));
 const sign=scene.getObjectByName('Arena / freestanding entrance letters');
 assert.ok(sign?.children.length>10);
 const roof=b=>b[1]===3.84&&b[4]===.126;
 assert.equal(modern.filter(roof).length,2);
 assert.equal(fixed.filter(roof).length,0);
 const canopy=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),modern.length);
 wave.stage(canopy,2);
 for(const era of [0,1,2,1,0,2]){
  wave.change(era,0,true);
  assert.equal(canopy.visible,era===2);
  assert.ok(sign.children.every(m=>m.visible===(era===2)));
  assert.ok(scene.children.find(o=>o.isMesh).visible,'street sign must remain');
 }
});

test('historic turf and earthworks share smooth curved ends with closed side skirts',()=>{
 for(const phase of [0,1]){
  const pad=historicPad(T,phase),position=pad.geometry.attributes.position;
  const vertices=new Set(),points=new Map();
  for(let i=0;i<position.count;i++){
   const [u,v]=arenaLocal(position.getX(i),position.getZ(i));
   assert.ok(Math.abs(u)<=23.001&&Math.abs(v)<=43.001);
   const key=u.toFixed(3)+','+v.toFixed(3);
   if(!points.has(key))points.set(key,new Set());
   points.get(key).add(position.getY(i));
   if(Math.abs(v)>24)vertices.add(key);
  }
  assert.ok(vertices.size>120);
  assert.ok([...points.values()].every(heights=>heights.size===2));
 }
});
