import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {vehicleSpaceFixture} from '../scripts/qa/vehicle-space-fixture.mjs';
import {groundedCompact} from '../src/campus-packs/parked-compact-pose.mjs';

test('Gate 2 pull-out spacing and recessed layover coach remain clear in both eras',t=>{
 const {blocks,scene,present,after}=vehicleSpaceFixture(true);
 const cars=blocks.filter(b=>b.group==='Gate2-streetview');assert.equal(cars.length,13);
 const [sedan,hatch]=cars,axis=[Math.sin(sedan.yaw),Math.cos(sedan.yaw)];
 function projected(v,variant){
  let min=Infinity,max=-Infinity,count=0;
  groundedCompact({face(points,_,mode){if(mode===0)return;for(const [x,,z] of points){
   const k=x*axis[0]+z*axis[1];min=Math.min(min,k);max=Math.max(max,k);count++;
  }}},null,v.x,v.z,v.yaw,variant,0,()=>0);
  assert(count>1600);return [min,max];
 }
 const [a,b]=[projected(sedan,1),projected(hatch,0)];
 const separation=Math.max(a[0]-b[1],b[0]-a[1]);
 assert(separation>2.15 && separation<2.25,'bumper spacing is '+separation+' m');
 for(const era of [present,after]){
  const under=era.getObjectByName('Bay coach / recessed underframe');assert(under);
  const bounds=new T.Box3().setFromObject(under),size=bounds.getSize(new T.Vector3());
  assert(Math.abs(size.x-1.32)<1e-5&&Math.abs(size.z-6.18)<1e-5&&Math.abs(bounds.min.y-.438)<1e-6);
  assert.equal(under.receiveShadow,false);
  const wheels=era.children.filter(o=>o.geometry?.type==='CylinderGeometry'&&Math.abs(o.geometry.parameters.radiusTop-.43)<1e-5&&Math.abs(o.position.x+81.66)<1.6&&Math.abs(o.position.z-91.4)<3.2);
  assert.equal(wheels.length,4);
  for(const wheel of wheels){const extent=new T.Box3().setFromObject(wheel);assert(extent.min.y<.09);assert(extent.max.x<bounds.min.x-.35||extent.min.x>bounds.max.x+.35);}
 }
 const decals=[...scene.children,...after.children].filter(o=>o.name.startsWith('Campus streets / BayCoach@'));
 assert(decals.length>1);assert(decals.every(o=>!o.receiveShadow&&o.castShadow));
 assert(scene.children.some(o=>o.name.startsWith('Campus streets / ')&&o.receiveShadow));
 t.diagnostic('Gate 2 rendered bumper gap: '+separation.toFixed(6)+' m; coach underframe 1.32 × 6.18 m, underside 0.438 m; four unchanged tyres per era.');
});
