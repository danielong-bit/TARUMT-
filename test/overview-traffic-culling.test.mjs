import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {traffic} from '../src/traffic.mjs';
import {campusPlan} from '../src/overview/plan.mjs';
import {campusFrame,entranceFrame} from '../src/overview/framing.mjs';
import {campusProfile} from '../src/campus-height.mjs';

const width=960,height=540;
const rows=mesh=>Array.from({length:mesh.count},(_,i)=>
 Array.from(mesh.instanceMatrix.array.subarray(16*i,16*i+16)));
const total=scene=>scene.children.reduce((n,m)=>n+m.count,0);
function cameraAt(pose,flat=false){
 const {x,z,d,a,t}=pose,y=campusProfile(x,z)+(pose.height??5);
 const aspect=width/height,half=Math.tan(17*Math.PI/180);
 const cam=flat?new T.OrthographicCamera(-d*half*aspect,d*half*aspect,d*half,-d*half):new T.PerspectiveCamera(34,aspect);
 if(flat){cam.position.set(x,y+d,z);cam.up.set(Math.sin(a),0,-Math.cos(a));}
 else{const r=d*Math.cos(t);cam.position.set(x+r*Math.sin(a),y+d*Math.sin(t),z+r*Math.cos(a));}
 cam.far=Math.max(3000,d+1000);cam.near=Math.max(.4,d/340);
 cam.lookAt(x,y,z);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 return cam;
}

// The reference runs the original no-camera update and reads the actual
// Float32 instance data. Verify the compacted result has the same order and
// bit-for-bit transforms, not extrapolated replacement car poses.
function verify(ref,culled,cam){
 ref.updateMatrixWorld(true);culled.updateMatrixWorld(true);
 const pv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),
  clip=new T.Matrix4(),matrix=new T.Matrix4(),bound=new T.Sphere(),frustum=new T.Frustum();
 let visible=0;
 assert.equal(ref.children.length,6);assert.equal(culled.children.length,6);
 ref.children.forEach((m,i)=>{
  const actual=culled.children[i],possible=rows(m);
  frustum.setFromProjectionMatrix(clip.multiplyMatrices(pv,m.matrixWorld),cam.coordinateSystem,cam.reversedDepth);
  const expected=[];
  for(const row of possible){
   matrix.fromArray(row);
   bound.copy(m.geometry.boundingSphere).applyMatrix4(matrix);
   // Match the conservative margin for Float32 instance rounding. These
   // sampled poses are not within that rounding tolerance of a clip plane.
   bound.radius+=.001;
   if(frustum.intersectsSphere(bound))expected.push(row);
  }
  assert.deepEqual(rows(actual),expected);
  assert(actual.count<=actual.instanceMatrix.count);
  assert.equal(actual.frustumCulled,false);
  assert.equal(actual.receiveShadow,m.receiveShadow);
  assert.equal(actual.castShadow,m.castShadow);
  assert.equal(actual.geometry.attributes.position.count,m.geometry.attributes.position.count);
  visible+=expected.length;
 });
 return visible;
}

test('Aerial cars retain source transforms and reduce only off-screen submissions',t=>{
 const roads=campusPlan().roads;
 for(const lite of [false,true]){
  const original=new T.Scene(),optimized=new T.Scene();
  const ref=traffic(T,original,roads,campusProfile,true,lite);
  const update=traffic(T,optimized,roads,campusProfile,true,lite);
  const entrance=entranceFrame(width,height),samples=[];
  let opening=[],home=[],all=0,triangles=0;
  for(const time of [0,30,60]){
   ref(time,null,true,.8);
   all=total(original);assert(all>0);
   triangles=original.children.reduce((sum,m)=>sum+m.geometry.attributes.position.count/3*m.count,0);
   for(let i=0;i<8;i++){
    const cam=cameraAt({...entrance,a:entrance.a+i*Math.PI/4});
    update(time,null,true,.8,cam);
    const count=verify(original,optimized,cam);samples.push(count);
    if(i===0)opening.push(count);
   }
   const cam=cameraAt(campusFrame(width,height));
   update(time,null,true,.8,cam);home.push(verify(original,optimized,cam));
   // Also exercise the existing 2D aircraft view, using its own projection.
   const flat=cameraAt(entrance,true);
   update(time,null,true,.8,flat);verify(original,optimized,flat);
  }
  const mean=samples.reduce((n,v)=>n+v,0)/samples.length;
  assert(mean<all*.75);assert(samples.every(v=>v<=all&&v>=0));
  assert(samples.every(v=>v>0),'normal campus orbit must retain visible cars');
  // The aerial perimeter now spaces cars at 67 m. Still verify that the
  // complete fleet is submitted when the camera is absent.
  if(!lite)assert.equal(all,37);
  t.diagnostic(JSON.stringify({lite,totalCars:all,triangles,opening,home,meanOrbitCars:mean,
   minOrbitCars:Math.min(...samples),maxOrbitCars:Math.max(...samples),
   meanOrbitTriangles:mean*triangles/all,reduction:1-mean/all}));
 }
});

