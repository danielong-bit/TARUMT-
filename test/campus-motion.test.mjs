import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {densityAt,klHour,onCampus} from '../src/student-flow.mjs';
import {campusPlan} from '../src/overview/plan.mjs';
import {campusFrame} from '../src/overview/framing.mjs';
import {perimeter,distanceToLine} from '../src/overview/perimeter.mjs';
import {campusProfile} from '../src/campus-height.mjs';
import {traffic,trafficRoutes} from '../src/traffic.mjs';
import {walkers} from '../src/overview/walkers.mjs';

test('Whole-campus framing includes the perimeter on desktop, tablet and phone',()=>{
 for(const [w,h] of [[1100,696],[1440,900],[768,1024],[390,844],[844,390]]){
  const {x,z,a,t,d,height}=campusFrame(w,h);
  const cam=new T.PerspectiveCamera(34,w/h,.4,5000),y=campusProfile(x,z)+height;
  cam.position.set(x+Math.sin(a)*Math.cos(t)*d,y+Math.sin(t)*d,z+Math.cos(a)*Math.cos(t)*d);
  cam.lookAt(x,y,z);cam.updateMatrixWorld();
  for(const [px,pz] of perimeter){
   const v=new T.Vector3(px,campusProfile(px,pz),pz).project(cam);
   assert(Math.abs(v.x)<.96&&Math.abs(v.y)<.87,w+' x '+h+' misses '+px+','+pz);
  }
 }
});

test('KL time, commuter peaks, evening sports and lunch crowd',()=>{
 assert.equal(klHour(Date.UTC(2026,3,11,16,7)),0);
 assert.equal(klHour(Date.UTC(2026,3,11,4,39)),12.5);
 assert(densityAt(7.5,'Gate 1')>densityAt(7.5,'Library'));
 assert(densityAt(12,'Yum Yum')>densityAt(12,'Gate 1'));
 assert(densityAt(18.75,'Arena')>densityAt(18.75,'Library'));
 assert(densityAt(12)>densityAt(15)&&densityAt(17)>densityAt(15));
 assert.equal(densityAt(24),densityAt(0));
 const count=h=>Array.from({length:100},(_,i)=>onCampus(h,i,'walk')).filter(Boolean).length;
 assert(count(8)>90&&count(18.75)>45&&count(2)<10);
});

test('Both traffic circuits stay on the road, including the return turns',()=>{
 const {roads}=campusPlan(),motor=roads.filter(r=>r[0]==='road');
 const routes=trafficRoutes(roads,true);
 assert.equal(routes.length,2);
 for(const {line} of routes){
  const start=line.at(0),end=line.at(line.length);
  assert(Math.hypot(start.x-end.x,start.z-end.z)<.02);
  for(let s=0;s<line.length;s+=.8){
   const {x,z}=line.at(s);
   assert(motor.some(([,pts,width])=>distanceToLine(x,z,pts)<width/2-.55),'off road at '+x+','+z);
  }
 }
});

test('Cars and students move, and fewer walkers appear at night',()=>{
 const scene=new T.Scene(),level=()=>0;
 const drive=traffic(T,scene,campusPlan().roads,level,true,false);
 drive(0);
 const start=scene.children.map(m=>m.instanceMatrix.array.slice());
 drive(1);
 scene.children.forEach((m,i)=>{
  assert(m.instanceMatrix.array.every(Number.isFinite));
  for(let j=0;j<m.count;j++){
   const k=16*j+12;
   assert(Math.hypot(start[i][k]-m.instanceMatrix.array[k],start[i][k+2]-m.instanceMatrix.array[k+2])>1);
  }
 });
 const cam=new T.OrthographicCamera(-500,500,500,-500,.1,2000);
 cam.position.set(0,800,1);cam.lookAt(0,0,0);cam.updateMatrixWorld();
 const students=walkers(T,scene,level,{},false);
 students.update(0,cam,8);
 const people=scene.children.at(-1),n=people.count,poses=people.instanceMatrix.array.slice();
 const colors=people.instanceColor.array.slice(),version=people.instanceColor.version;
 students.update(1,cam,8);
 assert.notDeepEqual(people.instanceMatrix.array,poses);
 assert.equal(people.instanceColor.version,version,'unchanged roster keeps the previous colour buffer');
 students.update(1,cam,1);
 assert(people.count>0&&people.count<n*.15);
 assert.deepEqual(people.instanceMatrix.updateRanges,[{start:0,count:people.count*16}]);
 assert.ok(people.instanceColor.version>version);
 students.update(2,cam,8);
 assert.equal(people.count,n);
 assert.deepEqual(people.instanceColor.array,colors,'restore the original outfits after compacting the night roster');
});

test('Opening weather leaves Afterglow alone until an explicit time choice',async()=>{
 const {weatherPanel}=await import('../src/overview/weather.mjs');
 const input={},nodes={},env={hour:15,weather:'clear',sync:false,manual:false};
 const el=id=>nodes[id]??={setAttribute(){},parentElement:{dataset:{}}};
 const clock=el('clock');
 const close=weatherPanel({env,el,light(){},camera:{overlay(){}},
  panel:()=>({querySelector:s=>s==='input'?input:clock})});
 try{
  assert.equal(env.manual,false);
  // Noon was intentionally removed; the three visible choices are Day,
  // Afterglow and Night. Exercise the real third control, not stale t3.
  assert.equal(el('t3').onclick,undefined);
  el('t2').onclick();
  assert.equal(env.manual,true);assert.equal(env.hour,21);
  el('sync').checked=true;el('sync').onchange();
  assert.equal(env.sync,true);assert.equal(env.hour,klHour());
  input.value=50;input.oninput();
  assert.equal(env.sync,false);assert.equal(env.hour,12.5);
  assert.equal(clock.textContent,'12:30');
 }finally{close();}
});

test('Road traffic yields in the player lane while other cars move',()=>{
 const scene=new T.Scene(),update=traffic(T,scene,campusPlan({walking:true}).roads,()=>0,false,false);
 const {line,spacing}=trafficRoutes(campusPlan({walking:true}).roads,false)[0];
 const first=line.length*.26/Math.floor(line.length/spacing);
 const player={...line.at(first+5.2),y:0};
 const positions=()=>scene.children.flatMap(mesh=>Array.from({length:mesh.count},(_,i)=>{
  const a=mesh.instanceMatrix.array;return [a[i*16+12],a[i*16+14]];
 }));
 update(0,player);
 const before=positions();
 for(let i=1;i<=40;i++)update(i*.05,player);
 const after=positions();
 assert(Math.hypot(after[0][0]-player.x,after[0][1]-player.z)>3.5);
 assert(after.slice(1).some(([x,z],i)=>before[i+1]&&Math.hypot(x-before[i+1][0],z-before[i+1][1])>8));
});

test('Gate 1 has an open arrival lane between the cones and guard booth',async()=>{
 const {openArrivalLane}=await import('../src/overview/frontage.mjs');
 const {readFile}=await import('node:fs/promises');
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
 const file=await readFile(new URL('../src/assets/gate1-blender.glb',import.meta.url));
 const {scene}=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'');
 openArrivalLane(T,scene);
 const v=new T.Vector3();
 let count=0;
 scene.traverse(m=>{
  if(!m.isMesh)return;
  const p=m.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);
   if(m.name.includes('Traffic_cone'))count++;
   if(v.y<1.8&&v.z>.5&&v.z<5)assert(Math.abs(v.x+4.04)>.96,m.name+' obstructs traffic');
  }
 });
 assert(count>0);
});
