import {Vector3,Quaternion,MathUtils} from 'three';
import {CharacterAdapter} from './characterAdapter.mjs';

// Temporarily use the main graded render for the selfie, including live NPCs,
// weather and lighting. Movement, raycasts and audio retain the walk camera.
export function selfieRig(scene,camera,state){
 const actors=new Map(),eye=new Vector3(),saved=new Quaternion(),focus=new Vector3();
 let active,azimuth=0,elevation=.12;
 function begin(dt){
  const p=state.player;
  let actor=actors.get(p.outfit);
  if(!actor){
   actor=new CharacterAdapter({role:p.outfit});
   actor.root.name='Selfie · '+p.outfit;
   actors.set(p.outfit,actor);scene.add(actor.root);
  }
  eye.copy(camera.position);saved.copy(camera.quaternion);
  const yaw=camera.rotation.y;
  actor.root.position.set(p.x,p.y,p.z);
  actor.root.rotation.y=yaw+Math.PI;
  actor.root.visible=true;active=actor;
  actor.update(dt,p.speed,-azimuth*.5);
  const arm=actor.animation.bones.get('rightarm');
  // Keep the phone-side hand below the crop even during a side-on selfie.
  if(arm)arm.rotation.set(-1.32-elevation,azimuth-.16,0,'YXZ');
  const elbow=actor.animation.bones.get('rightforearm');
  if(elbow)elbow.rotation.x=-.14;
  focus.set(p.x,p.y+1.53,p.z);
  const range=1.02*Math.cos(elevation);
  camera.position.set(-Math.sin(yaw+azimuth)*range,1.02*Math.sin(elevation),-Math.cos(yaw+azimuth)*range).add(focus);
  camera.lookAt(focus);camera.updateMatrixWorld(true);
 }
 function end(){
  if(!active)return;
  active.root.visible=false;active=null;
  camera.position.copy(eye);camera.quaternion.copy(saved);camera.updateMatrixWorld(true);
 }
 return {begin,end,
  orbit(dx,dy){
   azimuth=MathUtils.clamp(azimuth-dx*.005,-1.13,1.13);
   elevation=MathUtils.clamp(elevation+dy*.004,-.35,.85);
  },
  reset(){azimuth=0;elevation=.12;},
  dispose(){end();for(const actor of actors.values())actor.dispose();actors.clear();}
 };
}
