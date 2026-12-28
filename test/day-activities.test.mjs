import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {activities} from '../src/day-activities.mjs';
import {guideArrivals,createGuideTravel} from '../src/guide-travel.mjs';
import {installTeachingCourts} from '../src/teaching-courts/index.mjs';
import {buildYumYum} from '../src/yum-yum.mjs';
import {createVerticalMover,createSupportField} from '../src/vertical-motion.mjs';
import {campusProfile,campusGroundHeight,worldV7} from '../src/campus-height.mjs';

test('both guide jumps land on the required activity floor in both detail levels',()=>{
 const nodes=guideArrivals({v9:true,roof:{x:0,z:0,yaw:0,pitch:0},dk2:{id:'dk2-front',x:-157.4806,z:-27.1846,yaw:Math.PI/2,pitch:.028}});
 for(const lite of [true,false]){
  const surfaces=[],colliders=[];
  const api={scene:new T.Group(),present:new T.Group(),after:new T.Group(),lite,highRelief:true,
   rng:()=>0,terrainCut(){},
   block(x,z,w,d,yaw=0,spec={}){colliders.push({x,z,w,d,yaw,...spec});},
   support(s){surfaces.push({...s,y:s.y+campusProfile(...s.gradeAnchor)});}
  };
  installTeachingCourts(T,api);
  buildYumYum(T,api);
  const mover=createVerticalMover({field:createSupportField({surfaces,ground:campusGroundHeight}),colliders,world:worldV7});
  const player={x:0,y:0,z:0,supportId:'ground',bodyHeight:1.76};
  assert.ok(mover.place(player,{x:0,z:0,id:"ground"}));
  const travel=createGuideTravel({nodes,player,mover,readView:()=>({yaw:0,pitch:0})});
  for(const activity of activities){
   assert.ok(travel.ready(activity.visit),activity.visit);
   assert.ok(travel.jump(activity.visit));
   assert.ok(activity.near(player),JSON.stringify(player));
   assert.equal(activity.near({...player,supportId:'ground'}),false);
   assert.equal(activity.near({...player,y:player.y+1}),false);
   assert.equal(activity.near({...player,x:player.x+10}),false);
  }
 }
});

test('finance quiz allows retries and lunch accepts each dish',()=>{
 const [lesson,lunch]=activities;
 assert.deepEqual(lesson.choices.map((_,i)=>lesson.result(i).complete),[false,true,false]);
 for(const [i,dish] of lunch.choices.entries()){
  assert.ok(lunch.result(i).complete);
  assert.ok(lunch.result(i).text.includes(dish));
 }
 for(const activity of activities)for(const i of [-1,3,null,undefined])assert.equal(activity.result(i).complete,false);
});
