import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {campusGroundHeight,campusProfile,worldV7} from '../src/campus-height.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {ttssWorld,TTSS_ANGLE,TTSS_THRESHOLD_ID,TTSS_VIEW,TTSS_STEPS,TTSS_SHORT,installTTSSVisit} from '../src/ttss-visit.mjs';
import {createGuideTravel,guideArrivals} from '../src/guide-travel.mjs';
test('TTSS walk climbs both flights and reverses precisely, including side offsets',()=>{
 for(const lite of [false,true]){
  const colliders=[],surfaces=[],a={scene:new T.Group(),lite,block:(x,z,w,d,yaw)=>colliders.push({x,z,w,d,yaw}),support:s=>surfaces.push(s),sign(){}};
  installTTSSVisit(T,a,campusProfile);
  const door=ttssWorld(0,2.403);
  colliders.push({x:door[0],z:door[1],w:5.879,d:.257,yaw:TTSS_ANGLE});
  const field=createSupportField({ground:campusGroundHeight,surfaces});
  const mover=createVerticalMover({field,colliders,world:worldV7});
  for(const u of [-.27,0,.27]){
   const [x,z]=ttssWorld(u,10.4),p={x,z,y:0,bodyHeight:1.76};
   assert(mover.place(p,{x,z,id:'ground'}));
   const total=90;
   function walk(a,b){
     const seen=new Set();
     for(let i=1;i<=total;i++){
      const T=ttssWorld(u,a+(b-a)*i/total);
      mover.move(p,T[0]-p.x,T[1]-p.z);
      assert(Math.hypot(p.x-T[0],p.z-T[1])<.005);
      seen.add(p.supportId);
     }
     return seen;
   }
   const climb=walk(10.4,2.994);assert.equal(p.supportId,TTSS_THRESHOLD_ID);
   assert.equal([...climb].filter(x=>/^ttss-step-/.test(x)).length,TTSS_STEPS);
   assert.equal([...climb].filter(x=>/^ttss-threshold-step-/.test(x)).length,TTSS_SHORT.num);
   walk(2.994,10.4);assert.equal(p.supportId,'ground');
   assert(Math.hypot(p.x-x,p.z-z)<.005);
  }
  const [railX,railZ]=ttssWorld(5.48*.5-.047,8.54);
  assert.equal(mover.open(railX,campusGroundHeight(railX,railZ),railZ,1.76),false,'outside rail at the stair toe is solid');
  const player={x:TTSS_VIEW.p[0],z:TTSS_VIEW.p[1],y:0,bodyHeight:1.76};
  const travel=createGuideTravel({mover,player,nodes:guideArrivals({ttss:TTSS_VIEW}),readView:()=>({yaw:TTSS_VIEW.yaw,pitch:TTSS_VIEW.pitch})});
  assert.equal(travel.ready('ttss'),true);
 }
});
