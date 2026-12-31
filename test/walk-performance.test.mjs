import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildNow} from '../src/build-stages.mjs';
import {tileTerrain,cacheReflection} from '../src/frame-budget.mjs';
import {walkBoundStages} from '../src/walk-bounds.mjs';

function fixture(){
 const scene=new T.Scene(),root=new T.Group(),camera=new T.PerspectiveCamera(54,1.3,.1,300);
 scene.add(root);
 function prepare(){
  root.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false;});
  scene.updateMatrixWorld(true);
  const draw=buildNow(walkBoundStages(T,[root]));
  return (check,mirror=null,sun=null)=>draw(scene,camera,mirror,sun,()=>{
   scene.updateMatrixWorld();camera.updateMatrixWorld();
   scene.onBeforeRender({},scene,camera,null);
   check();
  });
 }
 return {scene,root,camera,prepare};
}

test('terrain draw ranges retain every potentially visible triangle across the tile',()=>{
 const {scene,root,camera,prepare}=fixture();
 const plane=new T.PlaneGeometry(96,96,64,64).rotateX(-Math.PI/2);
 const src=new T.Mesh(plane,new T.MeshBasicMaterial());
 src.name='V7 · terrain mesh';root.add(src);
 assert.equal(tileTerrain(T,scene),1);
 const mesh=root.children[0].children[0],g=mesh.geometry,draw=prepare();
 const {position}=g.attributes,indices=g.index.array,original=indices.slice();
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),box=new T.Box3(),p=new T.Vector3();
 camera.rotation.x=-Math.PI/2;
 for(const z of [-47,-20,0,20,47]){
  camera.position.set(0,15,z);
  draw(()=>{
   assert(mesh.visible);
   frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   const {start,count}=g.drawRange;
   assert(count>0&&count<indices.length);
   assert.equal(start%3,0);assert.equal(count%3,0);
   for(let i=0;i<indices.length;i+=3){
    if(i>=start&&i<start+count)continue;
    box.makeEmpty();
    for(let j=i;j<i+3;j++)box.expandByPoint(p.fromBufferAttribute(position,indices[j]));
    assert(!frustum.intersectsBox(box),'a clipped triangle could be visible');
   }
  });
  assert.deepEqual(g.drawRange,{start:0,count:Infinity});
 }
 assert.deepEqual(indices,original);
 assert.throws(()=>draw(()=>{throw Error('abort');}),/abort/);
 assert.deepEqual(g.drawRange,{start:0,count:Infinity});
 g.setDrawRange(3,45);draw(()=>assert.deepEqual(g.drawRange,{start:3,count:45}));
 g.setDrawRange(0,Infinity);g.index.needsUpdate=true;
 draw(()=>assert.equal(g.drawRange.count,Infinity));
});

test('batch culling changes only a trailing count, preserving instance IDs, tints and full shadow and water draws',()=>{
 const {scene,root,prepare}=fixture();
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),48);
 mesh.castShadow=true;
 const m=new T.Matrix4(),color=new T.Color();
 for(let i=0;i<mesh.count;i++){
  mesh.setMatrixAt(i,m.makeTranslation(i<8?0:70,0,-8));
  mesh.setColorAt(i,color.setRGB(i/48,0,0));
 }
 const transforms=mesh.instanceMatrix.array.slice(),tints=mesh.instanceColor.array.slice();
 mesh.computeBoundingSphere();root.add(mesh);
 const sun=new T.DirectionalLight(),mirror=new T.Mesh(new T.PlaneGeometry());
 sun.castShadow=true;scene.add(sun,sun.target,mirror);
 const draw=prepare();
 assert.throws(()=>draw(()=>{assert.equal(mesh.count,32);throw Error('abort');}),/abort/);
 assert.equal(mesh.count,48);
 assert.deepEqual(mesh.instanceMatrix.array,transforms);
 assert.deepEqual(mesh.instanceColor.array,tints);
 assert.equal(mesh.instanceMatrix.version,0);assert.equal(mesh.instanceColor.version,0);
 draw(()=>assert.equal(mesh.count,48),mirror);
 draw(()=>assert.equal(mesh.count,48),null,sun);
 root.position.x=-70;root.updateMatrix();
 draw(()=>assert.equal(mesh.count,48));
 root.position.x=0;root.updateMatrix();
 mesh.setMatrixAt(47,m.makeTranslation(0,0,-9));mesh.instanceMatrix.needsUpdate=true;
 draw(()=>assert.equal(mesh.count,48));
});

test('turning between wet patches keeps normal culling until a patch actually enters the view',()=>{
 const {scene,root,camera,prepare}=fixture();
 const geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([
  -6,-.5,-4,-4,-.5,-4,-5,.6,-4,
  4,-.5,-4,6,-.5,-4,5,.6,-4
 ],3));
 const mirror=new T.Mesh(geometry);
 let reflections=0;
 mirror.onBeforeRender=()=>reflections++;
 cacheReflection(T,mirror,()=>({time:0,force:true}),{rejectInvisible:true});
 scene.add(mirror);
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),64);
 for(let i=0;i<mesh.count;i++)mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(i<32?0:70,0,-8));
 mesh.computeBoundingSphere();root.add(mesh);
 const draw=prepare();
 for(const x of [0,5,0,-5,0]){
  camera.lookAt(x,0,-4);
  draw(()=>{
   assert.equal(mirror.visible,x!==0);
   if(x===0)assert.equal(mesh.count,32);
   if(mirror.visible)mirror.onBeforeRender(null,scene,camera,geometry);
  },mirror);
  assert.equal(mirror.visible,true);assert.equal(mesh.count,64);
 }
 assert.equal(reflections,2);
 assert.throws(()=>draw(()=>{throw Error('interrupted');},mirror),/interrupted/);
 assert.equal(mirror.visible,true);
 mirror.onBeforeRender=()=>{};
 draw(()=>assert.equal(mirror.visible,true),mirror);
});
