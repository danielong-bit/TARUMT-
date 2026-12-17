import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {campusGroundHeight,campusProfile,worldV7} from '../src/campus-height.mjs';
import {MALINJA_START,MALINJA_ROUTE,MALINJA_ROAD,MALINJA_WALK,installMalinjaRoad,installMalinjaStart} from '../src/malinja-start.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
test('Malinja start and Gate 2 approach are reversible in actual terrain at normal eye height',()=>{
 for(const lite of [false,true]){
  const colliders=[],scene=new T.Group();
  installMalinjaStart(T,{scene,lite,block:(x,z,w,d,yaw)=>colliders.push({x,z,w,d,yaw}),sign(){}},campusProfile);
  const field=createSupportField({ground:campusGroundHeight,surfaces:[]});
  const mover=createVerticalMover({field,colliders,world:worldV7});
  const p={...MALINJA_START,y:0,bodyHeight:1.76,supportId:'ground'};
  assert(mover.place(p,{x:p.x,z:p.z,id:'ground'}));const initial=p.y;
  for(const route of [MALINJA_ROUTE,[...MALINJA_ROUTE].reverse()]){
   for(const [i,[x,z]] of route.slice(0,-1).entries()){
    const [X,Z]=route[i+1],n=Math.ceil(Math.hypot(X-x,Z-z)/.096);
    for(let j=1;j<=n;j++){
     const xx=x+(X-x)*j/n,zz=z+(Z-z)*j/n;
     mover.move(p,xx-p.x,zz-p.z);
     assert(Math.hypot(p.x-xx,p.z-zz)<.002);
    }
   }
  }
  assert(Math.abs(p.y-initial)<.002);
 }
});
test('Malinja backdrop houses stop entry from the rear without trapping a retreat',()=>{
 const c=Math.cos(.328),s=Math.sin(.328);
 for(const lite of [false,true]){
  const colliders=[],scene=new T.Group();
  installMalinjaStart(T,{scene,lite,block:(x,z,w,d,yaw)=>colliders.push({x,z,w,d,yaw}),sign(){}},campusProfile);
  const field=createSupportField({ground:campusGroundHeight,surfaces:[]});
  const mover=createVerticalMover({field,colliders,world:worldV7});
  for(let j=0;j<8;j++){
   const x=-136.5+4.13*j,z=180.1-1.522*j;
   const start={x:x+s*4,z:z+c*4,id:'ground'};
   const p={bodyHeight:1.76};
   assert(mover.place(p,start));
   for(let i=0;i<70;i++)mover.move(p,-s*.056,-c*.056);
   const rear=(p.x-x)*s+(p.z-z)*c;
   assert(rear>=2.75&&rear<3.25,`house ${j} rear wall contact at ${rear}`);
   for(let i=0;i<24;i++)mover.move(p,s*.056,c*.056);
   assert((p.x-x)*s+(p.z-z)*c>rear+1.30,`house ${j} rear retreat`);
  }
 }
});
test('Local road build stays small and rendered pavement tracks the same hillside as feet',()=>{
 for(const lite of [true,false]){
  const root=new T.Group();
  const stats=installMalinjaRoad(T,{scene:root,lite},root,campusProfile);
  assert(stats.triangles>800&&stats.triangles<7000&&stats.drawables<=6);
  root.updateMatrixWorld(true);
  const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,3);
  for(const route of [MALINJA_WALK,MALINJA_ROAD])for(const [i,[x,z]] of route.slice(0,-1).entries()){
   const [X,Z]=route[i+1],n=Math.ceil(Math.hypot(X-x,Z-z)/1.1);
   for(let j=0;j<n;j++){
    const t=(j+.5)/n,xx=x+(X-x)*t,zz=z+(Z-z)*t,ground=campusProfile(xx,zz);
    down.ray.origin.set(xx,ground+2,zz);
    const hit=down.intersectObject(root,true)[0];
    assert(hit,'visible pavement missing near '+[xx,zz]);
    assert(hit.point.y-ground>-.01&&hit.point.y-ground<.18,'pavement disagrees with walk grade at '+[xx,zz,hit.point.y-ground]);
   }
  }
 }
});
test('All Malinja junction vehicle wheels sit on the local asphalt in both quality tiers',()=>{
 for(const lite of [false,true]){
  const scene=new T.Group();
  installMalinjaStart(T,{scene,lite,block(){},sign(){}},campusProfile);
  scene.updateMatrixWorld(true);
  const road=scene.getObjectByName('Malinja approach · terrain-following roads');
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,3);
  const p=new T.Vector3(),bound=new T.Box3();
  let count=0,maxGap=0;
  scene.traverse(wheel=>{
   if(wheel.geometry?.type!=='CylinderGeometry'||wheel.material.color.getHexString()!=='292d2b')return;
   wheel.getWorldPosition(p);
   ray.ray.origin.set(p.x,campusProfile(p.x,p.z)+2,p.z);
   const hit=ray.intersectObject(road,true)[0];
   assert.ok(hit,'missing road under a tire');
   const gap=bound.setFromObject(wheel,true).min.y-hit.point.y;
   maxGap=Math.max(maxGap,Math.abs(gap));count++;
  });
  assert.equal(count,36);
  assert.ok(maxGap<.006,'tire to rendered road gap '+maxGap);
 }
});
