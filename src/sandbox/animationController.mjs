import {
 AnimationClip, AnimationMixer, Euler, LoopOnce, Quaternion, QuaternionKeyframeTrack
} from 'three';

export const motions=['Idle','Walk','Run','Sprint','Stumble','Point','Laugh','Record',
 'Whistle','Grab','Drag','Dragged','Recover','Scroll','Beg','Sweep','Retrieve','Despair','Toss','Chat'];
const locomotion=motions.slice(0,4);
const sustained=new Set(['Drag','Dragged','Record','Laugh','Scroll','Beg','Sweep','Despair','Chat']);
const canonical=name=>name.split(/[|/]/).pop().replace(/^.*mixamorig\d*:?/i,'').replace(/[^a-z0-9]/gi,'').toLowerCase();

export function mapBones(root){
 const bones=new Map();
 root.traverse(node=>{
  if(node.isBone||node.userData.joint)bones.set(canonical(node.name),node);
 });
 return bones;
}

// Bind by UUID, never mutate shared assets. Locomotion stays in-place under the world mover.
function mapped(clip,bones,name){
 const tracks=[];
 for(const t of clip.tracks){
  if(!t.name.endsWith('.quaternion'))continue;
  const path=t.name.slice(0,-11);
  const joint=bones.get(canonical(path.match(/bones\[([^\]]+)\]$/)?.[1]??path));
  if(!joint)continue;
  const copy=t.clone();copy.name=joint.uuid+'.quaternion';tracks.push(copy);
 }
 return tracks.length?new AnimationClip(name,-1,tracks):null;
}

// Small pose deltas relative to each joint's bind quaternion. No per-frame pose allocation.
function pose(name,t){
 const wave=Math.sin(2*Math.PI*t),ease=Math.sin(Math.PI*t);
 const step=({Walk:.42,Run:.70,Sprint:.94,Drag:.31,Scroll:.19,Beg:.42,Sweep:.23}[name]??0)*wave;
 const p={
  spine:[.018*wave],head:[-.012*wave],
  leftupleg:[step],rightupleg:[-step],
  leftleg:[Math.max(0,-step)],rightleg:[Math.max(0,step)],
  leftarm:[-step*.8,0,.08],rightarm:[step*.8,0,-.08],
  leftforearm:[-.15],rightforearm:[-.15]
 };
 switch(name){
  case 'Whistle':
   p.rightarm=[-.44*ease,0,-.18];p.rightforearm=[-2.18*ease,-.32*ease,.36*ease];
   p.leftarm=[-1.5*ease,.15,.18];p.head=[.13*ease];break;
  case 'Point':p.rightarm=[-1.49*ease,-.78*ease,-.13];p.head=[0,-.47*ease];break;
  case 'Stumble':
   p.spine=[-.33*ease,0,.18*wave];p.head=[.46*ease];
   p.leftarm=[-.7*ease,0,1.1*ease];p.rightarm=[-.64*ease,0,-1.19*ease];p.leftupleg=[-.43*ease];break;
  case 'Scroll':
   p.head=[.44+.04*wave];p.rightarm=[-.43,0,.15];p.rightforearm=[-1.92+.05*wave];break;
  case 'Beg':
   p.spine=[.14];p.rightarm=[-1.46+.09*wave,0,-.08];p.rightforearm=[-.34];p.head=[-.23];break;
  case 'Sweep':
   p.spine=[.12];p.head=[.29];p.leftarm=[-.23,0,.14+.11*wave];p.leftforearm=[-.36];break;
  case 'Retrieve':
   p.spine=[1.28*ease];p.rightarm=[-.99*ease];p.leftarm=[-1.02*ease];p.head=[.2*ease];break;
  case 'Despair':
   p.head=[.53];p.spine=[.45+.03*wave];p.leftarm=[-1.13,0,.47];p.leftforearm=[-2.33,0,-.48];break;
  case 'Toss':p.rightarm=[-1.89*ease];p.rightforearm=[-.13];p.spine=[.24*ease];break;
  case 'Chat':p.head=[.08*wave,.06*wave];p.leftarm=[-.3,0,.26];p.leftforearm=[-.9+.4*wave];break;
  case 'Laugh':p.spine=[.23*ease+.08*wave];p.head=[-.27*ease];break;
  case 'Record':p.rightarm=[-1.12+.03*wave];p.rightforearm=[-1.44];break;
  case 'Grab':p.leftarm=p.rightarm=[-1.35*ease];break;
  case 'Drag':p.rightarm=[.64,0,-.37];p.rightforearm=[.08];p.spine=[.12];break;
  case 'Dragged':
   p.leftupleg=[-1.84-.32*wave];p.rightupleg=[-1.84+.32*wave];
   p.leftleg=[.22+.17*wave];p.rightleg=[.22-.17*wave];
   p.spine=[-.436+.035*wave,.055*wave,.055*wave];p.head=[.25,0,.18*wave];
   p.leftarm=[-1.87,0,.18];p.leftforearm=[-.32];
   p.rightarm=[-1.85+.72*wave,0,-.95+.28*wave];p.rightforearm=[-.9+.44*wave];break;
  case 'Recover':p.spine=[.64*(1-t)];p.leftleg=[.85*(1-t)];break;
 }
 return p;
}

