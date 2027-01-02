import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {withRelaxedWalkFingers} from '../src/life-student-fingers.mjs';
import {inPlaceWalk} from '../src/life-student-model.mjs';
import {walkPose} from '../src/life-pose.mjs';
import {makeStandRig} from '../src/life-student-social.mjs';
const key=n=>n.toLowerCase().replace(/[^a-z0-9]/g,'');
const files=['../src/assets/student-yuri.glb','../public/characters/mio.glb','../public/characters/mayu.glb'];
// Use the shipped asset's actual joint hierarchy, authored rotation channels
// and skin weights. No screenshot or fabricated generic hand fixture stands in
// for the three different rigs; no graphics/image decoder required in Node.
function loadRig(file){
 const glb=fs.readFileSync(new URL(file,import.meta.url)),size=glb.readUInt32LE(12);
 const json=JSON.parse(glb.subarray(20,20+size)),start=28+size;
 const arrays={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
 const count={SCALAR:1,VEC3:3,VEC4:4};
 function read(i){
  const a=json.accessors[i],v=json.bufferViews[a.bufferView],C=arrays[a.componentType],n=count[a.type],out=new C(a.count*n),width=C.BYTES_PER_ELEMENT;
  const offset=start+(v.byteOffset||0)+(a.byteOffset||0),stride=v.byteStride||n*width;
  for(let k=0;k<a.count;k++){
   const p=offset+k*stride;
   for(let j=0;j<n;j++){
    const x=p+j*width;
    out[k*n+j]=a.componentType===5126?glb.readFloatLE(x):width===1?glb.readUInt8(x):width===2?glb.readUInt16LE(x):glb.readUInt32LE(x);
   }
  }
  return out;
 }
 const joints=new Set(json.skins.flatMap(s=>s.joints)),nodes=json.nodes.map((n,i)=>{
  const o=joints.has(i)?new T.Bone():new T.Group();
  o.name=T.PropertyBinding.sanitizeNodeName(n.name??'');
  o.position.fromArray(n.translation??[0,0,0]);o.quaternion.fromArray(n.rotation??[0,0,0,1]);o.scale.fromArray(n.scale??[1,1,1]);
  if(n.matrix)new T.Matrix4().fromArray(n.matrix).decompose(o.position,o.quaternion,o.scale);
  return o;
 });
 for(const [i,n] of json.nodes.entries())for(const child of n.children??[])nodes[i].add(nodes[child]);
 const model=new T.Group();json.scenes[0].nodes.forEach(i=>model.add(nodes[i]));
 // Verify all the intended phalanges affect actual weighted model vertices.
 const weighted=new Set();
 for(const n of json.nodes){
  if(n.mesh==null||n.skin==null)continue;
  for(const {attributes:a} of json.meshes[n.mesh].primitives){
   if(a.JOINTS_0==null||a.WEIGHTS_0==null)continue;
   const js=read(a.JOINTS_0),ws=read(a.WEIGHTS_0),skin=json.skins[n.skin];
   for(let i=0;i<js.length;i++)if(ws[i]>0)weighted.add(skin.joints[js[i]]);
  }
 }
 const fingers=nodes.filter((n,i)=>n.isBone&&/arm(left|right)finger[1-5][abc]/.test(key(n.name))&&weighted.has(i));
 assert.equal(fingers.length,30);
 const a=json.animations.find(a=>/^walk$/i.test(a.name));
 const props={rotation:'quaternion',translation:'position',scale:'scale'};
 const tracks=a.channels.filter(c=>props[c.target.path]).map(c=>{
  const sampler=a.samplers[c.sampler],prop=props[c.target.path],C=prop==='quaternion'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
  return new C(nodes[c.target.node].name+'.'+prop,read(sampler.input),read(sampler.output));
 });
 const {walk}=inPlaceWalk(new T.AnimationClip(a.name,-1,tracks));
 return {model,fingers,walk};
}
function pose(mixer,clip,t){
 mixer.clipAction(clip).play();
 mixer.setTime(t);
}
function isFingerRotation(tr){return /arm(left|right)finger[1-5][abc]quaternion/.test(key(tr.name));}
function qAt(track,t){return new T.Quaternion().fromArray(track.createInterpolant().evaluate(t)).normalize();}
for(const file of files)test('actual weighted '+file.split('/').at(-1)+' fingers curl smoothly with unchanged body gait',()=>{
 const {model,fingers,walk}=loadRig(file);
 const before=fingers.map(f=>[f.position.clone(),f.quaternion.clone()]);
 const augmented=withRelaxedWalkFingers(T,model,walk);
 const rotation=augmented.tracks.filter(isFingerRotation),old=new Map(walk.tracks.map(t=>[t.name,t]));
 assert.notEqual(augmented,walk);
 assert.equal(rotation.length,30);
 assert.equal(new Set(augmented.tracks.map(t=>t.name)).size,augmented.tracks.length);
 assert.equal(augmented.duration,walk.duration);
 // No synthetic tracks in the body, and no mutation to bind transforms.
 for(const [i,f] of fingers.entries()){assert(f.position.equals(before[i][0]));assert(f.quaternion.equals(before[i][1]));}
 for(const tr of augmented.tracks)if(!isFingerRotation(tr))assert.equal(tr,old.get(tr.name));
 for(const tr of rotation){
  const rest=old.get(tr.name),bone=fingers.find(b=>tr.name===b.name+'.quaternion');
  assert(bone);
  const first=qAt(tr,0),last=qAt(tr,walk.duration);
  assert(first.angleTo(last)<.001,'loop seam '+tr.name);
  let motion=0,prev=first;
  for(let i=0;i<=64;i++){
   const t=walk.duration*i/64,q=qAt(tr,t),baseline=rest?qAt(rest,t):bone.quaternion.clone().normalize();
   assert(q.angleTo(baseline)<.32,'limited curl '+tr.name);
   assert(q.angleTo(prev)<.045,'no abrupt keyframe '+tr.name);
   motion=Math.max(motion,q.angleTo(first));prev=q;
  }
  assert(motion>.035,'real individual joint motion '+tr.name);
 }
 // Real mixer applies the hand changes to the skeleton while preserving all
 // body transforms, and standing blends without accumulation on pool reuse.
 const mixer=new T.AnimationMixer(model);
 pose(mixer,augmented,walk.duration*.19);
 const driven=fingers[3],a=driven.quaternion.clone();
 pose(mixer,augmented,walk.duration*.69);
 assert(a.angleTo(driven.quaternion)>.02);
 const stand=makeStandRig(T,{pivot:model},augmented),b=driven.quaternion.clone();
 for(let i=0;i<30;i++){
  stand.apply(1);stand.restore();
  assert(b.angleTo(driven.quaternion)<1e-6);
 }
 mixer.stopAllAction();mixer.uncacheRoot(model);
});
test('already authored finger movement is preserved; missing or incompatible chains are ignored',()=>{
 const {model,walk}=loadRig(files[0]),finger=walk.tracks.find(isFingerRotation),q=qAt(finger,0);
 const moving=new T.QuaternionKeyframeTrack(finger.name,[0,walk.duration],[...q.toArray(),...q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.4)).toArray()]);
 const clip=new T.AnimationClip('Future authored grip',walk.duration,walk.tracks.map(t=>t===finger?moving:t));
 const result=withRelaxedWalkFingers(T,model,clip);
 assert.equal(result.tracks.find(t=>t.name===finger.name),moving);
 assert.equal(withRelaxedWalkFingers(T,new T.Group(),clip),clip);
});

