import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {finishPaving,pavingChannels} from '../src/gate-paving.mjs';
import {wetRoads} from '../src/sandbox/rain.mjs';

test('tile normals wrap across both seams, and joints stay more matte',()=>{
 const data=new Uint8ClampedArray(16*4).fill(120);
 data[1]=84;
 const {normal,rough}=pavingChannels(data,4);
 assert.ok(normal[4]<128&&normal[12]>128);
 assert.ok(normal[17]>128&&normal[49]<128);
 assert.ok(rough[1]>rough[5]);
});

test('Gate 1 bands and forecourt share detail buffers at their own UV scale through rain',()=>{
 const scene=new T.Scene();
 function tile(name,x,y){
  const mat=new T.MeshStandardMaterial({name,map:new T.Texture()});
  mat.map.repeat.set(x,y);
  scene.add(new T.Mesh(new T.PlaneGeometry(),mat));
  return mat;
 }
 const grey=tile('gate asphalt',7,5.75),red=tile('Gate 1 terracotta setts',6.95,.4);
 finishPaving(T,{canvas:{width:4},getImageData:()=>({data:new Uint8ClampedArray(64)}),putImageData(){}},grey,red,true);
 for(const key of ['normalMap','roughnessMap']){
  assert.equal(grey[key].source,red[key].source);
  for(const m of [grey,red]){
   assert.ok(m[key].repeat.equals(m.map.repeat));
   assert.equal(m[key].colorSpace,T.NoColorSpace);
   assert.ok(m[key].flipY&&m[key].generateMipmaps);
  }
 }
 const reset=wetRoads(scene);
 assert.equal(red.roughness,.27);
 reset();
 assert.equal(grey.roughness,.94);
 assert.equal(red.roughness,.94);
});
