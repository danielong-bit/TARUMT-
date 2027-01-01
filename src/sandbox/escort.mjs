import {Vector3,Quaternion,Object3D,MathUtils} from 'three';
import {gateAngle} from '../gate-alignment.mjs';
import {gateU,gateV,atGate} from './checkpoint.mjs';
const ease=(v,a,b)=>MathUtils.smoothstep(v,a,b);
export const dragDuration=3.72;

// Sample the return lane once at capture. Camera, guard and student share
// the same interpolation, independent of chase steering and collision ticks.
export function escortPath(p,side,field){
 const v= MathUtils.clamp(gateV(p),-34,4.5);
 const u= MathUtils.clamp(side*gateU(p),3.85,6.15);
 const points=[];
 const count=Math.ceil((7.24-v)*2);
 for(let i=0;i<=count;i++){
  const f=i/count;
  const a=atGate(side*MathUtils.lerp(u,4.65,ease(f,0,.38)),MathUtils.lerp(v,7.24,f));
  const y=field.at(a.x,a.z).find(s=>s.id==='ground')?.y??p.y;
  points.push(new Vector3(a.x,y+.09,a.z));
 }
 return (progress,out)=>{
  const n=progress*count,i=Math.min(count-1,Math.floor(n));
  return out.lerpVectors(points[i],points[i+1],n-i);
 };
}
export function escort(guard,avatar,field,now=()=>performance.now()){
 const start=new Vector3(),eye=new Vector3(),aim=new Vector3(),end=new Vector3();
 const q=new Quaternion(),rig=new Object3D();
 let elapsed=0,started,path,lastYaw,side;
 const person=avatar.root,actor=guard.root;
 const hand=new Vector3(),grip=new Vector3();
 function attach(){
  if(!avatar.sockets.left||!guard.sockets.right)return;
  avatar.sockets.left.getWorldPosition(hand);
  guard.sockets.right.getWorldPosition(grip);
  const delta=grip.sub(hand);
  // Limit vertical correction for replacement rigs with shorter arms.
  delta.y=MathUtils.clamp(delta.y,-.008,.012);
  person.position.add(delta.clampLength(0,.42));
 }
 function begin(p,camera,lane){
  elapsed=0;side=lane;started=now();
  start.copy(camera.position);q.copy(camera.quaternion);
  path=escortPath(p,side,field);lastYaw=actor.rotation.y;
  person.visible=true;avatar.play('Dragged',true);
  guard.play('Drag',true);
  const outside=atGate(side*4.7,8.45);
  end.set(outside.x,(field.at(outside.x,outside.z).find(f=>f.id==='ground')?.y??0)+1.68,outside.z);
 }
 function pose(t){
  path(ease(t,.18,3.12),actor.position);
  const turn=gateAngle-lastYaw;
  actor.rotation.y=lastYaw+Math.atan2(Math.sin(turn),Math.cos(turn))*ease(t,0,.42);
  // Anchor the seated student at the guard's trailing right hand.
  person.position.set(-.74,-.751+.009*Math.sin(t*18),-.64).applyAxisAngle(Object3D.DEFAULT_UP,actor.rotation.y).add(actor.position);
  person.rotation.y=actor.rotation.y+.14;
 }
 function step(dt,camera,skip){
  elapsed=skip?dragDuration:Math.min(dragDuration,(now()-started)*.001);
  const t=elapsed;
  pose(t);
  const out=ease(t,.02,.63),back=ease(t,3.08,dragDuration);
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
  return t>=dragDuration;
 }
 return {begin,step,attach,get time(){return elapsed;},pose};
}
