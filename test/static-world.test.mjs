import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {freezeContainerMatrices} from '../src/static-world.mjs';

function fixture(){
 const scene=new T.Scene(),common=new T.Group(),present=new T.Group(),after=new T.Group();
 scene.add(common,present,after);
 common.position.set(3,2,-4);
 const moving=new T.Group(),leaf=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial()),staticMesh=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());
 common.add(moving,staticMesh);moving.add(leaf);
 leaf.position.set(1,2,3);staticMesh.position.set(-3,0,1);
 staticMesh.updateMatrix();staticMesh.matrixAutoUpdate=false;
 return {scene,common,present,after,moving,leaf,staticMesh};
}
test('fixed world containers do not force static descendants dirty but moving children follow exact world matrices',()=>{
 const a=fixture(),b=fixture();
 freezeContainerMatrices(b.scene,[b.common,b.present,b.after]);
 assert.equal(b.scene.matrixWorldAutoUpdate,true);assert.equal(b.common.matrixWorldAutoUpdate,true);
 for(let i=0;i<40;i++){
  for(const x of [a,b]){x.moving.position.z=i*.125;x.moving.rotation.y=i*.03;x.scene.updateMatrixWorld();}
  assert.deepEqual(b.leaf.matrixWorld.elements,a.leaf.matrixWorld.elements);
  assert.deepEqual(b.staticMesh.matrixWorld.elements,a.staticMesh.matrixWorld.elements);
 }
 const item=new T.Group();item.position.set(2,0,5);b.common.add(item);b.scene.updateMatrixWorld();
 assert.deepEqual(item.getWorldPosition(new T.Vector3()).toArray(),[5,2,1]);
});
