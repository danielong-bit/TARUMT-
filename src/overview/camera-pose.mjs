import {campusProfile as ground} from '../campus-height.mjs';
import {campusCameraFov} from '../camera-view.mjs';
import {gateEntranceSpawn,gateEntranceYaw} from '../gate-alignment.mjs';
import {approachFrame} from './handoff.mjs';

export const diveDuration=1600;
export const overviewFov=34;

// If the lighting or viewport changed after the Gate 1 warm-up, reserve
// the final descent until the walking loop can actually submit a frame.
export function approachProgress(transition,now,canLand){
 // Don't count an interrupted render loop or a GPU handoff as visible flight.
 if(transition.lastDraw!=null){
  transition.start+=Math.max(0,now-transition.lastDraw-100);
  transition.lastDraw=now;
 }
 const elapsed=(now-transition.start)/transition.duration;
 if(canLand&&!canLand()&&elapsed>.42){
  // A cold build may take several seconds. Keep descending at a diminishing
  // rate instead of reaching a visually stationary pose after two seconds.
  const remaining=elapsed-.42;
  const u=.42+.46*remaining/(remaining+.46);
  transition.delay=elapsed-u;
  return u;
 }
 return Math.max(0,Math.min(1,elapsed-(transition.delay??0)));
}
export function diveLens(u,w,h,touch){
 const lens=campusCameraFov(w,h,{touch}),t=Math.min(1,u/.8);
 return overviewFov+(lens-overviewFov)*t*t*(3-2*t)+4*Math.sin(Math.PI*u)**2;
}

// Reconstruct the orbit target from the walking eye. Aiming at the gate's
// map label instead would leave the final frame several metres off the road.
export function diveTarget(origin,point,heading,spawn){
 const target=approachFrame(origin,point,heading);
 if(point.arrival!=='gate-1')return target;
 const {x:sx,z:sz,pitch,yaw}=spawn??{x:gateEntranceSpawn[0],z:gateEntranceSpawn[1],pitch:.058,yaw:gateEntranceYaw};
 const d=27,t=-pitch,r=d*Math.cos(t),x=sx-r*Math.sin(yaw),z=sz-r*Math.cos(yaw);
 const a=origin.a+Math.atan2(Math.sin(yaw-origin.a),Math.cos(yaw-origin.a));
 return {x,z,d,t,a,height:ground(sx,sz)+1.68-ground(x,z)-d*Math.sin(t)};
}

export function placeCamera(pose,flat,perspective,ortho,model,half){
 let camera;
  const {x,z,d,a,t}=pose,aspect=innerWidth/innerHeight,y=ground(x,z)+(pose.height??5);
  if(flat){
   camera=ortho;Object.assign(camera,{left:-d*half*aspect,right:d*half*aspect,top:d*half,bottom:-d*half});
   camera.position.set(x,y+d,z);camera.up.set(Math.sin(a),0,-Math.cos(a));
  }else{
   camera=perspective;camera.aspect=aspect;const r=d*Math.cos(t);
   camera.position.set(x+r*Math.sin(a),y+d*Math.sin(t),z+r*Math.cos(a));
  }
  camera.far=Math.max(3000,d+1000);camera.near=Math.max(.4,d/340);
  camera.lookAt(x,y,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  const clear=1-model.haze,fog=model.scene.fog;
  fog.near=d*(.52+.49*clear);fog.far=Math.max(d*(1.31+.54*clear),d+78);
  if(model.night&&!flat&&model.haze<.9){fog.near=Math.max(32,d*.85);fog.far=Math.max(fog.far,d+450-270*model.haze);}
  if(!flat&&t<.42&&model.haze<.6&&!model.night)fog.far=Math.max(fog.far,d+335-220*model.haze);
  model.boundary.resize(d,innerHeight);
 return camera;
}
