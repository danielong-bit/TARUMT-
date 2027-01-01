import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {campusLifeRoutes,preflightLifeRoute,sampleLifeRoute,lifeRouteClock,lifeRouteMayBeNear,installCampusLife,prepareCampusLifeRoutes} from '../src/campus-life.mjs';
import {createVerticalMover,createSupportField} from '../src/vertical-motion.mjs';
import {disposeStudentSkeletons} from '../src/life-student-model.mjs';
import {traffic,trafficRoutes} from '../src/traffic.mjs';
import {campusPlan} from '../src/overview/plan.mjs';

const flatMover=()=>createVerticalMover({field:createSupportField({ground:()=>0}),world:{left:-400,right:800,near:-500,far:600}});

test('preflight bounds conservatively include every interpolated route position and exact boundary',()=>{
 const route=preflightLifeRoute([[0,0],[6,0],[6,8],[-1,8]],flatMover());
 assert(route);
 for(const radius of [35,48])for(let s=0;s<=route.length;s+=.113){
  const a=sampleLifeRoute(route,s);
  for(const [x,z] of [[1,0],[0,1],[-1,0],[0,-1],[.6,.8]]){
   const p={x:a.x+x*radius,z:a.z+z*radius};
   assert(lifeRouteMayBeNear(route.bounds,p,radius),'cannot cull an actor exactly at the visible radius');
  }
 }
 assert(!lifeRouteMayBeNear(route.bounds,{x:1000,z:1000},48));
});

test('cooperative campus route preflight yields within routes with the exact same paths and order',()=>{
 const mover=flatMover(),stages=prepareCampusLifeRoutes(mover);
 let step,yields=0;
 do{step=stages.next();if(!step.done)yields++;}while(!step.done);
 assert(yields>100,'long route sampling is split within a route, not just between districts');
 const expected=campusLifeRoutes.flatMap(([name,points,count])=>{
  const route=preflightLifeRoute(points,mover);
  return route?[{name,points,count,route}]:[];
 });
 assert.deepEqual(step.value,expected);
});

test('off-district route fast-path advances exact clocks and reduced birds avoid identical uploads',async()=>{
 const oldDocument=globalThis.document;
 globalThis.document={createElement:()=>({width:64,height:64,getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
 let life;
 try{
  const mover=flatMover(),scene=new T.Scene(),camera=new T.PerspectiveCamera();
  const walk=new T.AnimationClip('Walk',1,[]);
  const template={originalHeight:1.65,walk,stride:1.5,dispose(){},instantiate(){
   const wrapper=new T.Group(),pivot=new T.Group();wrapper.add(pivot);const mixer=new T.AnimationMixer(pivot);
   return {wrapper,pivot,mixer,action:mixer.clipAction(walk),clear(){mixer.stopAllAction();mixer.uncacheRoot(pivot);}};
  }};
  life=installCampusLife(T,scene,{mover,lite:false,reduce:true,loadStudent:()=>Promise.resolve(template)});
  await new Promise(resolve=>setImmediate(resolve));
  const remote={x:500,y:0,z:-300},near={x:-5,y:0,z:60};
  const options={interactionAllowed:false};
  life.tick(0,.025,remote,camera,0,options);
  const birds=scene.getObjectByName('Living campus · independent ambient scene').children.filter(m=>m.isInstancedMesh);
  const versions=birds.map(m=>m.instanceMatrix.version);
  assert.equal(birds.length,3);
  const steps=400,dt=.025;
  for(let i=1;i<=steps;i++)life.tick(i*dt,dt,remote,camera,0,options);
  assert.deepEqual(birds.map(m=>m.instanceMatrix.version),versions);
  // Gate 1 Arena footpath is actor 0; all earlier updates were beyond 48m.
  // Use the original seeded phase and exact accumulated movement clock.
  const route=preflightLifeRoute(campusLifeRoutes[0][1],mover),walkers=campusLifeRoutes[0][2]+(route.length>=20?1:0);
  let clock=route.length/1.02*.45/walkers;
  for(let i=0;i<steps+1;i++)clock+=dt;
  const expected=sampleLifeRoute(route,lifeRouteClock(route.length,clock,1.02).s);
  life.tick((steps+1)*dt,dt,near,camera,0,options);
  const a=life.stats().visibleActors.find(a=>a.id===0);
  assert(a,'student must appear immediately when returning to the district');
  assert(Math.hypot(a.x-expected.x,a.z-expected.z)<1e-8);
  assert.equal(a.y,expected.y);
  life.tick((steps+2)*dt,dt,near,camera,0,{...options,hour:2});
  assert(!life.stats().visibleIds.includes(0),'KL night schedule takes effect without a stale cache');
 }finally{life?.dispose();if(oldDocument===undefined)delete globalThis.document;else globalThis.document=oldDocument;}
});

test('retired student skeleton frees its independent bone texture without disposing shared art',()=>{
 const root=new T.Group(),bone=new T.Bone(),skeleton=new T.Skeleton([bone]);
 skeleton.computeBoneTexture();
 const texture=skeleton.boneTexture;
 const geometry=new T.BoxGeometry(),material=new T.MeshBasicMaterial();
 let frees=0,artFrees=0;
 texture.addEventListener('dispose',()=>frees++);
 geometry.addEventListener('dispose',()=>artFrees++);
 material.addEventListener('dispose',()=>artFrees++);
 for(let i=0;i<2;i++){const mesh=new T.SkinnedMesh(geometry,material);mesh.skeleton=skeleton;root.add(mesh);}
 disposeStudentSkeletons(root);
 disposeStudentSkeletons(root);
 assert.equal(frees,1,'shared skeleton in one rig must be disposed exactly once');
 assert.equal(skeleton.boneTexture,null);
 assert.equal(artFrees,0,'template geometry and material remain live for other avatars');
 geometry.dispose();material.dispose();
});

test('nearby moving car samples centre height once for braking and each actual axle contact for rendering',()=>{
 const roads=campusPlan({walking:true}).roads,{line,spacing}=trafficRoutes(roads,false)[0];
 const start=line.length*.26/Math.max(1,Math.floor(line.length/spacing)),q=line.at(start);
 const counts=new Map(),level=(x,z)=>{const k=x+','+z;counts.set(k,(counts.get(k)||0)+1);return .01*x+.02*z;};
 const scene=new T.Scene(),update=traffic(T,scene,roads,level,false,false);
 update(0,{x:q.x,y:.01*q.x+.02*q.z,z:q.z});
 assert.equal(counts.get(q.x+','+q.z),1,'centre height is queried only once for braking');
 const track=.845+.044-.1025,axle=1.88*.64;
 for(const side of [-1,1])for(const end of [-1,1]){const u=side*track,v=end*axle;assert.equal(counts.get((q.x+q.dz*u+q.dx*v)+','+(q.z-q.dx*u+q.dz*v)),1);}
 assert.ok(scene.children[0].geometry.getAttribute('tyreLift').isInstancedBufferAttribute);
 const matrix=scene.children[0].instanceMatrix.array;
 assert(Math.abs(matrix[13]-(.01*q.x+.02*q.z))<1e-5);
});
