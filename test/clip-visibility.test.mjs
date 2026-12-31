import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {makeTriangleClipReject} from '../src/clip-visibility.mjs';
import {cacheReflection} from '../src/frame-budget.mjs';
import {gateAngle,gatePoint,gateEntranceYaw} from '../src/gate-alignment.mjs';
import {buildNow} from '../src/build-stages.mjs';
import {walkBoundStages} from '../src/walk-bounds.mjs';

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

test('moving Gate 1 puddles cover all sampled Reflector texels and restore the target',()=>{
 const cam=new T.PerspectiveCamera(64,16/9,.065,1250),scene=new T.Scene();
 const first=new T.CircleGeometry(1,26).scale(3.35,1.46,1);
 const second=first.clone().translate(.48,-7.63/1.39,-.027);
 const mirror=new Reflector(mergeGeometries([first,second]),{textureWidth:448,textureHeight:320,multisample:0});
 const [x,z]=gatePoint(-24.16,64.97);
 mirror.position.set(x,.119,z);mirror.rotation.set(-Math.PI*.5,gateAngle,0,'YXZ');mirror.scale.set(1,1.39,1);
 mirror.material.uniforms.ripple={value:1};mirror.material.uniforms.onDeck={value:false};
 scene.add(mirror);scene.updateMatrixWorld(true);
 const state={force:false,blend:0,light:1,time:0,moveInterval:.14};
 cacheReflection(T,mirror,()=>state,{rejectInvisible:true});
 const rt=mirror.getRenderTarget(),before=rt.scissor.clone();
 const active=new T.WebGLRenderTarget(960,540);
 let target=active,draws=0,area=0,points=0;
 const renderer={isWebGLRenderer:true,xr:{enabled:false},shadowMap:{autoUpdate:true},state:{buffers:{depth:{setMask(){}}}},
  getRenderTarget(){return target;},setRenderTarget(next){target=next;},
  render(){
   draws++;assert.equal(target,rt);
   if(mirror.material.uniforms.onDeck.value){assert(!rt.scissorTest);return;}
   const {width,height,scissor:rect}=rt;
   assert(rt.scissorTest);
   area+=rect.z*rect.w/(width*height);
   const {position}=mirror.geometry.attributes,idx=mirror.geometry.index;
   const v=new T.Vector4(),local=new T.Vector3(),vertex=new T.Vector3();
   const texture=mirror.material.uniforms.textureMatrix.value;
   for(let i=0;i<idx.count;i+=3){
    for(let a=0;a<=4;a++)for(let b=0;b<=4-a;b++){
     local.setScalar(0);
     for(const [k,weight] of [[0,a],[1,b],[2,4-a-b]])
      local.addScaledVector(vertex.fromBufferAttribute(position,idx.getX(i+k)),weight/4);
     v.set(local.x,local.y,local.z,1).applyMatrix4(mirror.matrixWorld)
      .applyMatrix4(cam.matrixWorldInverse).applyMatrix4(cam.projectionMatrix);
     if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>v.w)continue;
     v.set(local.x,local.y,local.z,1).applyMatrix4(texture);
     for(const offset of [-.0011,.0011]){
      const u=T.MathUtils.clamp((v.x/v.w+offset)*width,.5,width-.5);
      const y=T.MathUtils.clamp((v.y/v.w+offset)*height,.5,height-.5);
      assert(u>=rect.x+.5&&u<=rect.x+rect.z-.5);
      assert(y>=rect.y+.5&&y<=rect.y+rect.w-.5);
     }
     points++;
    }
   }
  }};
 for(const step of [0,2,4,7,9])for(const yaw of [-.7,-.3,0,.3,.7]){
  const [px,pz]=gatePoint(-24.66,77.2-step);
  cam.position.set(px,1.68,pz);cam.rotation.set(-.31,gateEntranceYaw+yaw,.002,'YXZ');
  cam.updateMatrixWorld(true);state.time+=1/60;
  mirror.onBeforeRender(renderer,scene,cam,mirror.geometry);
  assert.equal(target,active);assert(!rt.scissorTest);assert.deepEqual(rt.scissor,before);
 }
 assert.equal(draws,25);assert(points>1000);assert(area/draws<.7);
 mirror.material.uniforms.onDeck.value=true;state.force=true;
 mirror.onBeforeRender(renderer,scene,cam,mirror.geometry);
 assert.equal(draws,26);
});

test('nested scissor culls only the unused side of a reflection and restores the primary view',()=>{
 const scene=new T.Scene(),root=new T.Group(),cam=camera(),eye=camera();
 const target=new T.WebGLRenderTarget(400,300);
 target.scissorTest=true;target.scissor.set(0,0,200,300);
 const mirror=new T.Mesh(new T.PlaneGeometry());mirror.getRenderTarget=()=>target;
 const boxes=[-2,2].map(x=>{
  const box=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());
  box.position.set(x,0,-6);box.updateMatrix();box.matrixAutoUpdate=false;root.add(box);return box;
 });
 scene.add(root,mirror);scene.updateMatrixWorld(true);
 const render=buildNow(walkBoundStages(T,[root])),previous=scene.onAfterRender;
 render(scene,cam,mirror,null,()=>{
  scene.onBeforeRender({},scene,cam,null);
  assert(boxes.every(o=>o.visible));
  scene.onBeforeRender({},scene,eye,target);
  assert(boxes[0].visible);assert(!boxes[1].visible);
  scene.onAfterRender({},scene,eye);
  assert(boxes.every(o=>o.visible));
 });
 assert.equal(scene.onAfterRender,previous);
});
