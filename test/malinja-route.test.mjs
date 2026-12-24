import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {MALINJA_YUM,routeLength,routeHint} from '../src/malinja-route.mjs';
import {installCitcStreetview} from '../src/citc-streetview.mjs';
import {installMalinjaStart,MALINJA_ROUTE} from '../src/malinja-start.mjs';
import {MALINJA_WALKS} from '../src/campus-packs/malinja-profile.mjs';
import {YUM_TO_C_PATH} from '../src/yum-rimba-route.mjs';
import {streetPoint} from '../src/campus-packs/campus-road-plan.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {campusGroundHeight,campusProfile,worldV7} from '../src/campus-height.mjs';

test('Malinja arrow follows the shortest yaw and visits the C crossing before the stairs',()=>{
 assert.deepEqual(MALINJA_YUM.slice(-7),YUM_TO_C_PATH.slice(0,7).reverse());
 assert(routeLength>178&&routeLength<179);
 assert.equal(routeHint(-92.6,140,0).angle,0);
 assert(routeHint(-92.6,140,-.776).angle<0);
 assert(routeHint(-92.6,140,Math.PI/2).angle>0);
 let metres=Infinity;
 for(const [x,z] of MALINJA_YUM){
  const h=routeHint(x,z,.1);
  assert.equal(typeof h.label,'string');assert.doesNotMatch(h.label,/\p{Script=Han}/u);
  assert(h.remaining<=metres&&Number.isFinite(h.angle));metres=h.remaining;
 }
 assert.equal(metres,0);
 assert(routeHint(-56.54,8.11,0).arrived);
 assert.equal(routeHint(-56.54,8.11,0).label,'Yum Yum · Arrived');
 assert.equal(routeHint(-76,116,0).label,'Return to route');
});

for(const lite of [false,true])test('New exterior solids leave all three road lines, gate and residential approach open, lite='+lite,()=>{
 const colliders=[],api={scene:new T.Group(),lite,sign(){},block(x,z,w,d,yaw=0){colliders.push({x,z,w,d,yaw});},streetObstacles:colliders};
 installMalinjaStart(T,api,campusProfile,{replaceGateApron:true});
 const {street}=installCitcStreetview(T,api,campusProfile);
 assert(street.filter(p=>p.d>2.8).length>=10);
 const field=createSupportField({ground:campusGroundHeight});
 const mover=createVerticalMover({field,colliders,world:worldV7});
 const spur=createRoadIndex().byId.get('gate1-to-gate2'),t=spur.nearest([-92.6,138.38]).t;
 const lines=[-1.45,0,1.45].map(u=>Array.from({length:140},(_,n)=>n<35?spur.at(t-n*t/35,u):streetPoint(-91+(n-35)*.395,u)));
 for(const points of [...lines,MALINJA_ROUTE,...MALINJA_WALKS.map(w=>w.points),MALINJA_YUM.slice(0,9)]){
  const player={bodyHeight:1.76},[x,z]=points[0];
  assert(mover.place(player,{x,z,id:'ground'}));
  for(const way of [points,[...points].reverse()])for(let i=1;i<way.length;i++){
   const [u,v]=way[i-1],[X,Z]=way[i],steps=Math.ceil(Math.hypot(X-u,Z-v)/.075);
   for(let n=1;n<=steps;n++){
    mover.move(player,(X-u)/steps,(Z-v)/steps);
    assert(Math.hypot(player.x-u-(X-u)*n/steps,player.z-v-(Z-v)*n/steps)<.001,'blocked at '+[player.x,player.z]);
   }
  }
 }
});
