import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {stageStaticMeshBatches} from '../src/static-batching.mjs';
import {buildNow} from '../src/build-stages.mjs';

test('static batching retains every transform and exactly the original Three culling sphere in yielded slices',()=>{
 const root=new T.Group(),g=new T.BoxGeometry(.5,1.2,1.7),material=new T.MeshStandardMaterial();
 const reference=new T.InstancedMesh(g,material,640),matrix=new T.Matrix4(),objects=[];
 for(let i=0;i<640;i++){
  const mesh=new T.Mesh(g,material);
  mesh.position.set(i*.37,Math.sin(i)*.3,i%13);
  mesh.rotation.set(i*.03,i*.13,0);mesh.scale.set(.8+i%5,1,2);
  mesh.castShadow=mesh.receiveShadow=true;mesh.renderOrder=2;mesh.layers.set(3);
  mesh.updateMatrix();
  reference.setMatrixAt(i,mesh.matrix);root.add(mesh);objects.push(mesh);
 }
 // Explicit matrices must never be overwritten by updateMatrix().
 objects[0].matrixAutoUpdate=false;
 objects[0].matrix.makeTranslation(14,9,16);
 reference.setMatrixAt(0,objects[0].matrix);
 reference.computeBoundingSphere();
 let steps=0;
 for(const ignored of stageStaticMeshBatches(T,root))steps++;
 assert(steps>=7,'scan and instance conversion yielded for frame budget');
 assert.equal(root.children.length,1);const batch=root.children[0];
 assert.equal(batch.count,640);assert.equal(batch.material,material);
 assert.equal(batch.layers.mask,1<<3);assert.equal(batch.renderOrder,2);
 assert(batch.castShadow&&batch.receiveShadow);
 assert.deepEqual(batch.instanceMatrix.array,reference.instanceMatrix.array);
 assert.deepEqual(batch.boundingSphere.center.toArray(),reference.boundingSphere.center.toArray());
 assert.equal(batch.boundingSphere.radius,reference.boundingSphere.radius);
 for(const source of objects)assert.equal(source.parent,null);
});

test('static batching preserves named/dynamic/LOD/custom shadow meshes and different draw state',()=>{
 const root=new T.Group(),g=new T.BoxGeometry(),m=new T.MeshStandardMaterial();
 const mesh=()=>new T.Mesh(g,m);
 const sources=Array.from({length:9},mesh);
 sources[0].name='interactive';
 sources[1].userData.dynamic=true;
 sources[2].castShadow=true;
 sources[3].receiveShadow=true;
 sources[4].visible=false;
 sources[5].customDepthMaterial=new T.MeshDepthMaterial();
 sources[6].onBeforeShadow=()=>{};
 // Same draw state, so only these last two ordinary meshes can be batched.
 root.add(...sources);
 const lod=new T.LOD();lod.addLevel(mesh(),0);lod.addLevel(mesh(),10);root.add(lod);
 buildNow(stageStaticMeshBatches(T,root));
 for(const source of sources.slice(0,7))assert.equal(source.parent,root);
 for(const source of sources.slice(7))assert.equal(source.parent,null);
 assert.equal(lod.children.length,2);
 const batch=root.children.find(o=>o.isInstancedMesh);
 assert.equal(batch.count,2);
 assert.equal(root.children.length,9);
});
