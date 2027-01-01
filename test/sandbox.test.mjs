import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {AnimationController,motions} from '../src/sandbox/animationController.mjs';
import {CharacterAdapter} from '../src/sandbox/characterAdapter.mjs';
import {pickTarget,targetBox} from '../src/sandbox/interaction.mjs';
import {createSandbox} from '../src/sandbox/state.mjs';

test('focus events fire once per change and clear on exit',()=>{
 const bus=createSandbox(),seen=[],off=bus.on('focus',value=>seen.push(value));
 bus.focus('guard');bus.focus('guard');
 bus.update({x:2,y:1,z:3},0,false,13,2026);
 assert.deepEqual(seen,['guard',null]);assert.equal(bus.scene.hour,13);
 off();bus.focus('intercom');assert.equal(seen.length,2);
});

test('reticle requires aim and proximity, prioritizes nearest object',()=>{
 const ray=new T.Ray(new T.Vector3(0,1,0),new T.Vector3(0,0,-1));
 const guard=targetBox('guard','Talk',new T.Vector3(0,0,-3),.65,1.8,.6);
 const box=targetBox('box','Call',new T.Vector3(0,0,-2),.5,1.4,.4);
 assert.equal(pickTarget(ray,[guard,box]),box);
 assert.equal(pickTarget(ray,[guard,box],1.5),null);
 ray.origin.x=1;
 assert.equal(pickTarget(ray,[guard,box]),null);
});

test('stop mid-stride blends over 180 ms to neutral legs',()=>{
 const actor=new CharacterAdapter(),a=actor.animation;
 const leg=a.bones.get('leftupleg');
 for(const speed of [1.6,3.5,5.5]){
  for(let n=0;n<20;n++)actor.update(.01,speed);
  assert.ok(Math.abs(leg.rotation.x)>.2);
  actor.update(.09,0);
  assert.equal(a.name,'Idle');
  assert.ok(Math.abs(a.current.getEffectiveWeight()-.5)<.001);
  actor.update(.1,0);
  assert.ok(Math.abs(leg.rotation.x)<.0001);
 }
 actor.dispose();
});

test('very short taps never jump to a full stride on release',()=>{
 const actor=new CharacterAdapter(),leg=actor.animation.bones.get('leftupleg');
 actor.update(.04,2);actor.update(.01,0);
 assert.ok(Math.abs(leg.rotation.x)<.05);
 actor.update(.2,0);assert.ok(Math.abs(leg.rotation.x)<.0001);
 actor.dispose();
});

test('missing assets keep working fallback and all one-shots settle',async()=>{
 const actor=new CharacterAdapter(),a=actor.animation;
 assert.equal(await actor.load('absent.glb',{loader:{loadAsync:async()=>{throw Error('missing');}}}),false);
 assert.equal(actor.animation,a);
 for(const name of motions){
  assert.ok(a.actions.get(name).getClip().tracks.length>0);
  a.play(name);
  for(let i=0;i<150;i++)actor.update(.02,0);
  assert.equal(a.name,'Idle');assert.equal(a.current.getEffectiveWeight(),1);
 }
 actor.dispose();
});

test('Mixamo namespace variants and aliases map by joint, preserving world motion',()=>{
 const rig=new T.Group(),head=new T.Bone();head.name='mixamorig1Head';rig.add(head);
 const clip=new T.AnimationClip('Salute',1,[
  new T.QuaternionKeyframeTrack('Armature|mixamorig:Head.quaternion',[0,1],[0,0,0,1,1,0,0,0]),
  new T.VectorKeyframeTrack('mixamorig:Hips.position',[0,1],[0,0,0,12,0,6])
 ]);
 const a=new AnimationController(rig,[clip],{Whistle:'Salute'});
 a.play('Whistle');a.update(.5);
 assert.ok(Math.abs(head.rotation.x)>1);
 assert.equal(rig.position.length(),0);assert.match(clip.tracks[0].name,/mixamorig:/);
 a.dispose();
});

test('GLB parse, optional missing motion, same world anchor on swap',async()=>{
 // Minimal local binary glTF with two bone nodes, one triangle and a skin.
 const json={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0,2]}],
  nodes:[{name:'mixamorigHips',children:[1]},{name:'mixamorigHead'},{mesh:0}],
  skins:[{joints:[0,1]}],meshes:[{primitives:[{attributes:{POSITION:0}}]}],
  accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[0,0,0],max:[1,2,0]}],
  bufferViews:[{buffer:0,byteLength:36}],buffers:[{byteLength:36}]};
 const data=JSON.stringify(json),size=Math.ceil(data.length/4)*4;
 const buffer=new ArrayBuffer(28+size+36);
 new Uint32Array(buffer,0,5).set([0x46546c67,2,buffer.byteLength,size,0x4e4f534a]);
 new Uint8Array(buffer,20,size).set(new TextEncoder().encode(data.padEnd(size)));
 new Uint32Array(buffer,20+size,2).set([36,0x004e4942]);
 new Float32Array(buffer,28+size).set([0,0,0,1,0,0,0,2,0]);
 const actor=new CharacterAdapter();actor.root.position.set(1,2,3);
 const loader={loadAsync:async path=>{
  if(path==='missing')throw Error('No clip');
  return new GLTFLoader().parseAsync(buffer,'');
 }};
 assert.equal(await actor.load('fixture.glb',{loader,animations:{Walk:'missing'}}),true);
 assert.deepEqual(actor.root.position.toArray(),[1,2,3]);
 assert.ok(actor.animation.bones.has('head'));
 assert.ok(actor.animation.actions.get('Walk').getClip().tracks.length);
 actor.dispose();
});
