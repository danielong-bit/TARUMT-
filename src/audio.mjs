// All sources are native Sound recordings. Web Audio only plays and mixes them.
import {ambientLevels,audioPreferences} from './player-audio-settings.mjs';
const contacts=[.27,1.16,2.11,3.18,4.09,5.04];
// Reuse the recorded contacts. A shared filter per surface keeps transitions
// between overlapping steps independent and avoids allocating filters per foot.
const surfaces=new Map([
 ['asphalt',['lowpass',4100,.94,.96]],['road',['lowpass',4100,.94,.96]],
 ['grass',['lowpass',1150,.58,.87]],['puddle',['highpass',520,.83,1.13]],
 ['tile',['highshelf',2500,1,1.04]],['bayu-tile',['highshelf',2500,1,1.04]],
 ['roofed-concrete',['lowpass',5800,1.06,.98]]
]);
const dry=[null,0,1,1];
export function createAudio(clips={}){
 const page=globalThis.document,buffers={},beds={},pending=new Set(),previous={};
 let ctx,out,timer,disposed=false,muted=false,space={},night=0,rain=0,settings=audioPreferences();
 const filters=new Map();
 let trainPan,pan=0;
 let last=-1,index=0,lastDoor=-Infinity;
 const quiet=()=>disposed||muted||page?.hidden;
 function levels(){
  if(!ctx)return;
  const target=ambientLevels(space,night,rain,settings.atmosphere);
  for(const name in beds){
   const level=beds[name];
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
   source.connect(level);
   if(name==='train'&&context.createStereoPanner){
    trainPan=context.createStereoPanner();trainPan.pan.value=pan;
    level.connect(trainPan);trainPan.connect(out);
   }else level.connect(out);
   beds[name]=level;
   levels();source.start();
  }catch{/* optional audio must never block entry */}finally{pending.delete(name);}
 }
 function optionalBeds(){
  if(settings.atmosphere)for(const name of ['day','night','rain','train','map'])load(name,clips[name]);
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
 function play(name,volume,offset,duration,rate=1,profile=dry){
  if(quiet()||ctx?.state!=='running'||!buffers[name])return false;
  const source=ctx.createBufferSource(),level=ctx.createGain();
  source.buffer=buffers[name];source.playbackRate.value=rate;
  level.gain.value=volume;source.connect(level);
  const [type,hz]=profile;
  if(type&&ctx.createBiquadFilter){
   let filter=filters.get(hz);
   if(!filter){
    filter=ctx.createBiquadFilter();filter.type=type;
    filter.frequency.value=Math.min(hz,ctx.sampleRate*.45);
    filter.Q.value=-3;filter.gain.value=2.5;
    filter.connect(out);filters.set(hz,filter);
   }
   level.connect(filter);
  }else level.connect(out);
  source.start(0,offset,duration);
  return true;
 }
 function step(surface,running,crouching){
  if(!ctx||ctx.currentTime-last<.16)return;
  const profile=surfaces.get(surface)??dry;
  if(play('steps',(crouching?.025:running?.078:.05) *profile[2],contacts[index],.39,profile[3]*(running?1.08:1),profile)){
   last=ctx.currentTime;index=(index+1)%contacts.length;
  }
 }
 function dispose(){
  if(disposed)return;
  disposed=true;clearTimeout(timer);page?.removeEventListener('visibilitychange',sync);
  ctx?.close().catch(()=>{});
 }
 // A walking frame updates position and weather together. Most steps
 // share the same acoustic zone, so only mix changed inputs.
 function position(q={},n=night,r=rain){
  const roof=q?.roof,train=q?.train;
  const lateral=Number.isFinite(q?.lateral)?Math.max(-1,Math.min(1,q.lateral))*.78:0;
  if(Math.abs(lateral-pan)>.015){
   pan=lateral;
   trainPan?.pan.setTargetAtTime(pan,ctx.currentTime,.085);
  }
  space.lateral=q?.lateral;
  if(roof===space.roof&&train===space.train&&n===night&&r===rain)return;
  space.roof=roof;space.train=train;night=n;rain=r;levels();
 }
 function arrivalCue(){
  if(!settings.atmosphere||settings.muted||!settings.volume||!ctx||ctx.currentTime-lastDoor<4)return false;
  if(!play('map',.14,0,1.50))return false;
  lastDoor=ctx.currentTime;return true;
 }
 // Shape a low, rolling rumble from the bundled rain recording. Keep
 // it on the optional ambience bus so muting or taking shelter affects it.
 function thunder(){
  if(quiet()||settings.muted||!settings.atmosphere||!settings.volume||!beds.rain||
     ctx.state!=='running'||!ctx.createBiquadFilter||rain<.65)return false;
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
  const now=ctx.currentTime;
  source.buffer=buffers.rain;source.playbackRate.value=.38;
  filter.type='lowpass';filter.frequency.value=215;filter.Q.value=2;
  gain.gain.setValueAtTime(0,now);
  gain.gain.linearRampToValueAtTime(2.4,now+.18);
  gain.gain.exponentialRampToValueAtTime(.001,now+3.1);
  source.connect(filter);filter.connect(gain);gain.connect(beds.rain);
  source.start(now,2);source.stop(now+3.15);
  return true;
 }
 return {start,step,position,thunder,
  environment(n,r){position(space,n,r);},
  preferences(value){settings=audioPreferences(value);optionalBeds();levels();sync();},
  mute(on){muted=on;sync();},
  // The native map accent doubles as an optional door-ready cue.
  // One shot on the rising edge, never queued for a later audio unlock.
  arrivalCue,
  mapCue:()=>false,dispose};
}
