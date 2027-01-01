import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {timeWave} from '../src/overview/time-wave.mjs';
import {arenaDrive} from '../src/overview/arena-drive.mjs';
import {historicSite} from '../src/overview/arena-history.mjs';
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

test('the pitch follows terrain without raised grass slabs or freestanding chalk lines',()=>{
 const wave=timeWave(T,[0,0]),mat=new T.MeshLambertMaterial();
 wave.surface(mat,-1,true);
 const s={vertexShader:'#include <project_vertex>',fragmentShader:'#include <clipping_planes_fragment>\n#include <map_fragment>\n#include <opaque_fragment>',uniforms:{}};
 mat.onBeforeCompile(s);
 assert.match(s.fragmentShader,/siteYear<1.5/);
 assert.match(s.fragmentShader,/diffuseColor.rgb=mix\(turf/);
 assert.ok(historicSite(0).every(row=>row[3]<=6&&row[5]<=22));
});