test('walking rig samples every nearby frame and returns both feet to rest from different stride phases',()=>{
 const {model,walk}=loadRig(files[0]);
 const feet=['leg_left_ankle','leg_right_ankle','leg_left_toe','leg_right_toe'].map(n=>model.getObjectByName(n));
 const locate=()=>feet.map(o=>o.getWorldPosition(new T.Vector3()));
 const neutral=locate(),mixer=new T.AnimationMixer(model);
 const av={mixer,action:mixer.clipAction(walk),standRig:makeStandRig(T,{pivot:model},walk,true)};
 const slot={},params={a:{idx:2},moving:true,pace:1.33,d:6,s:1,elapsed:1/60,reduce:false,inView:true};
 const tick=()=>{
  av.standRig.restore();
  walkPose(av,slot,{walk,stride:1.6},params);
 };
 for(const frames of [7,19,33]){
  params.reduce=frames===19;
  params.moving=true;params.d=6;
  for(let j=0;j<frames;j++){
   params.fresh=j===0;
   const before=av.action.time;tick();
   assert.notEqual(av.action.time,before);
  }
  params.moving=false;params.d=26;
  for(let j=0;j<40;j++)tick();
  assert.equal(slot.standWeight,1);
  locate().forEach((v,i)=>assert.ok(v.distanceTo(neutral[i])<.001,'foot '+i+' misses rest by '+v.distanceTo(neutral[i])));
 }
});
