import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {boomLimit} from '../src/follow-view.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {betweenPlayerAndEye,studentFade,installCutaway,playerOutline} from '../src/sightline.mjs';

const p={x:0,y:0,z:0},pivot=new T.Vector3(0,1.6,0),free={walkOpen:()=>true};
const mover=(colliders=[],surfaces=[])=>createVerticalMover({field:createSupportField({surfaces}),colliders});
const wall={x:0,z:1.45,w:7,d:.13};
const camera=()=>{const eye=new T.PerspectiveCamera(67,844/390,.065,1250);eye.position.set(0,2,3);eye.lookAt(0,1.6,0);eye.updateMatrixWorld();return eye;};
test('a thin wall can be cut only for a safe camera landing, never for the walker',()=>{
 const mv=mover([wall]),cache={cut:true};
 assert.equal(boomLimit(mv,free,pivot,0,0,1,3,cache),3);
 assert(cache.through&&!cache.coach);
 const player={...p,supportId:'ground'};mv.move(player,0,3,.1);
 assert(player.z<1.15);assert(!mv.open(0,0,1.45));
 for(const obstacle of [{...wall,d:1.75},{...wall,z:2.94}]){
  const state={cut:true};assert(boomLimit(mover([obstacle]),free,pivot,0,0,1,3,state)<2.65);assert(!state.through);
 }
});
test('an upper storey blocks the boom, a moving coach is evaluated on every tick',()=>{
 const deck=mover([],[{...wall,y:1.55,d:.72,id:'level2'}]),state={cut:true};
 assert(boomLimit(deck,free,pivot,0,0,1,3,state)<1.45);assert(!state.through);
 const mv=mover(),cache={cut:true};let z=1.46;
 const bus={walkOpen:(x,y,d)=>Math.abs(d-z)>.75};
 const sample=()=>boomLimit(mv,bus,pivot,0,0,1,3,cache);
 assert.equal(sample(),3);assert(cache.coach);
 z=2.7;assert(sample()<2);assert(!cache.through);
 z=9;assert.equal(sample(),3);assert(!cache.coach);
});
test('only students between the camera and walker on the same level fade',()=>{
 const eye=camera();
 assert(betweenPlayerAndEye({...p,z:1.6},p,eye));
 for(const a of [{z:-1},{z:4.5},{z:1.6,x:.75},{z:1.6,y:3}])assert(!betweenPlayerAndEye({...p,...a},p,eye));
 const shared=new T.MeshStandardMaterial(),mesh=new T.Mesh(new T.BoxGeometry(),shared);
 const fade=studentFade();fade.update(mesh,true,.04,false);
 assert.notEqual(mesh.material,shared);assert(mesh.material.opacity<.2);assert.equal(shared.opacity,1);
 fade.update(mesh,false,.15,false);assert(mesh.material.opacity>.5&&mesh.material.opacity<.6);
 fade.update(mesh,false,.15,false);assert.equal(mesh.material,shared);
 fade.update(mesh,true,.03,false);fade.reset();assert.equal(mesh.material,shared);
 fade.dispose();shared.dispose();mesh.geometry.dispose();
});
test('cutaway respects pre-existing shader hooks, camera switches and shared instanced materials',()=>{
 const m=new T.MeshStandardMaterial(),geo=new T.BoxGeometry(),root=new T.Group();
 const old=m.onBeforeCompile=shader=>{shader.uniforms.old={value:1};};
 root.add(new T.Mesh(geo,m),new T.InstancedMesh(geo,m,2));
 const mask=installCutaway(T,[root]),shader={uniforms:{},fragmentShader:T.ShaderLib.standard.fragmentShader};
 m.onBeforeCompile(shader);
 assert.equal(shader.uniforms.old.value,1);
 assert.equal(shader.fragmentShader.match(/uniform vec4 uSightBody/g).length,1);
 const renderer={getDrawingBufferSize:v=>v.set(844,390)};
 mask.update(renderer,camera(),p,true);
 assert(shader.uniforms.uSightEye.value.w>0);
 assert(shader.uniforms.uSightFloor.value>0);
 mask.update(renderer,camera(),p,false);assert.equal(shader.uniforms.uSightEye.value.w,0);
 mask.dispose();assert.equal(m.onBeforeCompile,old);geo.dispose();m.dispose();
});
test('outline renders only the player, restores the target and clears immediately in first person',()=>{
 const scene=new T.Scene(),eye=camera(),body=new T.Group(),view={body,active:true,occluder:null};
 scene.add(body);
 const overlay=playerOutline(T,scene,false);
 let calls=0,target='main';
 const renderer={getRenderTarget:()=>target,setRenderTarget:t=>target=t,render:root=>{
  calls++;assert.equal(root.children.length,1);assert.equal(root.children[0],body);assert.notEqual(target,'main');
 }};
 const tick=()=>overlay.update(renderer,eye,view,.05);
 tick();assert.equal(calls,0);
 view.occluder='coach';tick();assert.equal(calls,1);assert.equal(target,'main');assert.equal(body.parent,scene);
 const quad=scene.children[1];assert.equal(quad.material.depthFunc,T.GreaterDepth);
 view.occluder='wall';tick();assert.equal(quad.material.depthFunc,T.AlwaysDepth);
 view.occluder=null;view.active=false;tick();assert.equal(calls,2);assert(!quad.visible);
 overlay.dispose();assert.equal(scene.children.length,1);
});

