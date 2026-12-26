// All sources are native Sound recordings. Web Audio only plays and mixes them.
import {ambientLevels,audioPreferences} from './player-audio-settings.mjs';
const contacts=[.27,1.16,2.11,3.18,4.09,5.04];
export function createAudio(clips={}){
 const page=globalThis.document,buffers={},beds={},pending=new Set(),previous={};
 let ctx,out,timer,disposed=false,muted=false,space={},night=0,rain=0,settings=audioPreferences();
 let last=-1,index=0;
 // Zero master volume is silent just like mute, but it must not change the
 // saved mute preference. Suspend the graph and skip one-shots until raised.
 const quiet=()=>disposed||muted||settings.volume===0||page?.hidden;
 function levels(){
  if(!ctx)return;
  const target=ambientLevels(space,night,rain,settings.atmosphere);
  for(const [name,level] of Object.entries(beds)){
   const volume=target[name]??0;
   if(Math.abs((previous[name]??-1)-volume)<.002)continue;
   previous[name]=volume;level.gain.setTargetAtTime(volume,ctx.currentTime,.55);
  }
 }
 async function load(name,url){
  if(!ctx||!url||buffers[name]||pending.has(name)||disposed)return;
  pending.add(name);const context=ctx;
  try{
   const response=await fetch(url);
   const buffer=await context.decodeAudioData(await response.arrayBuffer());
   if(disposed||context!==ctx)return;
   buffers[name]=buffer;
   if(!['cars','day','night','rain','train'].includes(name))return;
   const source=context.createBufferSource(),level=context.createGain();
   source.buffer=buffer;source.loop=true;level.gain.value=0;
   source.connect(level);level.connect(out);beds[name]=level;
   levels();source.start();
  }catch{/* optional audio must never block entry */}finally{pending.delete(name);}
 }
 function optionalBeds(){
  if(settings.atmosphere)for(const name of ['day','night','rain','train'])load(name,clips[name]);
 }
 async function sync(){
  if(!ctx||disposed)return false;
  clearTimeout(timer);
  if(quiet()){
   out.gain.setTargetAtTime(0,ctx.currentTime,.025);
   timer=setTimeout(()=>{if(quiet()&&!disposed)ctx.suspend().catch(()=>{});},180);
   return false;
  }
  try{
   if(ctx.state!=='running')await ctx.resume();
   if(quiet())return false;
   out.gain.setTargetAtTime(settings.volume,ctx.currentTime,.14);
   return true;
  }catch{return false;}
 }
 function start(){
  if(disposed)return false;
  if(!ctx){
   const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
   if(!Audio)return false;
   try{ctx=new Audio();}catch{return false;}
   out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination);
   page?.addEventListener('visibilitychange',sync);
   for(const name of ['cars','steps'])load(name,clips[name]);
   optionalBeds();
  }
  return sync();
 }
 function play(name,volume,offset,duration,rate=1){
  if(quiet()||ctx?.state!=='running'||!buffers[name])return false;
  const source=ctx.createBufferSource(),level=ctx.createGain();
  source.buffer=buffers[name];source.playbackRate.value=rate;
  level.gain.value=volume;source.connect(level);level.connect(out);
  source.start(0,offset,duration);
  return true;
 }
 function step(surface,running,crouching){
  if(!ctx||ctx.currentTime-last<.16)return;
  const soft=surface==='grass'||surface==='puddle';
  if(play('steps',(crouching?.025:running?.078:.05)*(soft?.58:1),contacts[index],.39,soft?.87:running?1.08:1)){
   last=ctx.currentTime;index=(index+1)%contacts.length;
  }
 }
 function dispose(){
  if(disposed)return;
  disposed=true;clearTimeout(timer);page?.removeEventListener('visibilitychange',sync);
  ctx?.close().catch(()=>{});
 }
 return {start,step,position(q){space=q||{};levels();},
  environment(n,r){night=n;rain=r;levels();},
  preferences(value){settings=audioPreferences(value);optionalBeds();levels();sync();},
  mute(on){muted=on;sync();},
  mapCue:()=>false,dispose};
}
