import {Vector3} from 'three';
import {CharacterAdapter} from './characterAdapter.mjs';
import {sandboxEvents} from './contracts.mjs';

function visible(node){
 for(let o=node;o;o=o.parent)if(!o.visible)return false;
 return true;
}

// Share the Gate 1 capture surface. Queue only the brief reaction beat, never frames.
export function incidentCamera(ctx){
 const {state,actors,photo,phone,player,scene,world,students}=ctx;
 const models=new Map(),focus=new Vector3(),env=state.scene;
 let job,body,cool=0;
 function release(){
  if(job?.witness)job.witness.recording=false;
  job=null;
 }
 function begin(kind,data){
  if(kind!=='zone'&&(job||cool>0||env.phase!=='PATROL'))return;
  release();
  let witness,best=Infinity;
  for(const n of actors){
   if(n.role!=='student'||n.actor===data.actor||!visible(n.root)||n.stumble>0||n.stun>0)continue;
   if(!n.device&&!students.some(s=>s.actor===n.actor&&s.device))continue;
   const d=n.root.position.distanceTo(player);
   if(d>14||Math.abs(n.root.position.y-player.y)>2.4)continue;
   const score=Math.abs(d-4.6);
   if(score<best){witness=n;best=score;}
  }
  if(!witness)return;
  witness.recording=true;
  job={kind,data,witness,age:0,at:data.position.clone(),done:false};
 }
 function shoot(){
  const {kind,data,witness,at}=job,drag=kind==='zone';
  job.done=true;cool=1.8;
  if(!visible(witness.root))return;
  let subject=data.subject;
  if(drag){
   if(!subject.root.visible||env.activity!=='escort')return;
  }else{
   const outfit=state.player.outfit;
   if(!models.has(outfit)){
    const standIn=new CharacterAdapter({role:outfit});
    standIn.root.visible=false;world.add(standIn.root);models.set(outfit,standIn);
   }
   subject=models.get(outfit);
   const root=subject.root;
   root.position.copy(player);root.position.y+=.08;
   focus.subVectors(at,root.position).clampLength(0,1.35);
   root.rotation.y=Math.atan2(focus.x,focus.z);
   focus.add(root.position);focus.y=player.y;
   subject.play('Idle');subject.play(kind==='alarm'?'Point':'Toss');subject.update(.31);
   root.visible=true;
  }
  body??=scene.getObjectByName('Local first person');
  const shown=body?.visible;
  if(body)body.visible=false;
  try{
   const other=drag?data.actor.root:{position:focus};
   const image=photo.snap(witness.root,subject.root,other,drag?undefined:kind).catch(()=>null);
   phone.receive({kind,location:data.location,photo:image,count:1});
  }finally{
   if(!drag)subject.root.visible=false;
   if(body)body.visible=shown;
  }
 }
 const offs=['spray','hit','spill','roaches','alarm','zone'].map(kind=>
  state.on(kind==='zone'?'zone:drag':sandboxEvents[kind],data=>begin(kind,data)));
 return {tick(dt,active){
  cool=Math.max(0,cool-dt);
  if(!job)return;
  if(!active||env.phase!=='PATROL'){release();return;}
  job.age+=dt;
  const delay=job.kind==='zone'?1.04:.34;
  if(!job.done&&job.age>=delay)shoot();
  if(job.age>delay+.54)release();
 },dispose(){
  release();offs.forEach(fn=>fn());models.forEach(actor=>actor.dispose());
 }};
}
