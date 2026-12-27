// The meter reads the existing local microphone only. Never connect its
// output to a speaker or publish a speaking event to the room.
export function micActivity(changed){
 let active=false,timer,closed=false;
 function set(next){
  if(active===next)return;
  active=next;changed(next);
 }
 function sample(block){
  if(closed||!block.length)return;
  let power=0;
  for(const value of block)power+=value*value;
  // Separate RMS thresholds limit flicker from quiet noise. A short release
  // bridges the gaps between syllables without flashing on every frame.
  const threshold=active ? .007 : .014;
  if(power/block.length<threshold*threshold)return;
  clearTimeout(timer);
  timer=setTimeout(()=>set(false),240);
  set(true);
 }
 return {sample,stop(){closed=true;clearTimeout(timer);set(false);}};
}

// Server audio already has 50 ms blocks. A direct WebRTC call needs a
// local analyser, but its audio path must still work without Web Audio.
export function watchDirectMic(stream,sample){
 let context,source,timer;
 function stop(){
  clearInterval(timer);
  source?.disconnect();
  context?.close().catch(()=>{});
 }
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return;
 try{
  context=new Audio();
  const meter=context.createAnalyser();
  meter.fftSize=2048;
  source=context.createMediaStreamSource(stream);
  source.connect(meter);
  const samples=new Float32Array(meter.fftSize);
  context.resume().catch(()=>{});
  timer=setInterval(()=>{
   if(context.state!=='running')return;
   meter.getFloatTimeDomainData(samples);
   sample(samples);
  },50);
  return stop;
 }catch{stop();}
}
