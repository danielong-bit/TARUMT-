// All sources are native Sound recordings. Web Audio only plays and mixes them.
const contacts=[.27,1.16,2.11,3.18,4.09,5.04];
export function createAudio(clips={}){
 const page=globalThis.document,buffers={},beds={};
 let ctx,out,timer,disposed=false,muted=false,space={},night=0,rain=0;
 let last=-1,index=0,nextMix=0;
 const quiet=()=>disposed||muted||page?.hidden;
 function levels(){
  if(!ctx)return;
  const shelter=1-.48*(space.roof||0);
  const volume={day:.15*(1-night)*shelter,night:.14*night*shelter,
   rain:.16*rain*shelter,train:.12*(space.train||0)};
  for(const [name,node] of Object.entries(beds)){
   node.gain.setTargetAtTime(volume[name],ctx.currentTime,.32);
  }
 }
 async function load(name,url){
  const context=ctx;
  const response=await fetch(url);
  const buffer=await context.decodeAudioData(await response.arrayBuffer());
  if(disposed)return;
  buffers[name]=buffer;
  if(name==='steps'||name==='map')return;
  const source=context.createBufferSource(),level=context.createGain();
  source.buffer=buffer;source.loop=true;level.gain.value=0;
  source.connect(level);level.connect(out);beds[name]=level;
  levels();source.start();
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
   out.gain.setTargetAtTime(1,ctx.currentTime,.14);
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
   for(const [name,url] of Object.entries(clips))load(name,url).catch(()=>{});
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
  if(play('steps',(crouching?.09:running?.26:.18)*(soft?.58:1),contacts[index],.39,soft?.87:running?1.08:1)){
   last=ctx.currentTime;index=(index+1)%contacts.length;
  }
 }
 function mix(dark,wet=0){
  night=Math.max(0,Math.min(1,dark));rain=wet;
  if(ctx&&ctx.currentTime>=nextMix){levels();nextMix=ctx.currentTime+.1;}
 }
 function dispose(){
  if(disposed)return;
  disposed=true;clearTimeout(timer);page?.removeEventListener('visibilitychange',sync);
  ctx?.close().catch(()=>{});
 }
 return {start,mix,step,position(q){space=q||{};},mute(on){muted=on;sync();},
  mapCue:()=>play('map',.18,.13,.45),dispose};
}