test('Quality mode retains the Gate 1 road lightmap alongside the cutaway uniforms',async()=>{
 const {createSpatialFill}=await import('../src/lighting-v5.mjs');
 const {readFileSync}=await import('node:fs');
 const grid=JSON.parse(readFileSync(new URL('../src/irradiance.json',import.meta.url)));
 const group=new T.Group(),m=new T.MeshStandardMaterial({name:'gate asphalt'}),geo=new T.BoxGeometry();
 group.add(new T.Mesh(geo,m));
 const lighting=createSpatialFill(T,group,grid,.41),cut=installCutaway(T,[group]);
 const shader={fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};
 m.onBeforeCompile(shader);
 for(const name of ['uWalkFloor','uWalkPixels','uSightFloor','uSightPixels']){
  const declarations=shader.fragmentShader.match(new RegExp('uniform \\w+ '+name+';','g'));
  assert.equal(declarations?.length,1,name);
 }
 assert(shader.uniforms.uWalkFloor.value.isVector2);
 assert.equal(typeof shader.uniforms.uSightFloor.value,'number');
 cut.dispose();lighting.dispose();m.dispose();geo.dispose();
});

test('V8 masks keep named road, bus and stair materials solid and protect shared upward faces',()=>{
 const root=new T.Group(),geo=new T.BoxGeometry();
 const materials=['gate asphalt','shuttle bus','Library stair treads','shared cement','Monsoon / 1'].map(name=>new T.MeshStandardMaterial({name}));
 for(const m of materials)root.add(new T.Mesh(geo,m));
 const cut=installCutaway(T,[root]);
 const sources=materials.map(m=>{
  const shader={uniforms:{},fragmentShader:T.ShaderLib.standard.fragmentShader};
  m.onBeforeCompile(shader);return shader.fragmentShader;
 });
 for(const source of sources.slice(0,3))assert(!source.includes('uSightEye.w'));
 assert(sources[3].includes('dot(normal,viewMatrix'));
 assert(sources[4].includes('uSightEye.w')&&!sources[4].includes('dot(normal,viewMatrix'));
 cut.dispose();geo.dispose();materials.forEach(m=>m.dispose());
});

test('V8 pooled multi-material NPCs recover their exact array when reassigned',()=>{
 const materials=[new T.MeshStandardMaterial(),new T.MeshBasicMaterial({opacity:.65})];
 const a=new T.Mesh(new T.BoxGeometry(),materials),b=new T.Group(),fade=studentFade();
 fade.update(a,true,.04,false);assert(a.material[1].opacity<.1);assert.equal(materials[1].opacity,.65);
 fade.update(b,false,.04,false);assert.equal(a.material,materials);
 fade.update(a,true,.04,false);fade.update(a,false,.3,false);assert.equal(a.material,materials);
 fade.dispose();a.geometry.dispose();materials.forEach(m=>m.dispose());
});
