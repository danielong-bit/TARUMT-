import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from 'three';
import {tourPose} from '../src/arena-tour.mjs';
import {campusCameraFov} from '../src/camera-view.mjs';
import {gateCenter} from '../src/gate-alignment.mjs';

const roof=21.31735461596404,width=1000,height=625;
function shot(seconds){
 const v=tourPose(seconds,roof,0);
 const c=new PerspectiveCamera(campusCameraFov(width,height),width/height,.065,1250);
 c.position.set(v.x,v.y+1.68,v.z);
 c.rotation.set(v.pitch,v.yaw,v.roll,'YXZ');c.updateMatrixWorld(true);
 return (x,y,z)=>new Vector3(x,y,z).project(c);
}
const inFrame=p=>p.z>0&&p.z<1&&Math.abs(p.x)<.96&&Math.abs(p.y)<.96;
test('Skyfield opening frames the actual timer pavilion and stand on opposite thirds, with red lanes in front',()=>{
 const frame=shot(0);
 const pavilion=frame(0,roof+2.3,-23.47),stand=frame(20.36,roof+5.5,-3),lane=frame(-15.7,roof,-2);
 assert(inFrame(pavilion)&&pavilion.x<-.23);
 assert(inFrame(stand)&&stand.x>.23);
 assert(inFrame(lane)&&lane.y<-.16);
});
test('reverse reveal keeps a recognizable Arena subject in frame continuously until the gate handoff',()=>{
 // These coordinates are in the built campus, not geographic predictions:
 // south gallery (arena.mjs), roof fascia (arena-2026.mjs), entrance wordmark.
 for(let q=100;q<=160;q++){
  const frame=shot(q/10);
  const pts=[frame(20.36,roof+5.5,-3),frame(8.2,17,38),frame(8.23,2,43.39)];
  assert(pts.some(p=>inFrame(p)&&Math.abs(p.x)<.63&&Math.abs(p.y)<.83),'lost Arena at '+q/10+'s');
  if(q>=120)assert(inFrame(pts[1])&&Math.abs(pts[1].x)<.40&&Math.abs(pts[1].y)<.36,'missed planted gallery at '+q/10+'s');
 }
});
test('Gate 1 canopy is in frame before descent and booth remains in frame at touchdown',()=>{
 assert(inFrame(shot(19.8)(gateCenter[0],6.1,gateCenter[1])));
 assert(inFrame(shot(27)(gateCenter[0],2.6,gateCenter[1])));
});