function fallback(name,bones){
 const duration=({Idle:3,Scroll:1.38,Beg:.77,Chat:2.45,Sweep:1.52,Drag:.57,Dragged:.68,Walk:1.04,Run:.72,Sprint:.54,Whistle:1.48,Point:1.9})[name]??1.2;
 const times=Array.from({length:13},(_,i)=>duration*i/12);
 const frames=times.map(t=>pose(name,t/duration)),tracks=[];
 for(const key of Object.keys(frames[0])){
  const bone=bones.get(key);
  if(!bone)continue;
  const values=frames.flatMap(frame=>{
   const [x=0,y=0,z=0]=frame[key];
   const delta=new Quaternion().setFromEuler(new Euler(x,y,z));
   return bone.quaternion.clone().multiply(delta).toArray();
  });
  tracks.push(new QuaternionKeyframeTrack(bone.uuid+'.quaternion',times,values));
 }
 return new AnimationClip(name,duration,tracks);
}

export class AnimationController{
 constructor(root,clips=[],aliases={}){
  this.root=root;
  this.bones=mapBones(root);
  this.mixer=new AnimationMixer(root);
  this.actions=new Map();
  this.speed=0;
  for(const name of motions){
   const source=clips.find(c=>canonical(c.name)===canonical(aliases[name]??name));
   const clip=(source&&mapped(source,this.bones,name))||fallback(name,this.bones);
   const action=this.mixer.clipAction(clip);
   if(!locomotion.includes(name)&&!sustained.has(name)){action.setLoop(LoopOnce,1);action.clampWhenFinished=true;}
   this.actions.set(name,action);
  }
  this.play('Idle');
 }
 play(name,hold=false){
  this.held=hold&&sustained.has(name);
  const next=this.actions.get(name);
  if(!next||next===this.current)return false;
  next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
  if(this.current){
   // A short tap may reverse a blend before the incoming stride reaches full weight.
   this.current.setEffectiveWeight(this.current.getEffectiveWeight());
   this.current.crossFadeTo(next,.18,false);
  }
  this.current=next;
  this.name=name;
  return true;
 }
 update(dt,speed=0){
  this.speed=Math.max(0,speed);
  const moving=this.speed<.03?'Idle':this.speed<2.7?'Walk':this.speed<5?'Run':'Sprint';
  if(!this.held&&(locomotion.includes(this.name)||this.current.time+dt>=this.current.getClip().duration-.18))
   this.play(moving);
  this.mixer.update(dt);
  for(const a of this.actions.values())if(a!==this.current&&!a.enabled&&a.isScheduled())a.stop();
 }
 dispose(){this.mixer.stopAllAction();this.mixer.uncacheRoot(this.root);}
}
