import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {prepareStartupView} from '../src/startup-view.mjs';
import {roadWriter} from '../src/campus-packs/campus-road-geometry.mjs';

function fixture(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,30);
 const canvas=new EventTarget(),gl={canvas,isContextLost:()=>false};
 const old=new T.WebGLRenderTarget(2,2);
 const renderer={target:old,getContext:()=>gl,getRenderTarget(){return this.target},setRenderTarget(t){this.target=t}};
 return {scene,camera,gl,old,renderer};
}
test('warm the visible camera only and leave the film target, parents and transforms intact',async()=>{
 const {scene,camera,old,renderer}=fixture();
 const mesh=()=>{const o=new T.Mesh(new T.BoxGeometry());o.position.z=-4;scene.add(o);return o};
 const visible=mesh(),metal=mesh(),hidden=mesh(),culled=mesh(),behind=mesh();
 metal.material.envMap=new T.Texture();
 hidden.visible=false;culled.layers.disableAll();behind.position.z=6;
 const original=[...scene.children];
 let disposed=false;
 renderer.compileAsync=async (view,cam,world)=>{
  assert.equal(world,scene);assert.equal(cam,camera);
  assert.deepEqual(view.children,[metal,visible]);
  assert.equal(visible.parent,scene);
  assert.equal(renderer.target.width,1);
  renderer.target.addEventListener('dispose',()=>{disposed=true});
 };
 await prepareStartupView(T,renderer,scene,camera,true);
 assert.ok(disposed);assert.equal(renderer.target,old);
 assert.deepEqual(scene.children,original);
});
test('a compilation error or a lost graphics context cannot strand the startup render target',async()=>{
 const {scene,camera,renderer,old,gl}=fixture();
 renderer.compileAsync=()=>{throw Error('compiler')};
 await assert.rejects(prepareStartupView(T,renderer,scene,camera,true),/compiler/);
 assert.equal(renderer.target,old);
 renderer.compileAsync=()=>new Promise(()=>{});
 const ready=prepareStartupView(T,renderer,scene,camera,false);
 gl.canvas.dispatchEvent(new Event('webglcontextlost'));
 await ready;assert.equal(renderer.target,old);
 gl.isContextLost=()=>true;
 renderer.compileAsync=()=>assert.fail('lost context');
 await prepareStartupView(T,renderer,scene,camera,false);
});
test('street sectors share immutable textures, with isolated materials and tier settings',()=>{
 function surfaces(lite){
  const scene=new T.Group(),w=roadWriter(T,{scene,lite});
  for(const mode of [0,1])w.face([[0,0,0],[0,0,1],[1,0,1]],0xffffff,mode);
  w.finish();return scene.children.map(o=>o.material);
 }
 const [road,metal]=surfaces(false),[next,other]=surfaces(false),[low]=surfaces(true);
 assert.notEqual(road,next);assert.equal(road.map,next.map);assert.equal(road.bumpMap,next.bumpMap);
 assert.equal(metal.map,other.map);assert.equal(low.bumpMap,null);
 assert.equal(low.map.anisotropy,2);assert.equal(road.map.anisotropy,8);
 assert.equal(road.map.colorSpace,T.SRGBColorSpace);assert.equal(road.bumpMap.colorSpace,T.NoColorSpace);
});

test('startup batches share texture uploads and exclude hidden maps and render targets',async()=>{
 const {scene,camera,old,renderer}=fixture(),uploads=[];
 const map=new T.Texture({width:1,height:1}),target=new T.WebGLRenderTarget(1,1);
 const geometry=new T.BoxGeometry();
 for(let i=0;i<80;i++){
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({map,roughnessMap:target.texture}));
  mesh.position.z=-3;scene.add(mesh);
 }
 const hidden=new T.Mesh(geometry,new T.MeshStandardMaterial({map:new T.Texture({width:1,height:1})}));
 hidden.visible=false;scene.add(hidden);
 const queued=new Set();
 renderer.compile=batch=>batch.children.forEach(o=>queued.add(o));
 renderer.compileAsync=async view=>assert.deepEqual([...queued],view.children);
 renderer.initTexture=texture=>{assert.equal(renderer.target,old);uploads.push(texture);};
 await prepareStartupView(T,renderer,scene,camera,true);
 assert.equal(queued.size,80);
 assert.deepEqual(uploads,[map]);
});
