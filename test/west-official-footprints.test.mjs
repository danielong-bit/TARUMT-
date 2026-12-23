import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { teachingMap } from '../src/teaching-courts/index.mjs';
import { workshop } from '../src/teaching-courts/bay-kit.mjs';
import { installRedBricks } from '../src/teaching-courts/red-bricks.mjs';
import { redBricksFootprints } from '../src/teaching-courts/red-bricks-plan.mjs';
import { installLectureQuadrangle } from '../src/teaching-courts/lecture.mjs';
import { lectureFootprints } from '../src/teaching-courts/lecture-layout.mjs';
import { createRoadIndex } from '../src/campus-packs/campus-road-math.mjs';
import { WEST_CUT } from '../src/west-grade.mjs';
import { campusProfile } from '../src/campus-height.mjs';

const close=(a,b,t=.002)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b}`);
const model=()=>{const scene=new T.Group();return {scene,kit:workshop(T,{scene,present:new T.Group(),after:new T.Group(),block(){},lite:true})};};
test('8 DK atlas roofs match the built Three.js roof edges and the numbered rows on the supplied map',()=>{
 const {kit}=model();installLectureQuadrangle(kit,teachingMap);
 const {limits}=kit.finish(), specs=lectureFootprints(teachingMap);
 const by=id=>specs.find(r=>r.id===id);
 for(const [west,east] of [[6,7],[5,8],[2,3],[1,4]]){
  assert.ok(by(west).x<by(east).x);assert.ok(Math.abs(by(west).z-by(east).z)<1);
 }
 assert.ok(by(6).z<by(5).z&&by(5).z<by(2).z&&by(2).z<by(1).z);
 for(const r of specs){
  // Workshop omits thin decorative trim from occluder limits; lower roof slab matches
  // the outer edging with its known overhang in the actual built mesh.
  const dk2=r.id===2, low=limits.find(p=>Math.abs(p.x-r.x)<.001&&Math.abs(p.z-r.z)<.001&&Math.abs(p.w-(r.w-(dk2?.070:.098)))<.001&&Math.abs(p.d-(r.d-(dk2?.071:.084)))<.001);
  assert.ok(low,'no rendered structural roof under '+r.label);
 }
});
test('Block G has a west cross-wing, grounded, outside existing paths / sunken garden and away from both dining entrances',()=>{
 const {scene,kit}=model(),origin=teachingMap(182,606);installRedBricks(kit,origin);
 const {solids}=kit.finish(),[hall,wing]=redBricksFootprints(teachingMap);
 close(wing.x+wing.w/2,hall.x-hall.w/2);
 close(wing.w/hall.w,(150.2-123.5)/(197.4-150.2));close(wing.d/hall.d,(596-559.2)/(618.1-535.9));
 assert.ok(wing.z-wing.d/2>hall.z-hall.d/2 && wing.z+wing.d/2<hall.z+hall.d/2);
 scene.updateMatrixWorld(true);
 const hits=new T.Raycaster(new T.Vector3(wing.x,15,wing.z),new T.Vector3(0,-1,0)).intersectObjects(scene.children,true);
 assert.ok(hits[0]);close(hits[0].point.y,3.725);
 assert.ok(solids.some(b=>Math.abs(b.x-wing.x)<.75 && b.w>wing.w-.5 && b.d>wing.d-.5));
 for(const sign of [-1,1]) assert.ok(!solids.some(b=>Math.abs(hall.x-b.x)<b.w/2 && Math.abs(hall.z+sign*13-b.z)<b.d/2));
 const top=wing.z-wing.d/2, bottom=wing.z+wing.d/2;
 assert.ok(bottom<WEST_CUT.z-WEST_CUT.d/2);
 for(const recurve of [false,true]){
  const roads=createRoadIndex({recurve});
  for(let a=0;a<=16;a++)for(let b=0;b<=20;b++){
   const x=wing.x+(a/16-.5)*wing.w,z=top+b/20*(bottom-top);
   assert.ok(!roads.near([x,z],2),'no road/path within 2 world units');
   assert.ok(campusProfile(x,z)>campusProfile(...origin)-.58,'foundation must reach grade');
  }
 }
});
