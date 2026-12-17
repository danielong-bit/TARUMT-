import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {roadWriter} from '../src/campus-packs/campus-road-geometry.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {createSurfaces} from '../src/campus-packs/campus-road-surfaces.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {campusProfile as grade} from '../src/campus-height.mjs';

const routes=createRoadIndex({recurve:true}),q=routes.byId.get('gate6-dropoff');
for(const lite of [true,false])test('Arena inner lane: solid graded kerb, dropped pedestrian mouth; lite='+lite,()=>{
 const scene=new T.Group(),w=roadWriter(T,{scene,lite,highRelief:true});
 createSurfaces(w,routes);w.finish();
 const stats=gradeLegacyScene(T,{roots:[scene],grade,makeGround:false,lite});
 assert.equal(stats.roads.capped,false);
 scene.updateMatrixWorld(true);
 const mesh=scene.getObjectByName('Campus streets / 0:0:0'),ray=new T.Raycaster();
 const at=(s,side,d)=>q.at(q.length-s,side*(q.half+d));
 const pt=([x,z],h)=>new T.Vector3(x,grade(x,z)+h,z);
 function wall(a,b,h){
  const from=pt(a,h),to=pt(b,h);ray.far=from.distanceTo(to);
  ray.set(from,to.sub(from).normalize());
  return ray.intersectObject(mesh,false).some(x=>Math.abs(x.face.normal.y)<.1);
 }
 function height([x,z]){
  ray.far=2;ray.set(pt([x,z],1),new T.Vector3(0,-1,0));
  return ray.intersectObject(mesh,false)[0]?.point.y-grade(x,z);
 }
 for(const side of [-1,1]){
  for(let i=0;i<=11;i++){
   const s=6.01+.50*i,p=d=>at(s,side,d);
   assert(height(p(.09))>.15,'missing rim '+[s,side]);
   assert(wall(p(-.115),p(.06),.11),'open lane side '+[s,side]);
   assert(wall(p(.31),p(.135),.145),'open back '+[s,side]);
   const bank=lite?.195:q.shoulder+.20;
   assert(wall(p(bank+.09),p(bank-.09),-.005),'open base '+[s,side]);
  }
  // The exposed end closes across the kerb width only. The crossing keeps
  // its previous grade, with no new wall or raised paving through the walk.
  assert(wall(at(5.65,side,.09),at(6,side,.09),.127),'open end '+side);
  for(const s of [1.6,1.9,2.2]){
   assert(height(at(s,side,.09))<.09,'raised mouth '+[s,side]);
   assert(!wall(at(s,side,-.15),at(s,side,.30),.11),'obstructed mouth '+[s,side]);
  }
 }
});

for(const lite of [true,false])test('Arena straight kerb alternates only on the fence side, lite='+lite,()=>{
 const scene=new T.Group(),w=roadWriter(T,{scene,lite,highRelief:true});
 createSurfaces(w,routes);w.finish();
 const stats=gradeLegacyScene(T,{roots:[scene],grade,makeGround:false,lite});scene.updateMatrixWorld(true);
 assert.equal(stats.roads.capped,false);
 const mesh=scene.getObjectByName('Campus streets / 0:0:0'),ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,3);
 function at(d,side){
  const [x,z]=q.at(q.length-d,side*(q.half+.082)),y=grade(x,z);
  ray.ray.origin.set(x,y+1,z);
  const hit=ray.intersectObject(mesh,false)[0];
  assert(hit&&hit.point.y-y>.13&&hit.point.y-y<.22,'kerb top does not meet expected grade');
  return mesh.geometry.attributes.color.getX(hit.face.a);
 }
 const samples=[6.57,8.03,9.48,10.95];
 assert.deepEqual(samples.map(d=>at(d,1)>.25),[false,true,false,true]);
 assert.deepEqual(samples.map(d=>at(d,-1)>.25),[false,false,false,false]);
});
