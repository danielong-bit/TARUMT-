import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {viewCells} from '../src/visibility.mjs';
import {warmState,clearStartupWarmup} from '../src/startup-resources.mjs';
import {prepareWalkStream,streamWalkFrame} from '../src/walk-stream.mjs';

function setup(student){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(),other=new T.PerspectiveCamera();
 const calls=[],gpu={isWebGLRenderer:true,getContext:()=>({isContextLost:()=>false}),
  compile(view,eye,lights){
   assert.equal(eye,camera);assert.equal(lights,lighting.scene);
   calls.push(view.children.map(o=>o.material.name));
  }};
 const state=warmState(gpu),lighting={key:'day',scene:new T.Scene()};
 state.compiled.set('day|linear|false',new Set());
 if(student){
  const sun=new T.DirectionalLight();
  sun.castShadow=true;lighting.scene.add(sun);
  lighting.scene.fog=new T.FogExp2();
  gpu.shadowMap={enabled:true,type:T.PCFShadowMap};
  state.compiled.set('day|linear|true',new Set());
 }
 const tower=new T.LOD(),detail=new T.Group(),hidden=new T.Group();
 tower.addLevel(detail,0);tower.addLevel(new T.Group(),50);
 tower.position.x=115;detail.visible=hidden.visible=false;
 scene.add(hidden,tower);
 const mesh=(p,name,x)=>{
  const m=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial({name}));
  m.material.customProgramCacheKey=()=>name;
  m.position.x=x;p.add(m);return m;
 };
 const unseen=mesh(hidden,'hidden era',115),glass=mesh(detail,'glass',0);
 mesh(detail,'glass',2);mesh(scene,'distant',290);
 const update=viewCells(T,[scene],false);
 update(0,0);
 const ahead=update.ahead(0,0,0,50);
 prepareWalkStream(T,gpu,scene,camera,true,lighting,ahead,state,student);
 return {scene,camera,other,gpu,calls,update,glass,unseen,detail,lighting};
}
test('a sideways exit prepares LOD detail before its draw range without changing masks or entering another era',()=>{
 const {scene,camera,other,gpu,calls,update,glass,unseen,detail}=setup();
 const frame=(eye=camera,target={})=>streamWalkFrame(gpu,scene,eye,target);
 frame();assert.equal(calls.length,0);
 update(20,0);
 frame(other);frame(camera,null);
 assert.equal(calls.length,0);
 frame();assert.deepEqual(calls,[['glass']]);
 assert.equal(detail.visible,false);assert.equal(glass.parent,detail);
 assert.equal(glass.layers.mask,0);assert.equal(unseen.layers.mask,0);
});
test('context restoration cannot submit old cell work to the new GPU cache',()=>{
 const {scene,camera,gpu,calls,update}=setup();
 update(20,0);
 clearStartupWarmup(gpu);warmState(gpu);
 streamWalkFrame(gpu,scene,camera,{});
 assert.deepEqual(calls,[]);
});

test('passenger shadows compile once moving, without modifying the template or the live fog',()=>{
 const student=new T.Group();
 const mesh=new T.SkinnedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({side:T.DoubleSide,map:new T.Texture()}));
 student.add(mesh);
 const {scene,camera,gpu,update,lighting}=setup(student);
 const fog=lighting.scene.fog;
 let compiled=0;
 gpu.compile=(view,eye,lights)=>{
  const [caster]=view.children;
  assert.ok(caster.isSkinnedMesh&&caster.material.isMeshDepthMaterial);
  assert.equal(caster.material.map,mesh.material.map);
  assert.equal(caster.material.side,T.DoubleSide);
  assert.equal(lights.fog,null);
  compiled++;
 };
 streamWalkFrame(gpu,scene,camera,{});
 assert.equal(compiled,0);
 update(20,0);streamWalkFrame(gpu,scene,camera,{});
 assert.equal(compiled,1);
 assert.equal(lighting.scene.fog,fog);
 assert.equal(mesh.parent,student);assert.equal(mesh.castShadow,false);
 assert.ok(mesh.material.isMeshStandardMaterial);
});
