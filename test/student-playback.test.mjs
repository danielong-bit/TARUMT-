import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {inPlaceWalk,studentPlayback,cloneStudentRig,disposeStudentSkeletons,StudentGroup} from '../src/life-student-model.mjs';
import {withRelaxedWalkFingers} from '../src/life-student-fingers.mjs';

// Keep the packaged vertex, skin and motion buffers. Only remove image
// references, which need browser decoders and do not affect posed vertices.
async function rig(){
 const data=readFileSync(new URL('../src/assets/student-yuri.glb',import.meta.url));
 const size=data.readUInt32LE(12),json=JSON.parse(data.subarray(20,20+size));
 delete json.images;delete json.textures;delete json.materials;
 for(const mesh of json.meshes)for(const part of mesh.primitives)delete part.material;
 const header=Buffer.from(JSON.stringify(json));
 assert.ok(header.length<=size);
 data.fill(32,20,20+size);header.copy(data,20);
 const {scene,animations}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'');
 return {scene,walk:withRelaxedWalkFingers(T,scene,inPlaceWalk(animations[0]).walk)};
}
function skins(root){
 const result=[];root.traverse(o=>{if(o.isSkinnedMesh)result.push(o);});return result;
}
test('student playback keeps all posed skin vertices within two micrometres on the packaged gait',async()=>{
 const {scene,walk}=await rig(),compact=studentPlayback(T,scene,walk);
 assert.equal(compact.duration,walk.duration);
 assert.ok(compact.tracks.length<walk.tracks.length/8);
 for(const track of walk.tracks)if(track.times.length>2)assert(compact.tracks.includes(track));
 const reference=clone(scene),current=cloneStudentRig(scene),peer=cloneStudentRig(scene);
 const before=skins(reference),after=skins(current);
 assert.equal(after.length,before.length);
 assert.equal(new Set(after.map(o=>o.skeleton)).size,1);
 const skeleton=after[0].skeleton,other=skins(peer)[0].skeleton;
 assert.notEqual(skeleton,other);assert.notEqual(skeleton,skins(scene)[0].skeleton);
 assert.ok(skeleton.bones.every((bone,i)=>bone&&bone!==other.bones[i]));
 skeleton.computeBoneTexture();other.computeBoneTexture();
 const a=new T.AnimationMixer(reference),b=new T.AnimationMixer(current);
 a.clipAction(walk).play();b.clipAction(compact).play();
 const v=new T.Vector3(),w=new T.Vector3();
 let max=0;
 for(let step=0;step<31;step++){
  const t=step*walk.duration/31;
  a.setTime(t);b.setTime(t);reference.updateMatrixWorld(true);current.updateMatrixWorld(true);
  for(let i=0;i<after.length;i++){
   for(let j=0;j<after[i].geometry.attributes.position.count;j++){
    max=Math.max(max,before[i].getVertexPosition(j,v).distanceTo(after[i].getVertexPosition(j,w)));
   }
  }
 }
 assert.ok(max<2e-6,'maximum local vertex displacement '+max);
 disposeStudentSkeletons(current);
 assert.equal(skeleton.boneTexture,null);
 assert.ok(other.boneTexture,'another player still owns an independent texture');
 disposeStudentSkeletons(peer);
});

test('two-key authored offsets, animated endpoints and non-linear tracks survive playback filtering',()=>{
 const bone=new T.Bone();bone.name='joint';
 const channel=(a,b,mode)=>new T.VectorKeyframeTrack('joint.position',[0,1],[0,a,0,0,b,0],mode);
 for(const track of [channel(0,.00001),channel(.01,.01,T.InterpolateDiscrete),channel(0,0,T.InterpolateSmooth)]){
  const clip=new T.AnimationClip('Walk',1,[track]);
  assert.equal(studentPlayback(T,bone,clip),clip);
 }
});

test('stationary activity poses reuse world transforms until a sample, parent move, wake or interaction',()=>{
 const scene=new T.Scene(),parent=new T.Group(),wrapper=new StudentGroup(),joint=new T.Bone();
 scene.add(parent);parent.add(wrapper);wrapper.add(joint);
 let updates=0;
 joint.updateMatrix=()=>{updates++;T.Bone.prototype.updateMatrix.call(joint);};
 function draw(){scene.updateMatrixWorld(true);return joint.matrixWorld.elements[12];}
 wrapper.cacheActivityPose(true,true);
 assert.equal(draw(),0);
 for(let i=0;i<4;i++){wrapper.cacheActivityPose(true,false);draw();}
 assert.equal(updates,1);
 joint.position.x=2;
 wrapper.cacheActivityPose(true,true);
 wrapper.cacheActivityPose(true,false); // a second tick before the frame
 assert.equal(draw(),2);assert.equal(updates,2);
 parent.position.x=5;
 assert.equal(draw(),7);assert.equal(updates,3);
 parent.visible=false;draw();parent.visible=true;draw();
 assert.equal(updates,4);
 wrapper.cacheActivityPose(false,false);
 joint.position.x=7;assert.equal(draw(),12);
 joint.position.x=9;assert.equal(draw(),14);
});
