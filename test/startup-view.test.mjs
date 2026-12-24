import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {prepareStartupView,warmCampusIdle} from '../src/startup-view.mjs';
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

test('pool normal and reflection maps warm once; idle compilation keeps different surface programs',async()=>{
 const {scene,camera,renderer}=fixture();
 const image={width:1,height:1},map=new T.Texture(image),normalMap=new T.Texture(image);
 const envMap=new T.CubeTexture(Array(6).fill(image)),roughnessMap=new T.Texture(image);
 const geo=new T.PlaneGeometry(1,1);
 const meshes=[{map},{map,normalMap},{map,roughnessMap},{map,envMap},{map,normalMap}].map(params=>{
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial(params));
  mesh.position.z=-4;scene.add(mesh);return mesh;
 });
 // The sky map is deliberately on a hidden era mesh: the initial visible
 // camera must skip it, and the idle pass must subsequently queue it once.
 meshes[3].visible=false;
 const uploads=[],programs=[];
 renderer.compileAsync=async()=>{};
 renderer.initTexture=texture=>uploads.push(texture);
 renderer.compile=batch=>programs.push(...batch.children);
 await prepareStartupView(T,renderer,scene,camera,false);
 assert.deepEqual(uploads,[map,normalMap,roughnessMap]);
 await warmCampusIdle(T,renderer,scene,camera,false,{priorityRoots:[meshes[3]]});
 assert.deepEqual(uploads,[map,normalMap,roughnessMap,envMap]);
 assert.deepEqual(programs,[meshes[3],meshes[0],meshes[1],meshes[2]]);
 assert.equal(meshes[3].visible,false);
});

test('GPU warm-up cache is renderer-local, version-aware and clears after context loss',async()=>{
 const shared=new T.Texture({width:1,height:1});
 function setup(){const f=fixture();const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial({map:shared}));mesh.position.z=-4;f.scene.add(mesh);f.renderer.compileAsync=async()=>{};f.uploads=[];f.renderer.initTexture=t=>f.uploads.push(t);return f;}
 const a=setup(),b=setup();const warm=f=>prepareStartupView(T,f.renderer,f.scene,f.camera,false);
 await warm(a);await warm(a);assert.equal(a.uploads.length,1);
 await warm(b);assert.equal(b.uploads.length,1,'distinct GPU must upload the same texture');
 shared.needsUpdate=true;await warm(a);assert.equal(a.uploads.length,2,'updated texture must be warmed');
 a.gl.canvas.dispatchEvent(new Event('webglcontextlost'));await warm(a);assert.equal(a.uploads.length,3,'restored GPU must reupload');
 await warm(a);assert.equal(a.uploads.length,3);
});

test('a failed texture upload remains eligible for the next warm-up',async()=>{
 const f=fixture(),texture=new T.Texture({width:1,height:1});const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial({map:texture}));mesh.position.z=-4;f.scene.add(mesh);
 f.renderer.compileAsync=async()=>{};f.renderer.initTexture=()=>{throw Error('upload failed')};
 await assert.rejects(prepareStartupView(T,f.renderer,f.scene,f.camera,false),/upload failed/);
 let uploads=0;f.renderer.initTexture=()=>uploads++;await prepareStartupView(T,f.renderer,f.scene,f.camera,false);assert.equal(uploads,1);
});
