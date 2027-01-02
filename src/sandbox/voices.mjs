import {AudioContext as ThreeAudio,AudioListener,PositionalAudio,Quaternion} from 'three';
import {campusSfx} from './campusSfx.mjs';
import {voiceFiles,voiceLine} from './voiceBank.mjs';
import {media} from './rigLibrary.mjs';
import {sandboxEvents,phoneAnomalyEvents} from './contracts.mjs';

function recordings(){
 const raw=globalThis.document?.querySelector?.('meta[name="campus-voices"]')?.getAttribute?.('content');
 if(raw)try{
  const {files,map}=JSON.parse(decodeURIComponent(raw));
  return {...voiceFiles(files),...map};
 }catch{}
 return {...voiceFiles(media.voices),...media.voiceMap};
}
export const voiceClips=recordings();

// The first tap can happen on the overview, before the walking world exists.
let primed=false;
const input=['keydown','pointerdown','touchend'];
function primeAudio(){
 if(!globalThis.AudioContext&&!globalThis.webkitAudioContext)return;
 try{
  const context=ThreeAudio.getContext();
  const ready=()=>{
   if(context.state!=='running')return;
   primed=true;
   for(const type of input)window.removeEventListener(type,primeAudio,true);
  };
  if(context.state==='running')ready();
  else context.resume().then(ready).catch(()=>{});
 }catch{}
}
for(const type of input)globalThis.window?.addEventListener?.(type,primeAudio,{capture:true,passive:true});

// Use a session-local WebAudio listener at the origin. Positions are transformed
// into camera space, so unrelated Three.js views need no audio nodes or traversal.
export function spatialPool(listener){
 const ctx=listener.context;
 const slots=[],inverse=new Quaternion(),cooldown=new Map();
 let eye;
 function place(s){
  const p=s.sound.position;
  if(!s.from||!eye)p.set(0,0,-1);
  else p.copy(s.from).sub(eye.position).applyQuaternion(inverse);
  s.sound.updateMatrixWorld(true);
 }
 function tick(camera){
  eye=camera;inverse.copy(camera.quaternion).invert();
  for(const slot of slots)if(slot.sound.isPlaying)place(slot);
 }
 function play(clip,from,id=from){
  if(id!=null&&(cooldown.get(id)??0)>ctx.currentTime)return false;
  let slot=slots.find(s=>!s.sound.isPlaying);
  if(!slot){
   if(slots.length>=3)return false;
   const sound=new PositionalAudio(listener).setRefDistance(3.5).setRolloffFactor(1.2);
   sound.panner.panningModel='equalpower';
   slot={sound};slots.push(slot);
  }
  slot.from=from;
  slot.sound.setBuffer(clip).play();place(slot);
  if(id!=null)cooldown.set(id,ctx.currentTime+.48);
  for(const [who,end] of cooldown)if(end<=ctx.currentTime)cooldown.delete(who);
  return true;
 }
 function dispose(){
  for(const {sound} of slots){
   if(sound.isPlaying)sound.stop();
   sound.disconnect();sound.gain.disconnect();
  }
  slots.length=0;cooldown.clear();
 }
 return {play,tick,dispose};
}

export function campusAudio(volume,clips=voiceClips,state){
 let ctx,master,pool,sfx,camera,last=-1,disposed=false;
 const buffers=new Map(),loops=new Set(),off=[],abort=new AbortController();
 const queue=Object.entries(clips);
 async function preload(){
  while(!disposed&&queue.length){
   const [key,url]=queue.shift();
   try{
    const res=await fetch(url,{signal:abort.signal});
    if(!res.ok)continue;
    const buffer=await ctx.decodeAudioData(await res.arrayBuffer());
    if(!disposed)buffers.set(key,buffer);
   }catch{/* Optional media may be unavailable or unsupported on this device. */}
  }
 }
 function sync(){
  if(!master)return;
  const gain=volume();
  if(last!==gain){master.gain.setTargetAtTime(gain,ctx.currentTime,.014);last=gain;}
 }
 function unlock(){
  const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
  if(disposed||!Audio)return;
  try{
   if(!ctx){
    const listener=new AudioListener();
    ctx=listener.context;master=listener.getInput();sync();
    pool=spatialPool(listener);sfx=campusSfx(ctx,master);
    for(const key of loops)sfx.play(key);
    preload();preload();
   }
   if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
  }catch{/* The subtitle bus is independent of Web Audio permission. */}
 }
 if(primed)unlock();
 for(const name of input)globalThis.window?.addEventListener(name,unlock,true);
 function tick(eye){
  camera=eye;sync();
  pool?.tick(camera);sfx?.tick();
 }
 function speak(key,from,id){
  const line=voiceLine(key,state?.scene.kids);
  const clip=buffers.get(line?.variant??key);
  if(!volume())return false;
  if(!clip){
   if(line)effect({key:line.speaker==='01:23'?'rustle':'murmur',position:from});
   return false;
  }
  return pool.play(clip,from,id);
 }
 function dialogue({key,position=null,id=null,speaker=null,text=null,duration=undefined,priority=false,channel='subtitle'}){
  const kids=state.scene.kids,line=voiceLine(key,kids);
  const caption=kids&&line?line.text:text??line?.text;
  if(caption)state.emit(channel,{speaker:speaker??line?.speaker,text:caption,duration,priority});
  speak(key,position,id??position??speaker??line?.speaker);
 }
 function effect({key,position=null,active=true}){
  const loop=key==='drone'||key==='music'||key==='rain';
  if(loop){
   if(active)loops.add(key);else loops.delete(key);
  }
  if(!sfx||!loop&&!volume())return;
  const d=position&&camera?camera.position.distanceTo(position):0;
  sfx.play(key,active,Math.min(1,5/Math.max(1,d)));
 }
 if(state){
  off.push(state.on(sandboxEvents.voice,dialogue),state.on(sandboxEvents.sfx,effect),
   state.on('phone:volume',sync),
   state.on('mobileEvent',e=>{if(e.app==='shuttle')dialogue({key:'pa'});}),
   state.on(phoneAnomalyEvents.steps,()=>{if(!state.scene.kids)dialogue({key:'steps'});}),
   state.on(phoneAnomalyEvents.shuttle,()=>{if(!state.scene.kids)dialogue({key:'behind'});}));
 }
 return {tick,speak,sync,
  buzz(){effect({key:'buzz'});},
  whistle(){effect({key:'whistle'});},
  ping(){if(volume()){effect({key:'ping'});globalThis.navigator?.vibrate?.([38,42,38]);}},
  dispose(){
   if(disposed)return;
   disposed=true;abort.abort();off.forEach(stop=>stop());
   for(const name of input)globalThis.window?.removeEventListener(name,unlock,true);
   pool?.dispose();sfx?.dispose();master?.disconnect();
   // Three's AudioListener reuses its global context across sandbox sessions.
   buffers.clear();loops.clear();
  }
 };
}
