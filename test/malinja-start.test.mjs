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
