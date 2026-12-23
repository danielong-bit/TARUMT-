import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {installStudentHostel,HOSTEL_ENTRY} from '../src/campus-packs/hostel.mjs';
import {clearPath,walkBack,manifest} from '../scripts/gate-transits.mjs';
import {openAt} from '../src/motion.mjs';

const approach=manifest.walks.find(route=>route.id==='gate-qr-residence').points.slice(-4);
for(const lite of [false,true]){
 test('Gate 5 parcel kiosk remains solid beside the marked hostel approach ('+(lite?'lite':'full')+')',()=>{
  const colliders=[],scene=new THREE.Scene();
  installStudentHostel(THREE,{scene,lite,block:(x,z,w,d,yaw=0)=>colliders.push({x,z,w,d,yaw})});
  const [kx,kz]=HOSTEL_ENTRY.parcelKiosk,kiosk=colliders.find(b=>b.x===kx&&b.z===kz);
  assert(kiosk && !openAt(kx,kz,colliders),'the retained parcel kiosk must actually block the player');
  const mesh=scene.getObjectByName('Campus / student hostel masonry'),matrix=new THREE.Matrix4();
  assert(Array.from({length:mesh.count},(_,i)=>{mesh.getMatrixAt(i,matrix); const e=matrix.elements;
   return Math.abs(e[12]-kx)<.001 && Math.abs(e[14]-kz)<.001 && Math.abs(e[0]-kiosk.w)<.001 && Math.abs(e[10]-kiosk.d)<.001;
  }).some(Boolean),'the visible kiosk plinth must stay aligned with its solid');
  for(const offset of [-.4,0,.4]){
   const route=approach.map(([x,z])=>[x,z+offset]), result=clearPath(route,colliders);
   assert(result.pass,JSON.stringify(result));
   const walk=walkBack(route,colliders);
   assert(walk.pass,JSON.stringify(walk));
  }
 });
}
