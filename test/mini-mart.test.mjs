import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildYumYum,YUM_YUM_ROUTES} from '../src/yum-yum.mjs';
import {MART} from '../src/block-l/mini-mart.mjs';
import {campusProfile,worldV7} from '../src/campus-height.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';

for(const lite of [true,false])test('One glazed Block L shop with clear door, solid fixtures and accessible aisles, lite='+lite,()=>{
 const scene=new T.Group(),surfaces=[],colliders=[];
 const hall=buildYumYum(T,{scene,present:new T.Group(),after:new T.Group(),highRelief:true,lite,
  block:(x,z,w,d,yaw)=>colliders.push({x,z,w,d,yaw}),
  support:s=>surfaces.push({...s,y:s.y+campusProfile(...s.gradeAnchor)}),terrainCut(){}});
 const field=createSupportField({surfaces,ground:()=>null});
 const mover=createVerticalMover({field,colliders,world:worldV7});
 const {front,leftJamb,rightJamb}=MART;
 const mid=(leftJamb+rightJamb)/2,at=(x,z)=>mover.place({bodyHeight:1.76},{x,z,id:'yum-foyer'});
 for(const dx of [-.31,0,.31])assert(at(mid+dx,front),'doorway pinches');
 for(const [x,z] of [[-48.32,front],[-45,front],[-44.2,9.4],[-48.2,10],[-45.3,9.62],[-45.66,8.1],[-47.42,8.1]])
  assert(!at(x,z),'walk-through glass or retail fixture '+[x,z]);
 for(const [x,z] of YUM_YUM_ROUTES['mini-mart'])assert(at(x,z));
 assert(hall.counts.shopItems>=120);
 assert(hall.counts.draws<=66);
});
