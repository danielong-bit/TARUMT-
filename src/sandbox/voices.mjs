// Add URLs by cue name when recorded lines are available. Omitted clips use captions.
export const voiceClips={}; // warn, repeat, dsa, chase, record, laugh, approve
export function campusAudio(volume,clips=voiceClips){
 let ctx,master,last=-1,disposed=false;
 const active=new Set(),buffers=new Map();
 const unlock=()=>{
  if(disposed||!window.AudioContext)return;
  try{
   if(!ctx){
    ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination);sync();
    for(const [key,url] of Object.entries(clips)){
     fetch(url).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(data=>ctx.decodeAudioData(data))
      .then(buffer=>{if(!disposed)buffers.set(key,buffer);}).catch(()=>{});
    }
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }catch{/* Captions remain usable on browsers without sound. */}
 };
 const input=['keydown','pointerdown'];
 for(const name of input)window.addEventListener(name,unlock,true);
 function sync(){
  if(!master)return;
  const gain=volume();
  if(last!==gain){master.gain.setTargetAtTime(gain,ctx.currentTime,.014);last=gain;}
 }
 function tick(camera){
  sync();
  for(const voice of active){
   const d=camera.position.distanceTo(voice.from);
   voice.gain.gain.setTargetAtTime(Math.min(1,4/Math.max(1,d)),ctx.currentTime,.035);
  }
 }
 function speak(key,from){
  const clip=buffers.get(key);
  if(!clip||active.size>=3||!volume())return;
  const source=ctx.createBufferSource(),gain=ctx.createGain(),voice={source,gain,from};
  source.buffer=clip;source.connect(gain).connect(master);active.add(voice);
  source.onended=()=>{active.delete(voice);source.disconnect();gain.disconnect();};
  source.start();
 }
 function tone(f,end,delay,length,strength){
  if(!master||!volume())return;
  const osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
  osc.frequency.setValueAtTime(f,t);osc.frequency.linearRampToValueAtTime(end,t+length);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(strength,t+.012);
  g.gain.setValueAtTime(strength,t+length*.72);g.gain.exponentialRampToValueAtTime(.0001,t+length);
  osc.connect(g).connect(master);osc.start(t);osc.stop(t+length);
  osc.onended=()=>{osc.disconnect();g.disconnect();};
 }
 return {tick,speak,sync,
  buzz(){tone(154,122,0,.11,.074);tone(950,1050,.12,.13,.032);},
  whistle(){tone(2060,2450,0,.17,.065);tone(2440,2210,.2,.36,.06);},
  ping(){if(volume()){tone(880,880,0,.12,.065);tone(1320,1320,.1,.24,.05);navigator.vibrate?.([38,42,38]);}},
  dispose(){
   disposed=true;
   for(const name of input)window.removeEventListener(name,unlock,true);
   ctx?.close().catch(()=>{});buffers.clear();active.clear();
  }
 };
}
