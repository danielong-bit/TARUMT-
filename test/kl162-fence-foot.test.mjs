import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildGateBusStop} from '../src/gate-bus-stop.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {campusProfile,groundGradeRefinements} from '../src/campus-height.mjs';
import {gradeLegacyScene,makeCampusGround} from '../src/grade-scene.mjs';

const q=createRoadIndex({recurve:true}).byId.get('malinja-bend');
for(const lite of [true,false])test('KL162 fence posts meet the visible soil, not an elevated apron; lite='+lite,()=>{
 const scene=new T.Group(),present=new T.Group(),after=new T.Group();
 buildGateBusStop(T,{scene,present,after,block(){}},q);
 gradeLegacyScene(T,{roots:[scene,present,after],grade:campusProfile,lite,makeGround:false});
 scene.updateMatrixWorld(true);
 const footway=scene.getObjectByName('Gate 1 / KL162 footway and waiting apron');
 const material=new T.MeshBasicMaterial({side:T.DoubleSide});
 const ground=makeCampusGround(T,campusProfile,{step:lite?5:3.5,refineRects:groundGradeRefinements,material});
 const posts=scene.children.filter(o=>o.material?.name==='KL162 pale galvanized fence'&&o.scale.y>1);
 assert.equal(posts.length,5);
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,2);
 for(const post of posts){
  // This remains the same fence and rail height, not a change to its footprint.
  assert.ok(Math.abs(post.position.y+post.scale.y*.5-(campusProfile(post.position.x,post.position.z)+1.28))<1e-6);
  for(const u of [-.5,0,.5])for(const v of [-.5,0,.5]){
   const tip=post.localToWorld(new T.Vector3(u,-.5,v));
   ray.ray.origin.copy(tip);ray.ray.origin.y+=.75;
   assert.equal(ray.intersectObject(footway,false).length,0,'posts are not on the apron');
   const soil=ray.intersectObject(ground,false)[0];
   assert.ok(soil&&soil.point.y-tip.y>=.012,'KL162 fence post floats above rendered soil: '+tip.toArray());
  }
 }
});
