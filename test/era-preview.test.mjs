import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {compilePreview,previewLayouts,primeEraPreview} from '../src/era-preview.mjs';
import {eraFeatureVersion} from '../src/era-materials.mjs';
import {clearStartupWarmup} from '../src/startup-resources.mjs';

function fixture(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(),root=new T.Group();
 const m=new T.MeshLambertMaterial({transparent:true});
 m.userData.phaseWasOpaque=true;
 const mesh=new T.Mesh(new T.BoxGeometry(),m);
 mesh.position.z=-4;
 root.visible=false;root.add(mesh,mesh.clone());scene.add(root);
 scene.updateMatrixWorld();camera.updateMatrixWorld();
 let current=null;
 const calls=[];
 const renderer={
  getRenderTarget:()=>current,setRenderTarget:next=>current=next,
  extensions:{has:k=>k==='KHR_parallel_shader_compile'},
  compile(group){calls.push(group.children.map(o=>o.material.transparent));}
 };
 return {scene,camera,root,m,mesh,renderer,calls};
}
test('idle preview submits a single visible representative per layout, then reuses the compiled variants',async()=>{
 const {scene,camera,root,m,renderer,calls}=fixture();
 const run=()=>primeEraPreview(T,renderer,scene,camera,true,[root],()=>false,()=>false,async()=>{});
 const version=eraFeatureVersion(m);
 await run();await run();
 assert.deepEqual(calls,[[true],[false]]);
 assert.equal(renderer.getRenderTarget(),null);
 assert.equal(root.visible,false);assert.equal(m.transparent,true);
 assert.equal(eraFeatureVersion(m),version);
 clearStartupWarmup(renderer);await run();
 assert.equal(calls.length,4);
});
test('inactive preview leaves the renderer alone while navigating or without parallel compilation',async()=>{
 const {scene,camera,root,renderer,calls}=fixture();
 const run=busy=>{
  let waits=0;
  return primeEraPreview(T,renderer,scene,camera,true,[root],()=>waits>1,()=>busy,async()=>{waits++;});
 };
 await run(true);renderer.extensions.has=()=>false;await run(false);
 assert.equal(calls.length,0);
});
test('a failed preview compile restores the exact live material and render target',()=>{
 const {scene,camera,root,m,renderer}=fixture(),target={};
 renderer.setRenderTarget(target);
 const variants=previewLayouts(T,scene,camera,[root]);
 renderer.compile=()=>{throw Error('test compile');};
 assert.throws(()=>compilePreview(T,renderer,camera,scene,null,[variants.at(-1)]),/test compile/);
 assert.equal(m.transparent,true);assert.equal(renderer.getRenderTarget(),target);
});
