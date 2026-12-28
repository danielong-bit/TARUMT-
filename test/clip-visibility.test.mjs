import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {makeTriangleClipReject} from '../src/clip-visibility.mjs';
import {cacheReflection} from '../src/frame-budget.mjs';

const geo=()=>new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([
 -6,-.5,-4,-4,-.5,-4,-5,.6,-4,
 4,-.5,-4,6,-.5,-4,5,.6,-4
],3));
function camera(){
 const cam=new T.PerspectiveCamera(60,1,.1,30);cam.updateMatrixWorld(true);return cam;
}
test('separated puddle triangles reject an otherwise broad overlapping bounding sphere',()=>{
 const geometry=geo(),cam=camera(),matrix=new T.Matrix4(),clipped=makeTriangleClipReject(T);
 geometry.computeBoundingSphere();
 const frustum=new T.Frustum().setFromProjectionMatrix(cam.projectionMatrix);
 assert.equal(frustum.intersectsSphere(geometry.boundingSphere),true);
 assert.equal(clipped(geometry,cam,matrix),true);
 geometry.setIndex([0,1,2,3,4,5]);assert.equal(clipped(geometry,cam,matrix),true);
 cam.lookAt(5,0,-4);cam.updateMatrixWorld(true);
 assert.equal(clipped(geometry,cam,matrix),false);
});
test('partially visible triangle, near-plane crossing and missing positions are never rejected',()=>{
 const cam=camera(),clipped=makeTriangleClipReject(T),matrix=new T.Matrix4();
 const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([1.5,0,-4,4,0,-4,2,1,-4],3));
 assert.equal(clipped(g,cam,matrix),false);
 g.setAttribute('position',new T.Float32BufferAttribute([0,0,.1,0,0,-.5,.2,.1,-.5],3));
 assert.equal(clipped(g,cam,matrix),false);
 assert.equal(clipped(new T.BufferGeometry(),cam,matrix),false);
});
test('opt-in exact clip skips a hidden reflection and renders it freshly on returning view',()=>{
 const geometry=geo(),cam=camera(),mirror=new T.Mesh(geometry);mirror.updateMatrixWorld(true);
 let count=0;mirror.onBeforeRender=()=>count++;
 cacheReflection(T,mirror,()=>({time:0,blend:0,light:0,force:false}),{rejectInvisible:true});
 mirror.onBeforeRender(null,null,cam,geometry);assert.equal(count,0);
 cam.lookAt(5,0,-4);cam.updateMatrixWorld(true);mirror.onBeforeRender(null,null,cam,geometry);assert.equal(count,1);
 cam.lookAt(-5,0,-4);cam.updateMatrixWorld(true);mirror.onBeforeRender(null,null,cam,geometry);assert.equal(count,2);
});
test('reflection scan stops on a visible vertex and only transforms shared vertices once per view',()=>{
 const geometry=geo(),cam=camera(),matrix=new T.Matrix4(),clipped=makeTriangleClipReject(T);
 geometry.setIndex([0,1,2,2,1,0,3,4,5]);
 const pos=geometry.attributes.position,getX=pos.getX.bind(pos);
 let reads=0;
 pos.getX=i=>{reads++;return getX(i);};
 assert.equal(clipped(geometry,cam,matrix),true);
 assert.equal(reads,6);
 cam.lookAt(-5,0,-4);cam.updateMatrixWorld(true);reads=0;
 assert.equal(clipped(geometry,cam,matrix),false);
 assert.equal(reads,1);
});
