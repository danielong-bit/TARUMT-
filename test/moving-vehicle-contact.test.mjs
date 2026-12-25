import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {traffic,trafficRoutes} from '../src/traffic.mjs';
import {campusPlan} from '../src/overview/plan.mjs';
import {campusProfile} from '../src/campus-height.mjs';
import {campusBusPose,busCircuitLength} from '../src/life-campus-bus.mjs';
import {vehiclePavement} from '../src/vehicle-pavement.mjs';

test('all four emitted moving car tyres independently contact a warped road without hovering or sinking',()=>{
 const road=(x,z)=>.023*x+.016*z+.055*Math.sin(x*.7)*Math.cos(z*.6),scene=new T.Scene();
 const update=traffic(T,scene,campusPlan({walking:true}).roads,road,false,false),v=new T.Vector3(),matrix=new T.Matrix4();
 for(const t of [0,3.7,9.2]){
  update(t);
  for(const mesh of scene.children){
   const g=mesh.geometry,points=g.userData.tyreContacts,offsets=g.getAttribute('tyreLift');
   assert.equal(points?.length,4,'per-wheel contact points');assert(offsets?.isInstancedBufferAttribute);
   for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix);
    for(let wheel=0;wheel<4;wheel++){
     let low=Infinity;for(const p of points[wheel]){
      v.set(p[0],p[1]+offsets.array[i*4+wheel],p[2]).applyMatrix4(matrix);
      low=Math.min(low,v.y-road(v.x,v.z));
     }
     assert(Math.abs(low)<.0005,`wheel ${wheel} gap ${low}`);
    }
   }
  }
 }
});
test('bus stop carriageway meets the existing level bay with no transverse slope',()=>{
 for(const z of [66,72,79,90,96]){
  const samples=[-86.2,-84.4,-82.5,-80.65].map(x=>campusProfile(x,z));
  assert(Math.max(...samples)-Math.min(...samples)<.025,JSON.stringify({z,samples}));
  assert(Math.abs(samples[1]+2.56)<.025);
 }
});
test('steep southern shuttle return and east public street have a smooth cross-section',()=>{
 const {line}=trafficRoutes(campusPlan({walking:true}).roads,false)[0];
 for(const q of [campusBusPose(138),line.at(534.5)]){
  const y1=campusProfile(q.x+q.dz*.9,q.z-q.dx*.9),y2=campusProfile(q.x-q.dz*.9,q.z+q.dx*.9);
  assert(Math.abs(y1-y2)<.12,`cross slope ${y1-y2} at ${q.x},${q.z}`);
 }
});
test('rendered Gate 2 interlocking vehicle apron is a valid tyre surface, not bare DEM',()=>{
 const scene=new T.Scene(),m=new T.Mesh(new T.PlaneGeometry(4,4),new T.MeshBasicMaterial());m.name='Gate 2 / grade-following interlocking apron';m.rotation.x=-Math.PI/2;m.position.y=.134;scene.add(m);
 const p=vehiclePavement(T,scene,{west:-3,east:3,north:-3,south:3});assert(Math.abs(p(0,0,0)-.134)<.00001);
});
test('shuttle and public traffic centerline grade has no artificial sharp step between half-metre samples',()=>{
 const publicLoop=trafficRoutes(campusPlan({walking:true}).roads,false)[0].line;
 for(const [name,length,pose] of [['coach',busCircuitLength,campusBusPose],['public traffic',publicLoop.length,s=>publicLoop.at(s)]]){
  for(let s=.5;s<length-.5;s+=.5){
   const [a,b,c]=[s-.5,s,s+.5].map(d=>{const q=pose(d);return campusProfile(q.x,q.z);});
   assert(Math.abs(c-a)<.19,`${name} excessive one-metre grade ${s}`);
   assert(Math.abs(a+c-2*b)<.03,`${name} abrupt half-metre grade step ${s}`);
  }
 }
});
