import {CharacterAdapter} from './characterAdapter.mjs';
import {Vector3} from 'three';

export function crowdCapture({state,students,scene,world,photo,phone,audio}){
 const subjects=new Map(),point=new Vector3(),direction=new Vector3();
 let shot,age=0,recorder,body,detached=false;
 function start(kind,location){
  if(shot||detached)return;
  point.copy(location);
  const p=state.player;
  const observers=students.filter(s=>s.i!==1);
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
  recorder=observers[0].actor;
  recorder.standby(false);recorder.play('Record',true);
  const pos=recorder.root.position;
  recorder.root.rotation.y=Math.atan2(p.x-pos.x,p.z-pos.z);
  shot=kind;age=0;
  state.emit('crowdLine',{speaker:'Student',text:'Confirm viral on Confessions!'});
  audio.speak('viral',pos);
 }
 function capture(camera){
  if(!shot||age<.12)return;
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
  subject.play('Idle');subject.play(kind==='bin'?'Toss':'Sprint');subject.update(.37,kind==='bin'?0:5);
  subject.root.visible=true;
  if(body)body.visible=false;
  try{
   const focus={position:point};
   const image=photo.snap(recorder.root,subject.root,focus,kind).catch(()=>null);
   phone.receive({kind,photo:image});
  }finally{
   subject.root.visible=false;
   if(body)body.visible=shown;
  }
 }
 function reset(){
  if(recorder)recorder.play('Idle');
  recorder=null;shot=null;
 }
 return {start,capture,reset,get recorder(){return recorder;},
  step(dt){
   if(recorder){age+=dt;recorder.update(dt);if(age>2.2)reset();}
  },
  dispose(){detached=true;reset();subjects.forEach(a=>a.dispose());}
 };
}
