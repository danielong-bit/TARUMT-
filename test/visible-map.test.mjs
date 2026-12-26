import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {visibleMap} from '../src/overview/visible-map.mjs';

function terrain(){
 // Deliberately include two partial edge tiles and a hill on a shared edge.
 const g=new T.PlaneGeometry(59,47,59,47).rotateX(-Math.PI/2);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,i===16*60+32?16:Math.sin(i*.051));
 return new T.Mesh(g,new T.MeshBasicMaterial());
}
function setView(camera,x,y,z){
 camera.position.set(x,y,z);camera.lookAt(0,1,0);
 camera.updateMatrixWorld();
 return new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
}

test('Perspective and 2D maps keep all potentially visible triangles, original picking and stable uploads',()=>{
 const ground=terrain(),g=ground.geometry,source=g.index.array.slice();
 const {surface,update}=visibleMap(T,ground),draw=surface.geometry;
 assert.equal(draw.attributes.position,g.attributes.position);
 assert.equal(draw.attributes.uv,g.attributes.uv);
 assert.equal(surface.material,ground.material);
 assert.notEqual(draw.index,g.index);
 const point=i=>new T.Vector3().fromBufferAttribute(g.attributes.position,i);
 const before=new T.Raycaster(new T.Vector3(24,30,17),new T.Vector3(0,-1,0)).intersectObject(ground)[0];
 assert(before);
 const triangle=(a,i)=>a[i]+','+a[i+1]+','+a[i+2];
 for(const camera of [new T.PerspectiveCamera(42,1.7,.1,100),new T.OrthographicCamera(-6,6,5,-5,.1,80)]){
  for(const [x,y,z] of [[0,6,13],[-24,4,-10],[15,10,-8],[.1,40,.1]]){
   const frustum=setView(camera,x,y,z);
   update(camera);
   const visible=new Set();
   const count=Math.min(draw.drawRange.count,draw.index.count);
   for(let i=0;i<count;i+=3)visible.add(triangle(draw.index.array,i));
   assert.equal(visible.size*3,count);
   const version=draw.index.version;
   update(camera);assert.equal(draw.index.version,version);
   for(let i=0;i<source.length;i+=3){
    const box=new T.Box3().setFromPoints([point(source[i]),point(source[i+1]),point(source[i+2])]);
    if(frustum.intersectsBox(box))assert(visible.has(triangle(source,i)));
   }
   if(camera.isOrthographicCamera)assert(count<source.length*.7);
  }
 }
 assert.deepEqual(g.index.array,source);
 assert.equal(new T.Raycaster(new T.Vector3(24,30,17),new T.Vector3(0,-1,0)).intersectObject(ground)[0].distance,before.distance);
 update(null);
 assert.equal(draw.drawRange.count,source.length);
});

test('Trees retain their original positions and tints on pan, return and full-map zoom',()=>{
 const {registerTrees,update}=visibleMap(T,terrain());
 const trees=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial(),4);
 for(let i=0;i<4;i++){
  trees.setMatrixAt(i,new T.Matrix4().makeTranslation(-12+i*8,0,-10));
  trees.setColorAt(i,new T.Color().setRGB(i*.2,.7,.2));
 }
 const matrix=trees.instanceMatrix.array.slice(),colors=trees.instanceColor.array.slice();
 registerTrees(trees);
 const camera=new T.OrthographicCamera(-2,2,2,-2,.1,100);
 for(const i of [1,3,2,0,3]){
  camera.position.x=matrix[16*i+12];camera.updateMatrixWorld();update(camera);
  assert.equal(trees.count,1);
  assert.deepEqual(trees.instanceMatrix.array.slice(0,16),matrix.slice(i*16,i*16+16));
  assert.deepEqual(trees.instanceColor.array.slice(0,3),colors.slice(i*3,i*3+3));
  const version=trees.instanceMatrix.version;
  camera.position.x+=.1;camera.updateMatrixWorld();update(camera);
  assert.equal(trees.instanceMatrix.version,version);
 }
 camera.position.x=0;camera.updateMatrixWorld();update(camera);
 assert.equal(trees.count,0);
 camera.zoom=.1;camera.updateProjectionMatrix();update(camera);
 assert.equal(trees.count,4);assert.deepEqual(trees.instanceMatrix.array,matrix);
 assert.deepEqual(trees.instanceColor.array,colors);
});
