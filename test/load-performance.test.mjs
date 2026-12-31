import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {prepareStartupView} from '../src/startup-view.mjs';

function fixture(t){
 const saved={};
 let now=0,paints=0,paintsBeforeCompile;
 const globals={
  performance:{now:()=>now},
  document:Object.assign(new EventTarget(),{hidden:false}),
  requestAnimationFrame:cb=>setImmediate(()=>{now+=16;paints++;cb(now);}),
  cancelAnimationFrame:clearImmediate
 };
 for(const key in globals){saved[key]=Object.getOwnPropertyDescriptor(globalThis,key);globalThis[key]=globals[key];}
 t.after(()=>{for(const key in globals){
  if(saved[key])Object.defineProperty(globalThis,key,saved[key]);else delete globalThis[key];
 }});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,100);
 const compiled=[],uploads=[];
 const gl={isContextLost:()=>false,ALREADY_SIGNALED:1,TIMEOUT_EXPIRED:2,CONDITION_SATISFIED:3,
  fenceSync:()=>({}),clientWaitSync:()=>1,deleteSync(){},flush(){}};
 const renderer={getContext:()=>gl,getRenderTarget:()=>null,setRenderTarget(){},
  compileAsync(){assert.fail('must use sliced compilation');},info:{programs:[]},shadowMap:{enabled:false},
  compile(view){
   if(view.children.length)paintsBeforeCompile??=paints;
   compiled.push(...view.children);
  },initTexture(map){uploads.push(map);}};
 const prepare=(options={})=>prepareStartupView(T,renderer,scene,camera,false,options);
 return {scene,gl,compiled,uploads,prepare,paints:()=>paints,paintsBeforeCompile:()=>paintsBeforeCompile,spend:ms=>now+=ms};
}

test('shared props reuse signature work but distinct layout and changed materials compile separately',async t=>{
 const f=fixture(t),geometry=new T.BoxGeometry(),material=new T.MeshStandardMaterial();
 let reads=0;
 material.customProgramCacheKey=()=>{reads++;return 'campus';};
 for(let i=0;i<1024;i++){
  const object=new T.Mesh(geometry,material);
  object.position.z=-5;f.scene.add(object);
 }
 const instance=new T.InstancedMesh(geometry,material,1);
 instance.position.z=-5;f.scene.add(instance);
 const tinted=new T.InstancedMesh(geometry,material,1);
 tinted.setColorAt(0,new T.Color('blue'));
 tinted.position.z=-5;f.scene.add(tinted);
 assert.equal((await f.prepare({walking:true})).ready,true);
 assert.deepEqual(f.compiled.map(o=>[!!o.isInstancedMesh,!!o.instanceColor]),[[false,false],[true,false],[true,true]]);
 assert.ok(reads<32,'repeated boxes should not recompute their shared material signature');
 material.transparent=true;material.needsUpdate=true;
 assert.equal((await f.prepare({walking:true})).ready,true);
 assert.equal(f.compiled.length,6);
});

test('a pending texture fence yields exactly one frame per timeout and still confirms every upload',async t=>{
 const f=fixture(t);
 let submitted=0,completed=0,deleted=0;
 f.gl.fenceSync=()=>{submitted++;return {polls:0};};
 f.gl.clientWaitSync=fence=>{
  if(fence.polls++===0)return f.gl.TIMEOUT_EXPIRED;
  completed++;return f.gl.CONDITION_SATISFIED;
 };
 f.gl.deleteSync=()=>{deleted++;};
 const maps=Array.from({length:4},()=>new T.Texture({width:1024,height:1024}));
 assert.equal((await f.prepare({textures:maps})).ready,true);
 assert.deepEqual(f.uploads,maps);
 assert.deepEqual([submitted,completed,deleted,f.paints()],[4,4,4,4]);
});

test('a costly layout scan allows paints before compilation and retains every shader variant',async t=>{
 const f=fixture(t),geometry=new T.BoxGeometry();
 const materials=[];
 for(let i=0;i<195;i++){
  const m=new T.MeshStandardMaterial();
  m.customProgramCacheKey=()=>{f.spend(.14);return 'campus'+i;};
  materials.push(m);
  const mesh=new T.Mesh(geometry,m);mesh.position.z=-5;f.scene.add(mesh);
 }
 assert.equal((await f.prepare()).ready,true);
 assert.ok(f.paintsBeforeCompile()>=2);
 assert.deepEqual(f.compiled.map(o=>o.material),materials);
});

test('first map turn prepares the real skinned layout without mounting a student',async t=>{
 const f=fixture(t),rig=new T.Group(),map=new T.Texture({width:4,height:4});
 const body=new T.SkinnedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({map}));
 const unused=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());
 unused.visible=false;
 rig.add(body,unused);
 assert.equal((await f.prepare({student:rig})).ready,true);
 assert.equal(f.compiled.length,1);
 assert.equal(f.compiled[0].isSkinnedMesh,true);
 assert.equal(f.compiled[0].material,body.material);
 assert.deepEqual(f.uploads,[map]);
 assert.equal(body.parent,rig);
 assert.equal(rig.parent,null);
 assert.equal(f.scene.children.length,0);
 await f.prepare({student:rig});
 assert.equal(f.compiled.length,1);
 assert.equal(f.uploads.length,1);
});

test('walking prepares behind-camera surfaces while hidden eras and distant textures stay deferred',async t=>{
 const f=fixture(t),g=new T.BoxGeometry();
 const add=(Material,z,visible=true)=>{
  const map=new T.Texture({width:4,height:4});
  const mesh=new T.Mesh(g,new Material({map}));mesh.position.z=z;mesh.visible=visible;
  f.scene.add(mesh);return mesh;
 };
 const front=add(T.MeshBasicMaterial,-5),coach=add(T.MeshPhysicalMaterial,21);
 const sign=add(T.MeshStandardMaterial,33),far=add(T.MeshLambertMaterial,98),otherEra=add(T.MeshPhongMaterial,6,false);
 assert.equal((await f.prepare({walking:true})).ready,true);
 assert.deepEqual(f.compiled.map(o=>o.material),[front,coach,sign,far].map(o=>o.material));
 assert.deepEqual(f.uploads,[front,coach,sign].map(o=>o.material.map));
 assert.equal(otherEra.visible,false);
});
