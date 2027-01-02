import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { roomPane, addInteriors } from '../src/campus-packs/interior-mapping.mjs';
import { addLawnSplat, lawnAtlas } from '../src/campus-packs/lawn-splat.mjs';
import { makeCampusGround } from '../src/grade-scene.mjs';

test('one continuous interior across a bay, with physical mullion gaps',()=>{
 for(const [width,n] of [[2.931,5],[1.663,3],[3.39,5]]){
  const panes=Array.from({length:n},(_,i)=>roomPane(i,n,width,1.945,0));
  for(const [i,[x,y,w,h]] of panes.entries()){
   assert.equal(Math.floor(x),2);
   assert.ok(x+w<3 && y>0 && y+h<1);
   if(i)assert.ok(Math.abs((x-panes[i-1][0]-w)*4.8-.016)<1e-6);
  }
  assert.ok(Math.abs(panes[0][0]+panes.at(-1)[0]+panes[0][2]-5)<1e-6);
 }
});

test('room shader preserves reflections and distinguishes instanced glazing',()=>{
 const keys=new Set();
 for(const instanced of [true,false]){
  const m=new T.MeshStandardMaterial();
  m.onBeforeCompile=s=>{s.fragmentShader='// original glass\n'+s.fragmentShader;};
  addInteriors(T,m,instanced);
  keys.add(m.customProgramCacheKey());
  const shader={...T.ShaderLib.standard, uniforms:{}};
  m.onBeforeCompile(shader);
  assert.ok(shader.fragmentShader.includes('// original glass'));
  assert.ok(shader.fragmentShader.includes('#include <opaque_fragment>'));
  assert.equal(shader.fragmentShader.includes('#define ROOM_TRANSOM'),instanced);
  assert.ok(shader.vertexShader.includes('vRoomPane'));
 }
 assert.equal(keys.size,2);
});

test('terrain and parking share one mipmapped atlas and keep the parking overlay last',()=>{
 const m=new T.MeshStandardMaterial({name:'laterite'});
 const model=makeCampusGround(T,()=>0,{material:m,bounds:[345,-62,355,-52],near:[345,-62,355,-52],step:5,adaptiveGround:false});
 const texture=lawnAtlas(T);
 assert.equal(texture.image.data.length,256*256*4);
 assert.equal(texture.wrapS,T.RepeatWrapping);
 assert.ok(texture.generateMipmaps);
 assert.ok(model.children[0].userData.parkingMask);
 const verge=new T.MeshStandardMaterial();
 addLawnSplat(T,verge);
 for(const mat of [model.material,model.children[0].material,verge]){
  const s={...T.ShaderLib.standard, uniforms:{}};
  mat.onBeforeCompile(s);
  assert.equal(s.uniforms.uGroundCover.value,texture);
  assert.ok(s.fragmentShader.includes('mix(blades,earth,soil)'));
  if(mat!==model.children[0].material)continue;
  assert.ok(s.fragmentShader.indexOf('float lot=tarLot')>s.fragmentShader.indexOf('mix(blades,earth,soil)'));
 }
});