test('Off-screen and disabled overview cars keep their exact timeline phases',()=>{
 const roads=campusPlan().roads,level=(x,z)=>.016*x-.023*z;
 const original=new T.Scene(),optimized=new T.Scene();
 const ref=traffic(T,original,roads,level,true,false);
 const update=traffic(T,optimized,roads,level,true,false);
 const narrow=new T.OrthographicCamera(-7,7,7,-7,.1,2000);
 ref(0);
 const first=rows(original.children[0])[0];
 narrow.position.set(first[12],500,first[14]+.1);
 narrow.lookAt(first[12],0,first[14]);narrow.updateMatrixWorld();
 const groups=[];
 for(let time=0;time<=20;time++){
  ref(time);
  update(time,null,true,0,narrow);
  verify(original,optimized,narrow);
  groups.push(optimized.children.flatMap(rows).map(m=>m[12]+','+m[14]));
 }
 assert(groups[0].length>0);
 assert(groups.some(g=>g.length===0)||groups.some(g=>g.length!==groups[0].length),
  'cars must enter/leave the narrow view as route clocks advance');
 assert(groups.some(g=>g.some(p=>!groups[0].includes(p))));
 update(21,null,false,1,narrow);
 assert.equal(total(optimized),0);assert(optimized.children.every(m=>!m.visible));
 ref(30);
 const wide=cameraAt(campusFrame(width,height));
 update(30,null,true,1,wide);
 verify(original,optimized,wide);
 // Omitting the camera returns to the full original no-cull result.
 update(30);
 assert.deepEqual(optimized.children.map(rows),original.children.map(rows));
});

test('Conservative culling remains exact with a transformed batch parent',()=>{
 const roads=campusPlan().roads,original=new T.Scene(),optimized=new T.Scene();
 const ref=traffic(T,original,roads,()=>0,true,false);
 const update=traffic(T,optimized,roads,()=>0,true,false);
 for(const s of [original,optimized]){
  s.position.set(24,3,-12);s.rotation.y=.24;s.scale.set(1.3,.9,.7);
 }
 const cam=cameraAt(entranceFrame(width,height));
 ref(11);update(11,null,true,0,cam);
 const count=verify(original,optimized,cam);
 assert(count>0&&count<total(original));
});

test('A camera never culls walking traffic or changes braking/slope probes',()=>{
 const roads=campusPlan({walking:true}).roads,original=new T.Scene(),optimized=new T.Scene();
 let callsA=0,callsB=0;
 const ref=traffic(T,original,roads,(x,z)=>{callsA++;return .012*x-.02*z;},false,false);
 const update=traffic(T,optimized,roads,(x,z)=>{callsB++;return .012*x-.02*z;},false,false);
 const cam=new T.OrthographicCamera(-.01,.01,.01,-.01,1,2);
 cam.position.set(1000,1000,1000);cam.lookAt(1001,1000,1000);cam.updateMatrixWorld();
 for(const time of [0,.02,.08,.14,.4,1.5,2,2.2]){
  const p={x:-20+time*2,y:.012*(-20+time*2)-.02*80,z:80};
  ref(time,p,true,.5);
  update(time,p,true,.5,cam);
  assert.deepEqual(optimized.children.map(rows),original.children.map(rows));
 }
 assert(total(original)>0);assert.equal(callsA,callsB);
});
