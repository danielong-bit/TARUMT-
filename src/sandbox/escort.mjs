import {Vector3,Quaternion,Object3D,MathUtils} from 'three';
import {gateAngle} from '../gate-alignment.mjs';
import {gateU,gateV,atGate} from './checkpoint.mjs';
const ease=(v,a,b)=>MathUtils.smoothstep(v,a,b);
const duration=3.85;
export function escort(guard,avatar,field){
 const start=new Vector3(),eye=new Vector3(),aim=new Vector3(),end=new Vector3();
 const q=new Quaternion(),rig=new Object3D();
 let elapsed=0,side,startV,startU,lastYaw;
 const person=avatar.root,actor=guard.root;
 const hand=new Vector3(),grip=new Vector3();
 function attach(){
  if(!avatar.sockets.left||!guard.sockets.right)return;
  avatar.sockets.left.getWorldPosition(hand);
  guard.sockets.right.getWorldPosition(grip);
  const delta=grip.sub(hand);
  // Limit vertical correction for replacement rigs with shorter arms.
  delta.y=MathUtils.clamp(delta.y,-.055,.085);
  person.position.add(delta.clampLength(0,.42));
 }
 function begin(p,camera,lane){
  elapsed=0;side=lane;
  start.copy(camera.position);q.copy(camera.quaternion);
  startV=gateV(p);startU=gateU(p);lastYaw=actor.rotation.y;
  person.visible=true;avatar.play('Dragged',true);
  guard.play('Drag',true);
  const outside=atGate(side*4.7,8.45);
  end.set(outside.x,(field.at(outside.x,outside.z).find(f=>f.id==='ground')?.y??0)+1.68,outside.z);
 }
 function pose(t){
  const progress=ease(t,.22,3.32),v=startV+(7.24-startV)*progress;
  const u=MathUtils.lerp(startU,side*4.65,ease(progress,0,.4));
  const lane=side*Math.max(3.6,Math.abs(u));
  const a=atGate(lane,v);
  const floor=field.at(a.x,a.z).find(f=>f.id==='ground');
  actor.position.set(a.x,(floor?.y??0)+.09,a.z);
  const turn=gateAngle-lastYaw;
  actor.rotation.y=lastYaw+Math.atan2(Math.sin(turn),Math.cos(turn))*ease(t,0,.42);
  // Anchor the seated student at the guard's trailing right hand.
  person.position.set(-.74,-.545+.022*Math.sin(t*18),-.64).applyAxisAngle(Object3D.DEFAULT_UP,actor.rotation.y).add(actor.position);
  person.rotation.y=actor.rotation.y+.14;
 }
 function step(dt,camera,skip){
  elapsed=skip?duration:elapsed+dt;
  const t=elapsed;
  pose(t);
  const out=ease(t,.02,.63),back=ease(t,3.16,duration);
  const distance=camera.aspect<.88?4.1:3.25;
  eye.set(side*.76,1.44,distance).applyAxisAngle(Object3D.DEFAULT_UP,gateAngle).add(actor.position);
  aim.copy(actor.position).lerp(person.position,.45);aim.y=actor.position.y+.91;
  // Object3D looks along +Z. Reverse its direction for a camera.
  rig.position.copy(aim);rig.lookAt(eye);
  camera.position.copy(start).lerp(eye,out).lerp(end,back);
  camera.quaternion.copy(q).slerp(rig.quaternion,out);
  rig.rotation.set(-.04,gateAngle,0,'YXZ');
  camera.quaternion.slerp(rig.quaternion,back);
  person.visible=t>.18&&back<.53;
  avatar.update(dt);
  if(person.visible)attach();
  return t>=duration;
 }
 return {begin,step,attach,get time(){return elapsed;},pose};
}
