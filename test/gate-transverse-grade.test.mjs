import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildStreet} from '../src/street.mjs';
import {gateAssembly,gateCenter} from '../src/gate-alignment.mjs';
import {gateLocal} from '../src/campus-packs/campus-road-plan.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {campusGroundHeight,campusProfile,worldV7} from '../src/campus-height.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';

const at=(u,v)=>gateLocal(u,v-.045*u);
function frontage(lite){
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),colliders=[];
 const cube=new T.BoxGeometry(),noop=()=>{},mat=(name,color)=>new T.MeshBasicMaterial({name,color});
 const api={scene,present,after,lite,highRelief:true,flat:noop,mat,canvasMat:mat,sign:noop,rng:()=>.43,
  block:(x,z,w,d,yaw)=>colliders.push({x,z,w,d,yaw}),
  box(x,y,z,w,h,d,m,yaw=0){
   const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=yaw;scene.add(o);return o;
  }};
 gateAssembly(T,api,...gateCenter,noop,buildStreet);
 gradeLegacyScene(T,{roots:[scene,present,after],grade:campusProfile,lite,makeGround:false});
 scene.updateMatrixWorld(true);
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,10),slabs=[],curbs=[],paint=[];
 scene.traverse(o=>{
  if(o.material?.name==='street sidewalk')slabs.push(o);
  if(['street curb concrete','street kerb dark'].includes(o.material?.name))curbs.push(o);
  if(o.material?.name==='street lane paint')paint.push(o);
 });
 const road=[scene.getObjectByName('Gate 1 / transverse street asphalt')];
 const top=(u,v,objects)=>{
  const [x,z]=at(u,v),grade=campusGroundHeight(x,z);
  ray.ray.origin.set(x,grade+5,z);
  return ray.intersectObjects(objects,false)[0]?.point.y-grade;
 };
 const mover=createVerticalMover({field:createSupportField({ground:campusGroundHeight}),colliders,world:worldV7});
 return {scene,mover,top,slabs,curbs,paint,road};
}

for(const lite of [true,false]){
 const {scene,mover,top,slabs,curbs,paint,road}=frontage(lite);
 test('Gate 1: both shoulders follow the sloping street in both directions, lite='+lite,()=>{
  for(const [a,b] of [[-81.90,-14.13],[14.13,37.90]])for(const v of [14.68,35.32]){
   // The west end used to hang above the player, despite the movement test passing.
   const p={},[x,z]=at(a,v),steps=Math.ceil((b-a)/.08);
   assert(mover.place(p,{x,z,id:'ground'}));
   for(const dir of [1,-1])for(let i=0;i<=steps;i++){
    const u=dir===1?a+i*(b-a)/steps:b-i*(b-a)/steps,[tx,tz]=at(u,v);
    mover.move(p,tx-p.x,tz-p.z);
    assert(Math.hypot(p.x-tx,p.z-tz)<1e-5&&p.supportId==='ground','blocked '+[u,v]);
    if(dir===1&&(i%6===0||i===steps)){
     for(const off of [-.95,0,.88]){
      const y=top(u,v+off,slabs);
      assert(Math.abs(y-.155)<.01,'pavement vs grade '+[u,v,off,y]);
     }
     const y=top(u,v<20?15.73:34.27,curbs);
     assert(Math.abs(y-.195)<.01,'kerb vs grade '+[u,v,y]);
    }
   }
  }
 });
 test('Gate 1: lane dashes sit just above the actual asphalt, lite='+lite,()=>{
  for(let i=-85;i<34.6;i+=7.8){
   if(i>-16&&i<16)continue;
   for(const offset of [.05,.45,1.1,1.7,2.6,3.35]){
    const u=i+offset,lift=top(u,26,paint)-top(u,26,road);
    assert(lift>.001&&lift<.023,'buried or floating paint '+[u,lift]);
   }
  }
 });
 test('Gate 1: opposite row is sealed to the slope and both pitched sheets, lite='+lite,()=>{
  const walls=[],roofs=[];
  scene.traverse(o=>{
   if(o.material?.name==='street plaster')walls.push(o);
   if(['shop terracotta roof','terracotta roof'].includes(o.material?.name)&&o.scale.x>6)roofs.push(o);
  });
  assert.equal(walls.length,13);assert.equal(roofs.length,26);
  const up=new T.Raycaster(new T.Vector3(),new T.Vector3(0,1,0),0,10);
  const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,10);
  for(let i=0;i<13;i++){
   const u=-41+i*6.05,v=41.1-u*.04;
   const [cx,cz]=gateLocal(u,v);
   assert(!mover.open(cx,campusGroundHeight(cx,cz),cz),'solid footprint '+i);
   for(const dx of [-2.93,0,2.93])for(const dz of [-4.44,-2.2,0,2.2,4.44]){
    const [x,z]=gateLocal(u+dx,v+dz),grade=campusGroundHeight(x,z);
    up.ray.origin.set(x,grade-2,z);
    const base=up.intersectObjects(walls,false)[0]?.point.y;
    assert(base<grade-.06,'exposed footing '+[i,dx,dz,base,grade]);
    const soffit=up.intersectObjects(roofs,false)[0]?.point.y;
    down.ray.origin.set(x,grade+8,z);
    const lap=down.intersectObjects(walls,false)[0]?.point.y-soffit;
    assert(lap>0&&lap<.035,'wall must stop inside the roof '+[i,dx,dz,lap]);
   }
  }
 });
}
