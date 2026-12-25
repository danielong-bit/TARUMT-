import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {prepareStudentSkinBounds,makeStudentSkinBoundsUpdater} from '../src/student-skin-bounds.mjs';

function rig(){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([-.3,0,0,.3,0,0,0,.9,.1,-.2,1.3,.2,.2,1.3,-.1,0,1.8,.1],3));
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute([0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0],4));
 g.setAttribute('skinWeight',new T.Float32BufferAttribute([1,0,0,0,1,0,0,0,.5,.5,0,0,.25,.75,0,0,0,1,0,0,0,1,0,0],4));
 const root=new T.Group(),mesh=new T.SkinnedMesh(g,new T.MeshBasicMaterial()),base=new T.Bone(),arm=new T.Bone();base.name='base';arm.name='arm';arm.position.y=1;base.add(arm);root.add(base,mesh);root.updateMatrixWorld(true);mesh.bind(new T.Skeleton([base,arm]));
 mesh.frustumCulled=false;return {root,mesh,base,arm};
}
function cloned(root){const wrapper=new T.Group(),pivot=new T.Group(),model=clone(root);wrapper.add(pivot);pivot.add(model);return {wrapper,pivot,mesh:model.children[1],base:model.children[0],arm:model.children[0].children[0]};}
function actualWorldContains(mesh){
 const sphere=mesh.boundingSphere.clone().applyMatrix4(mesh.matrixWorld),v=new T.Vector3();
 for(let i=0;i<mesh.geometry.attributes.position.count;i++){
  mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);assert(sphere.distanceToPoint(v)<=1e-6,'actual skinned vertex outside renderer bound');
 }
}

test('bone influence envelopes enclose every live skinned vertex under extreme poses and nonuniform parent frames',()=>{
 const {root,mesh}=rig(),prepared=prepareStudentSkinBounds(T,root);assert(prepared);assert.equal(prepared.vertexCount,6);
 const av=cloned(root),updater=makeStudentSkinBoundsUpdater(T,prepared,av.pivot);assert(updater);assert.equal(av.mesh.frustumCulled,false);
 for(let i=0;i<23;i++){
  av.wrapper.position.set(2*i-10,.15*i,5-i);
  av.wrapper.rotation.set(i*.08,i*.33,-.06*i);av.wrapper.scale.set(1.2,.7,1.4);
  av.base.rotation.set(.05*i,.17*i,-.31*i);av.arm.rotation.set(.31*i,-.2*i,.13*i);av.arm.position.set(.03*i,1+.05*i,-.02*i);av.arm.scale.set(1.0,.8+.03*i,1.4);
  av.wrapper.updateMatrixWorld(true);
  assert(updater.update());assert.equal(av.mesh.frustumCulled,true);actualWorldContains(av.mesh);
 }
 assert.equal(mesh.frustumCulled,false,'template and other clones remain unchanged');
 updater.disable();assert.equal(av.mesh.frustumCulled,false);
});
test('the same bound is culled by a camera facing away but included by a different render camera',()=>{
 const {root}=rig(),av=cloned(root),bounds=makeStudentSkinBoundsUpdater(T,prepareStudentSkinBounds(T,root),av.pivot);
 av.wrapper.position.set(0,0,12);av.wrapper.updateMatrixWorld(true);assert(bounds.update());
 const camera=new T.PerspectiveCamera(55,1,.1,100);camera.position.set(0,.8,0);const frustum=new T.Frustum(),pv=new T.Matrix4();
 const visible=target=>{camera.lookAt(...target);camera.updateMatrixWorld(true);frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));return frustum.intersectsObject(av.mesh);};
 assert.equal(visible([0,.8,-12]),false);assert.equal(visible([0,.8,12]),true);
});
test('unsupported/invalid custom skin data fail open, no partial culling on mismatch or invalid pose',()=>{
 const {root,mesh}=rig();mesh.geometry.attributes.skinWeight.setXYZW(0,.5,0,0,0);assert.equal(prepareStudentSkinBounds(T,root),null);
 mesh.geometry.attributes.skinWeight.setXYZW(0,1,0,0,0);
 mesh.geometry.morphAttributes.position=[new T.Float32BufferAttribute(new Float32Array(18),3)];assert.equal(prepareStudentSkinBounds(T,root),null);
 delete mesh.geometry.morphAttributes.position;const prepared=prepareStudentSkinBounds(T,root);const av=cloned(root);
 av.mesh.bindMode=T.DetachedBindMode;assert.equal(makeStudentSkinBoundsUpdater(T,prepared,av.pivot),null);
 av.mesh.bindMode=T.AttachedBindMode;const updater=makeStudentSkinBoundsUpdater(T,prepared,av.pivot);assert(updater);
 av.wrapper.updateMatrixWorld(true);assert(updater.update());av.arm.position.x=NaN;av.wrapper.updateMatrixWorld(true);assert.equal(updater.update(),false);assert.equal(av.mesh.frustumCulled,false);
});
