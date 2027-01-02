import {visibleToPlayer} from '../life-student-social.mjs';
import {phoneTime} from './phoneSystem.mjs';
import {CharacterAdapter} from './characterAdapter.mjs';
import {Vector3} from 'three';

export function crowdCapture({state,students,scene,world,photo,phone,audio,mover}){
 const subjects=new Map(),point=new Vector3(),direction=new Vector3();
 let shot,age=0,recorder,body,detached=false;
 const observers=students.filter(s=>s.i!==1);
 const screenPoint=new Vector3();
 let looking,held=0,cool=0,portrait=false;
 function eligible(actor,camera){
  const p=state.player,pos=actor.root.position;
  const x=pos.x-p.x,z=pos.z-p.z,d=Math.hypot(x,z);
  if(d<3.5||d>6.5||!actor.root.visible||(x*direction.x+z*direction.z)<=.79*d)return false;
  // A narrow portrait viewport can exclude a witness inside the forward cone.
  screenPoint.set(pos.x,pos.y+1.43,pos.z).project(camera);
  return Math.abs(screenPoint.x)<.85&&Math.abs(screenPoint.y)<.86&&
   visibleToPlayer(pos,p,camera.position.y,mover.openSight);
 }
 // Stop and face a student with a phone to invite a candid. Never invent
 // a Confessions incident. The gallery receives only an actual camera JPEG.
 function notice(dt,camera){
  if(cool>0||state.player.speed>.48){looking=null;held=0;return;}
  camera.getWorldDirection(direction);
  const who=observers.find(s=>eligible(s.actor,camera))?.actor;
  if(who!==looking){held=0;looking=who;}
  if(!who)return;
  held+=dt;
  if(held<.72)return;
  recorder=who;held=0;cool=32;age=0;portrait=true;shot='portrait';
  recorder.standby(false);recorder.play('Record',true);
  state.emit('crowdLine',{speaker:'Student',text:'Eh, smile a bit lah!'});
 }
 function cancelPortrait(){
  held=0;looking=null;
  if(portrait)reset();
 }
 function start(kind,location){
  cancelPortrait();
  if(shot||detached)return;
  point.copy(location);
  const p=state.player;
  // Prefer a side view, with both the subject and the incident in front of the lens.
  function cost(s){
   const pos=s.actor.root.position;
   const a=Math.hypot(pos.x-p.x,pos.z-p.z),b=pos.distanceTo(point);
   const obstructed=students.some(t=>{
    if(t===s)return false;
    const q=t.actor.root.position;
    return Math.hypot(q.x-p.x,q.z-p.z)+q.distanceTo(pos)<a+.12;
   });
   return Math.abs(a-5)+Math.abs(b-5)+Math.abs(a-b)*1.25+
    (Math.min(a,b)<2.4?30:0)+(obstructed?18:0);
  }
  observers.sort((a,b)=>cost(a)-cost(b));
  recorder=observers[0].actor;cool=32;
  recorder.standby(false);recorder.play('Record',true);
  const pos=recorder.root.position;
  shot=kind;age=0;
  state.emit('crowdLine',{speaker:'Student',text:'Confirm viral on Confessions!'});
  audio.speak('viral',pos);
 }
 function capture(camera){
  if(!shot||age<(portrait?.64:.35))return;
  if(portrait){
   camera.getWorldDirection(direction);
   if(!eligible(recorder,camera)||state.player.speed>.7){cancelPortrait();cool=3;return;}
  }
  const kind=shot;shot=null;
  const p=state.player;
  if(!subjects.has(p.outfit)){
   const actor=new CharacterAdapter({role:p.outfit});
   actor.root.visible=false;world.add(actor.root);subjects.set(p.outfit,actor);
  }
  const subject=subjects.get(p.outfit);
  body??=scene.getObjectByName('Local first person');
  const shown=body?.visible;
  subject.root.position.set(p.x,p.y+.09,p.z);
  camera.getWorldDirection(direction);
  subject.root.rotation.y=kind==='bin'?Math.atan2(point.x-p.x,point.z-p.z):Math.atan2(direction.x,direction.z);
  const still=kind==='portrait';
  subject.play('Idle');
  if(!still)subject.play(kind==='bin'?'Toss':'Sprint');
  subject.update(.37,kind==='bumps'?5:0);
  subject.root.visible=true;
  if(body)body.visible=false;
  try{
   const focus={position:still?subject.root.position:point};
   const image=photo.snap(recorder.root,subject.root,focus,kind).catch(()=>null);
   if(still){
    const time=phoneTime(state.scene);
    image.then(photo=>{
     if(!detached&&photo)state.emit('witnessPhoto',{photo,time,portrait:true});
    });
   }else phone.receive({kind,photo:image});
  }finally{
   subject.root.visible=false;
   if(body)body.visible=shown;
  }
 }
 function reset(){
  if(recorder)recorder.play('Idle');
  recorder=null;shot=null;portrait=false;held=0;looking=null;
 }
 return {start,capture,reset,cancelPortrait,get recorder(){return recorder;},
  step(dt,camera,free){
   cool=Math.max(0,cool-dt);
   if(!free)cancelPortrait();
   else if(!recorder)notice(dt,camera);
   if(!recorder)return;
   age+=dt;
   const root=recorder.root,p=state.player;
   const angle=Math.atan2(p.x-root.position.x,p.z-root.position.z)-root.rotation.y;
   root.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-10*dt));
   recorder.update(dt);
   if(age>(portrait?1.32:2.2))reset();
  },
  dispose(){detached=true;reset();subjects.forEach(a=>a.dispose());}
 };
}
