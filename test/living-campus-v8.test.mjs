import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {studentIndices} from '../scripts/student-lod.mjs';
import {cloneStudentRig,studentLOD} from '../src/life-student-model.mjs';
import {loadVariants,passStudents,sampleInterval} from '../src/campus-life.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {activityBeat,makeActivityProps} from '../src/life-student-activities.mjs';
import {makeStandRig} from '../src/life-student-social.mjs';

test('all three real models share skin per instance and distant index buffers reference original vertices',async()=>{
 const indices=await studentIndices();
 for(const path of ['src/assets/student-yuri.glb','public/characters/mayu.glb','public/characters/mio.glb']){
  // Keep geometry, animations and bindings intact without browser image decoding.
  const bytes=readFileSync(new URL('../'+path,import.meta.url)),length=bytes.readUInt32LE(12);
  const json=JSON.parse(bytes.subarray(20,20+length));
  delete json.images;delete json.textures;json.materials=json.materials.map(()=>({}));
  bytes.fill(32,20,20+length);Buffer.from(JSON.stringify(json)).copy(bytes,20);
  const gltf=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
  const low=studentLOD(T,gltf,indices);
  assert.ok(low.size>0,path);
  for(const [full,coarse] of low){
   assert.equal(full.attributes.position,coarse.attributes.position);
   assert.equal(full.attributes.skinWeight,coarse.attributes.skinWeight);
   assert.ok(coarse.index.count<full.index.count);
   assert.ok(coarse.index.array.every(i=>i<full.attributes.position.count));
  }
  const avatar=cloneStudentRig(gltf.scene),skins=new Set();
  avatar.traverse(o=>{if(o.isSkinnedMesh)skins.add(o.skeleton);});
  assert.equal(skins.size,1);
  for(const skin of skins)assert.ok(skin.bones.every(b=>b?.isBone));
 }
});

test('additional GLBs load serially, failed assets leave Yuri usable, late completions are disposed',async()=>{
 const variants=[{label:'Yuri'},{label:'Mayu',url:'a'},{label:'Mio',url:'b'}];
 let dead=false,disposed=false;
 const yuri={},templates=new Map([[0,yuri]]),errors=[],calls=[];
 await loadVariants(variants,yuri,templates,errors,()=>dead,async(url,reference)=>{
  assert.equal(reference,yuri);calls.push(url);
  if(url==='a')throw Error('missing');
  dead=true;return {dispose(){disposed=true;}};
 });
 assert.deepEqual(calls,['a','b']);assert.equal(errors[0].label,'Mayu');
 assert.equal(templates.size,1);assert.ok(disposed);
 assert.equal(sampleInterval(2,true),0);assert.ok(sampleInterval(25,true)>sampleInterval(15,true));
});

test('oncoming students use opposite clear sides and cannot sidestep through a wall',()=>{
 function encounter(colliders){
  const mover=createVerticalMover({field:createSupportField(),colliders}),a={idx:1},b={idx:2};
  let list;
  for(let i=0;i<20;i++){
   list=[{a,pos:{x:0,y:0,z:-.8+.04*i},heading:0,moving:true},
    {a:b,pos:{x:0,y:0,z:.8-.04*i},heading:Math.PI,moving:true}];
   passStudents(list,2,mover,{x:5,z:5},.04);
  }
  return list.map(c=>c.pos.x);
 }
 const [a,b]=encounter([]);
 assert.ok(a-b>.6);
 assert.ok(encounter([{x:.4,z:0,w:.1,d:6}])[0]<.1);
});

test('idle breathing restores the authored spine, bus wait includes phone checks',()=>{
 const spine=new T.Bone();spine.name='spine_lower';
 const track=new T.QuaternionKeyframeTrack('spine_lower.quaternion',[0,1],[0,0,0,1,0,0,0,1]);
 const stand=makeStandRig(T,{pivot:spine},new T.AnimationClip('Walk',1,[track]));
 for(let i=0;i<40;i++){
  stand.apply(1,.012);assert.ok(Math.abs(spine.rotation.x-.012)<1e-5);stand.restore();
 }
 assert.equal(Math.abs(spine.rotation.x),0);
 const props=makeActivityProps(T);
 assert.equal(props.instantiate().wait.name,'Student phone');
 assert.equal(activityBeat('wait',8,0).action,'checking phone');
 props.dispose();
});
