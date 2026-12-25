import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {campusGroundHeight,campusProfile,worldV7} from '../src/campus-height.mjs';
import {installTeachingCourts} from '../src/teaching-courts/index.mjs';
import {gateFooting} from '../src/pintu-paving.mjs';

const limit=({y:from},{y:to})=>assert.ok(to-from<=.23501&&from-to<=.25501,`single substep changed height ${to-from}`);
const move=(m,p,dx,dz)=>{const before={...p};m.move(p,dx,dz);limit(before,p);};
test('a fallback slide cannot ascend or descend two ledges inside one substep; an ordinary next step stays usable',()=>{
 for(const sign of [1,-1]){
  const field=createSupportField({surfaces:[
   {id:'first',x:.05,z:0,w:.04,d:.04,y:sign*.23,priority:1,replacesGround:true},
   {id:'second',x:.05,z:.05,w:.04,d:.04,y:sign*.46,priority:1,replacesGround:true}
  ]}),m=createVerticalMover({field}),p={};
  assert(m.place(p,{x:0,z:0,id:'ground'}));
  move(m,p,.05,.05);
  assert.equal(p.supportId,'first');assert.equal(p.x,.05);assert.equal(p.z,0);
  move(m,p,0,.05);assert.equal(p.supportId,'second');
 }
});
function teachingFixture(lite){
 const scene=new T.Group(),after=new T.Group(),present=new T.Group(),surfaces=[],solids=[];
 installTeachingCourts(T,{scene,after,present,lite,highRelief:true,dk6:true,scTutorial:true,seStudios:true,d108:true,
  block(x,z,w,d,yaw=0,range={}){solids.push({x,z,w,d,yaw,...range});},
  support(s){surfaces.push(s);}
 });
 for(const s of surfaces)s.y+=campusProfile(...(s.gradeAnchor??[s.x,s.z]));
 for(const b of solids){const y=campusProfile(...(b.gradeAnchor??[b.x,b.z]));if(b.minY!==undefined)b.minY+=y;if(b.maxY!==undefined)b.maxY+=y;}
 return createVerticalMover({field:createSupportField({ground:gateFooting(campusGroundHeight),surfaces}),colliders:solids,world:worldV7});
}
test('actual DTAR south stair side entry respects the per-substep height limit; centre ingress and return remain traversable',()=>{
 for(const lite of [true,false]){
  const m=teachingFixture(lite);
  for(const bodyHeight of [1.76,1.18]){
   // Production source coordinates at a real tread corner, not an invented stair:
   // ground > step 5 > step 4 on old fallback; the full diagonal was too high
   // but the two axis fallback advanced both ledges in < 71 mm of travel.
   const p={bodyHeight};
   assert(m.place(p,{x:58.413,z:-10.095,id:'ground'}));
   const ground=p.y;
   assert.equal(m.field.at(58.463,-10.095)[0].id,'dtar-exit-south-step-5');
   assert.equal(m.field.at(58.463,-10.145)[0].id,'dtar-exit-south-step-4');
   assert.ok(m.field.at(58.463,-10.145)[0].y-ground>.33);
   move(m,p,.05,-.05);
   assert.equal(p.supportId,'dtar-exit-south-step-5');
   assert.ok(Math.abs(p.x-58.463)<1e-8&&Math.abs(p.z+10.095)<1e-8);
   move(m,p,0,-.05);assert.equal(p.supportId,'dtar-exit-south-step-4');
   // Move along the actual lower tread, then ascend/descend in the legal
   // aisle, returning via the same usable west edge. The center toe's
   // independently steep outer ground is tracked separately.
   move(m,p,0,.05);assert.equal(p.supportId,'dtar-exit-south-step-5');
   for(let i=0;i<25;i++)move(m,p,.06,0);
   for(let i=0;i<80;i++)move(m,p,0,-.06);
   assert.equal(p.supportId,'dtar-hall-floor');
   for(let i=0;i<80;i++)move(m,p,0,.06);
   assert.equal(p.supportId,'dtar-exit-south-step-5');
   for(let i=0;i<25;i++)move(m,p,-.06,0);
   move(m,p,-.05,0);assert.equal(p.supportId,'ground');
  }
  for(const bodyHeight of [1.76,1.18]){
   const sign=-1;
   const q={bodyHeight},x=59.97,z=-24.82+sign*15.47;
   assert(m.place(q,{x,z,id:'ground'}));
   const seen=new Set;
   for(let i=0;i<90;i++){move(m,q,0,-sign*.06);seen.add(q.supportId);}
   assert.equal(q.supportId,'dtar-hall-floor');
   assert.equal([...seen].filter(id=>id.includes('-step-')).length,5);
   for(let i=0;i<90;i++)move(m,q,0,sign*.06);
   assert.equal(q.supportId,'ground');assert.ok(Math.abs(q.z-z)<1e-8);
  }
 }
});
