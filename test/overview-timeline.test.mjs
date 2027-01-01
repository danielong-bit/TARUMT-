import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {timeWave,waveSeconds} from '../src/overview/time-wave.mjs';
import {historicSite} from '../src/overview/arena-history.mjs';
import {campusPlan} from '../src/overview/plan.mjs';
import {distanceToLine} from '../src/overview/perimeter.mjs';
import {campusBusPose,busCircuitLength} from '../src/coach-route.mjs';
import {shuttleLoop,shuttleDistance,shuttlePeriod} from '../src/overview/shuttle-loop.mjs';

test('a map wave changes only the two requested stages and completes on the display clock',()=>{
 const wave=timeWave(T,[-19,53]);
 const phases=[0,1,2].map(i=>{
  const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial());
  wave.stage(mesh,i);return mesh;
 });
 const visible=()=>phases.map(m=>m.visible);
 assert.deepEqual(visible(),[false,false,true]);
 wave.change(0,0);
 assert.deepEqual(visible(),[true,false,true]);
 let radius=-Infinity;
 for(let frame=0;frame<72;frame++){
  wave.tick(frame/60);
  assert.ok(wave.front.z>radius);radius=wave.front.z;
  assert.equal(wave.front.w,1);
 }
 assert.ok(radius>480);
 wave.tick(waveSeconds);
 assert.deepEqual(visible(),[true,false,false]);
 assert.equal(wave.front.w,0);
 wave.change(1,2);
 wave.change(2,2.1);
 wave.tick(3.21);
 assert.deepEqual(visible(),[false,true,true]);
 wave.tick(4.42);
 assert.deepEqual(visible(),[false,false,true]);
 wave.change(1,5);
 wave.change(0,5.1,true);
 wave.tick(7);
 assert.equal(wave.selected,0);
 assert.equal(wave.front.w,0);
 assert.deepEqual(visible(),[true,false,false]);
});

test('the two illustration stages have distinct ground and structures at the Arena',()=>{
 const [field,site]=[0,1].map(historicSite);
 for(const rows of [field,site])for(const [x,y,z,w,h,d] of rows){
  assert.ok([x,y,z,w,h,d].every(Number.isFinite));
  assert.ok(Math.hypot(x,z)<52&&w>0&&h>0&&d>0);
 }
 assert.ok(Math.max(...field.map(r=>r[1]))<6);
 assert.ok(Math.max(...site.map(r=>r[1]))>24);
});

test('three shuttles share one draw, stop at two bays, stay on asphalt and keep their spacing',()=>{
 const scene=new T.Scene(),update=shuttleLoop(T,scene,()=>2);
 const fleet=scene.children[0];
 assert.equal(scene.children.length,1);assert.ok(fleet.isInstancedMesh);assert.equal(fleet.count,3);
 const roads=campusPlan().roads.filter(r=>r[0]==='road');
 const matrix=new T.Matrix4(),p=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
 const coord=(i,v)=>{fleet.getMatrixAt(i,matrix);return v.setFromMatrixPosition(matrix);};
 let stopped=0,prior=-1;
 for(let i=0;i<shuttlePeriod*20;i++){
  const t=i/20;update(t);
  const s=shuttleDistance(t);
  assert.ok(s>=prior&&s<busCircuitLength);
  if(s===prior)stopped++;prior=s;
  coord(0,p);coord(1,a);coord(2,b);
  assert.ok(Math.min(p.distanceTo(a),p.distanceTo(b),a.distanceTo(b))>9);
  const {x,z,dx,dz}=campusBusPose(s);
  assert.ok(Math.hypot(x-p.x,z-p.z)<.001);
  // The two turns straddle the adjoining bus-loop and CITC road polygons.
  // Test each tyre on the union of the roads, including its outer tread.
  for(const u of [-1.192,1.192])for(const v of [-2.08,2.08]){
   const X=x+dz*u+dx*v,Z=z-dx*u+dz*v;
   assert.ok(roads.some(([,pts,width])=>distanceToLine(X,Z,pts)<width/2));
  }
 }
 assert.ok(Math.abs(stopped/20-5)<.11);
 assert.equal(shuttleDistance(shuttlePeriod),0);
 assert.ok(busCircuitLength-shuttleDistance(shuttlePeriod-.01)<.001);
});
