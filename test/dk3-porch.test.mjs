// The Gate 3 / Red Bricks line remains open at DK 3. Mover tests alone
// miss a raised, decorative sill: cast against the real, graded stone too.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installTeachingCourts} from '../src/teaching-courts/index.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {campusProfile,campusGroundHeight,worldV7} from '../src/campus-height.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';

for(const lite of [true,false])test('Closed DK 3 doorstep clears Red Bricks Avenue in both directions; lite='+lite,t=>{
 const scene=new T.Group(),colliders=[],surfaces=[];
 const a={lite,highRelief:true,dk6:true,d108:true,scene,present:new T.Group(),after:new T.Group(),
  block:(x,z,w,d,yaw=0,range={})=>colliders.push({x,z,w,d,yaw,...range}),
  support:s=>surfaces.push({...s,y:s.y+campusProfile(...(s.gradeAnchor??[s.x,s.z]))})};
 installTeachingCourts(T,a);
 gradeLegacyScene(T,{roots:[scene],grade:campusProfile,lite,makeGround:false});
 scene.updateMatrixWorld(true);
 const stone=scene.getObjectByName('DK 1–4 · lecture court / stone');
 assert(stone?.isMesh);
 const mover=createVerticalMover({field:createSupportField({ground:campusGroundHeight,surfaces}),colliders,world:worldV7});
 const avenue=createRoadIndex({recurve:true}).byId.get('red-bricks-avenue');
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,1.76);
 const X=-142.3794,Z=-22.44;
 const cast=(x,y,z)=>{ray.ray.origin.set(x,y+1.76,z);const hit=ray.intersectObject(stone,false)[0];return hit?hit.point.y-y:null;};
 // A removed doorstep or an open room is not a fix.
 const edge=cast(X,campusGroundHeight(X,-22.89),-22.89);
 assert.ok(!mover.place({},{x:X,z:-23.25,id:'ground'}));
 let samples=0;
 for(const lateral of [-.31,-.16,0,.16,.31])for(const dir of [-1,1]){
  const p={},z=Z+lateral;
  assert(mover.place(p,{x:X-2.05*dir,z,id:'ground'}));
  for(let i=0;i<=410;i++){
   const x=X+(i*.01-2.05)*dir;
   if(!lateral)assert(avenue.nearest([x,z]).distance<1e-6);
   mover.move(p,x-p.x,0);assert(Math.hypot(p.x-x,p.z-z)<1e-6&&p.supportId==='ground');
   const lift=cast(p.x,p.y,p.z);
   assert.ok(lift===null||lift<=.10,'DK 3 threshold intersects walking lane at '+[p.x,p.z,lift]);
   samples++;
  }
 }
 assert.ok(edge>.085&&edge<.14,'lost or raised DK 3 sill: '+edge);
 t.diagnostic(JSON.stringify({standingColumns:samples,porchAboveGrade:edge}));
});
