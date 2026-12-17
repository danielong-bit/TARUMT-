import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {createSurfaces} from '../src/campus-packs/campus-road-surfaces.mjs';
import {roadWriter} from '../src/campus-packs/campus-road-geometry.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {campusProfile as grade} from '../src/campus-height.mjs';

for(const lite of [true,false])test('Arena court descent has closed sides below the walk, not a crossbar; lite='+lite,()=>{
 const routes=createRoadIndex({recurve:true}),q=routes.byId.get('east-gate-volley');
 const scene=new T.Group(),w=roadWriter(T,{scene,lite,highRelief:true});
 createSurfaces(w,{...routes,lines:[q]});w.finish();
 gradeLegacyScene(T,{roots:[scene],grade,lite,makeGround:false});scene.updateMatrixWorld(true);
 const ray=new T.Raycaster(),hit=()=>ray.intersectObjects(scene.children,false);
 for(const side of [-1,1])for(let i=0;i<61;i++){
  const t=q.length-2.4-i*.20,[x,z]=q.at(t,side*q.half),[a,b]=q.dir(t);
  ray.ray.direction.set(-b*side,0,a*side);ray.far=.09;
  for(const depth of [-.035,.026]){
   ray.ray.origin.set(x+b*side*.05,grade(x,z)+depth,z-a*side*.05);
   assert(hit().some(h=>Math.abs(h.distance-.05)<.0001&&Math.abs(h.face.normal.y)<.001),'open side '+[x,z,depth]);
  }
 }
 const [x,z]=q.at(q.length),[a,b]=q.dir(q.length);
 ray.ray.origin.set(x+a*.05,grade(x,z)+.025,z+b*.05);
 ray.ray.direction.set(-a,0,-b);
 assert(!hit().some(h=>Math.abs(h.face.normal.y)<.001),'end cap across public footway');
});
