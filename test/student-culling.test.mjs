import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {makeActivityRig} from '../src/life-student-activities.mjs';
import {inPlaceWalk,setStudentBounds,StudentGroup} from '../src/life-student-model.mjs';
import {withRelaxedWalkFingers} from '../src/life-student-fingers.mjs';

// Keep the original skin, geometry, weights and tracks. Skip only the image
// decoders that aren't available in Node, without shifting any binary offsets.
async function studentRig(){
 const glb=readFileSync(new URL('../src/assets/student-yuri.glb',import.meta.url));
 const length=glb.readUInt32LE(12),header=JSON.parse(glb.subarray(20,20+length));
 delete header.images;delete header.textures;delete header.materials;
 for(const mesh of header.meshes)for(const part of mesh.primitives)delete part.material;
 const patched=Buffer.from(JSON.stringify(header));
 assert.ok(patched.length<=length);
 glb.fill(32,20,20+length);patched.copy(glb,20);
 const {scene:model,animations}=await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.length),'');
 const walk=withRelaxedWalkFingers(T,model,inPlaceWalk(animations[0]).walk);
 const initial=new T.AnimationMixer(model);
 initial.clipAction(walk).play();initial.setTime(0);model.updateMatrixWorld(true);
 const box=new T.Box3().setFromObject(model,true);
 initial.stopAllAction();initial.uncacheRoot(model);
 setStudentBounds(T,model,box);
 const wrapper=new StudentGroup(),pivot=new T.Group(),base=clone(model),center=box.getCenter(new T.Vector3());
 pivot.position.set(-center.x,-box.min.y,-center.z);
 wrapper.add(pivot);pivot.add(base);
 wrapper.scale.setScalar(1.68/(box.max.y-box.min.y));wrapper.rotation.y=.55;
 return {wrapper,pivot,base,walk};
}

test('each camera can skip a full student behind it while every posed vertex stays inside the envelope',async()=>{
 const av=await studentRig(),{wrapper,base,walk}=av,meshes=[];
 wrapper.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o);});
 assert.equal(meshes.length,10);
 const cam=new T.PerspectiveCamera(62,1.65,.065,1250),frustum=new T.Frustum();
 function face(z){
  cam.lookAt(0,0,z);cam.updateMatrixWorld();
  frustum.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 }
 wrapper.position.z=12;wrapper.updateMatrixWorld(true);face(-1);
 for(const o of meshes){
  assert.ok(o.frustumCulled&&o.boundingSphere);
  assert.equal(frustum.intersectsObject(o),false);
 }
 face(1);
 for(const o of meshes)assert.equal(frustum.intersectsObject(o),true);
 const v=new T.Vector3();
 function verify(){
  wrapper.updateMatrixWorld(true);
  for(const o of meshes)for(let i=0;i<o.geometry.attributes.position.count;i++){
   if(!o.boundingSphere.containsPoint(o.getVertexPosition(i,v)))assert.fail(o.name+' left its envelope');
  }
 }
 const mixer=new T.AnimationMixer(base);
 mixer.clipAction(walk).play();
 for(let i=0;i<12;i++){mixer.setTime(walk.duration*i/12);verify();}
 mixer.stopAllAction();
 const rig=makeActivityRig(T,av);assert.ok(rig.usable);
 for(const station of [
  {kind:'eat',seat:.4665,tray:{x:.18,y:.794,z:12.55}},
  {kind:'ride',seat:.42},{kind:'drive',seat:.46,wheel:{x:0,y:.75,z:.42},radius:.18},
  {kind:'queue',position:0},{kind:'read'},{kind:'wait'}
 ]){
  for(const lift of [0,.5,1]){
   rig.pose(station,{lift,steer:.45,look:.2,breath:.008});verify();
  }
  rig.reset();
 }
});
