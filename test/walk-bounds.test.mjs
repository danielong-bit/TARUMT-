import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildNow} from '../src/build-stages.mjs';
import {walkBoundStages} from '../src/walk-bounds.mjs';

function fixture(){
 const scene=new T.Scene(),root=new T.Group(),camera=new T.PerspectiveCamera(50,1,.1,200);
 scene.add(root);
 function add(x,y,z,w=1,h=1,d=1){
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial());
  o.position.set(x,y,z);o.updateMatrix();o.matrixAutoUpdate=false;root.add(o);
  return o;
 }
 function prepare(){
  scene.updateMatrixWorld(true);
  const render=buildNow(walkBoundStages(T,[root]));
  return (draw,mirror=null,sun=null)=>render(scene,camera,mirror,sun,()=>{
   scene.updateMatrixWorld();camera.updateMatrixWorld();
   scene.onBeforeRender({},scene,camera,null);
   draw();
  });
 }
 return {scene,root,add,prepare,camera};
}

test('Tight bounds reject a low screen-exterior slab, restore flags on errors, and follow a moving parent',()=>{
 const {add,prepare,scene,camera,root}=fixture();
 const slab=add(0,-10,-8,48,.1,2),edge=add(4,0,-8),prior=add(0,0,-10),dynamic=add(80,0,-10);
 prior.visible=false;dynamic.userData.dynamic=true;
 let called=0;const original=scene.onBeforeRender=()=>called++;
 const draw=prepare();
 const frustum=new T.Frustum().setFromProjectionMatrix(camera.projectionMatrix);
 assert(frustum.intersectsObject(slab));
 assert.throws(()=>draw(()=>{
  assert(!slab.visible);assert(edge.visible);assert(!prior.visible);assert(dynamic.visible);
  throw Error('stop');
 }),/stop/);
 assert.equal(called,1);assert.equal(scene.onBeforeRender,original);
 assert(slab.visible);assert(!prior.visible);
 root.position.y=10;
 draw(()=>assert(slab.visible));
});

test('Shadow refresh preserves offscreen casters, while an irrelevant caster stays culled',()=>{
 const {add,scene,prepare}=fixture(),sun=new T.DirectionalLight();
 const caster=add(0,0,4),outside=add(26,0,6);
 caster.castShadow=outside.castShadow=sun.castShadow=true;
 sun.position.set(0,9,4);sun.target.position.set(0,0,4);
 sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;
 scene.add(sun,sun.target);
 const draw=prepare();
 draw(()=>{assert(caster.visible);assert(!outside.visible);},null,sun);
 sun.shadow.needsUpdate=false;
 draw(()=>assert(!caster.visible),null,sun);
 assert(caster.visible);
});

test('A building seen only in the water survives the nested reflection pass',()=>{
 const {add,prepare,scene,camera}=fixture(),water=new T.Mesh(new T.PlaneGeometry(9,10));
 water.rotation.x=-Math.PI/2;scene.add(water);
 camera.position.y=2;camera.lookAt(0,-1,-4);
 const tower=add(0,6,-9),far=add(35,6,-10);
 const draw=prepare();
 draw(()=>assert(!tower.visible));
 draw(()=>{
  assert(tower.visible);assert(!far.visible);
  scene.onBeforeRender({},scene,new T.PerspectiveCamera(),null);
  assert(tower.visible);
 },water);
 assert(far.visible);
});

test('Edited instance buffers and deformed materials fall back to the normal renderer',()=>{
 const {root,add,prepare}=fixture();
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),1);
 mesh.setMatrixAt(0,new T.Matrix4().makeTranslation(30,0,-5));
 mesh.matrixAutoUpdate=false;root.add(mesh);
 const displaced=add(90,0,-10);displaced.material.displacementMap=new T.Texture();
 const wind=add(90,0,-20);wind.material.name='Monsoon / 1:20';
 const draw=prepare();draw(()=>{assert(!mesh.visible);assert(wind.visible);assert(displaced.visible);});
 mesh.setMatrixAt(0,new T.Matrix4().makeTranslation(0,0,-5));mesh.instanceMatrix.needsUpdate=true;
 draw(()=>assert(mesh.visible));
});

test('wet frames keep reflected instances but skip an off-camera suffix and restore the count',()=>{
 const {root,scene,camera,prepare}=fixture();
 const water=new T.Mesh(new T.PlaneGeometry(9,10));
 water.rotation.x=-Math.PI/2;scene.add(water);
 camera.position.y=2;camera.lookAt(0,-1,-4);
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),96);
 for(let i=0;i<96;i++){
  mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(i>=64?70:0,i<32?0:6,-9));
 }
 mesh.computeBoundingSphere();mesh.matrixAutoUpdate=false;root.add(mesh);
 const draw=prepare();
 draw(()=>assert.equal(mesh.count,32));
 assert.equal(mesh.count,96);
 draw(()=>assert.equal(mesh.count,64),water);
 assert.equal(mesh.count,96);
});
