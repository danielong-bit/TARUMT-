// Optional room audio over the game socket. One colour byte (set by the
// server) followed by 50 ms of mono, 8-bit logarithmically compressed speech.
export const audioProtocol='voice-v1',rate=12000,samples=rate/20,audioBytes=samples+1;
const log=Math.log(256);
export function encodeFrame(input){
 const frame=new Uint8Array(audioBytes);
 let peak=0;
 for(let i=0;i<samples;i++){
  const v=input[i],m=Math.min(1,Math.abs(v));
  peak=Math.max(peak,m);
  frame[i+1]=128+Math.round(Math.sign(v)*127*Math.log1p(255*m)/log);
 }
 // Suppress near-silence rather than sending empty packets continuously.
 return peak>.001?frame:null;
}
const levels=Float32Array.from({length:256},(_,i)=>
 Math.sign(i-128)*Math.expm1(log*Math.min(127,Math.abs(i-128))/127)/255);
export function decodeFrame(frame,output){
 for(let i=0;i<samples;i++)output[i]=levels[frame[i+1]];
}

// AudioWorklet keeps sampling independent of the 3D render loop. Average
// the device's input rate into mono speech frames, including at 44.1 kHz.
const processor=`
class Capture extends AudioWorkletProcessor {
 constructor(){
  super();
  this.block=new Float32Array(${samples});
  this.phase=this.sum=this.count=this.cursor=0;
 }
 process(inputs){
  const channel=inputs[0][0];
  if(!channel)return true;
  for(const v of channel){
   this.sum+=v;this.count++;
   this.phase+=${rate};
   if(this.phase<sampleRate)continue;
   this.phase-=sampleRate;
   this.block[this.cursor++]=this.sum/this.count;
   this.sum=this.count=0;
   if(this.cursor===this.block.length){
    this.port.postMessage({block:this.block,time:currentTime});
    this.cursor=0;
   }
  }
  return true;
 }
}
registerProcessor('campus-voice',Capture);`;

export function serverAudio({sendAudio,update}){
 const context=new AudioContext({latencyHint:'interactive'});
 const playing=new Map();
 const output=context.createGain();
 output.connect(context.destination);
 let source,node,worklet,closed=false,version=0;
 context.onstatechange=()=>{if(!closed)update();};
 function play(){
  if(!closed)context.resume().catch(()=>{if(!closed)update();});
 }
 play();
 function stop(){
  version++;
  source?.disconnect();source=null;
  if(node){node.port.onmessage=null;node.port.close();node.disconnect();node=null;}
 }
 async function capture(stream,onSamples){
  stop();
  const current=version;
  if(!worklet){
   const url=URL.createObjectURL(new Blob([processor],{type:'text/javascript'}));
   worklet=context.audioWorklet.addModule(url).finally(()=>URL.revokeObjectURL(url));
  }
  await worklet;
  if(closed||current!==version)return;
  source=context.createMediaStreamSource(stream);
  node=new AudioWorkletNode(context,'campus-voice',{channelCount:1,channelCountMode:'explicit',numberOfOutputs:0});
  node.port.onmessage=({data})=>{
   if(closed||current!==version||context.currentTime-data.time>.25)return;
   onSamples?.(data.block);
   if(!playing.size)return;
   const frame=encodeFrame(data.block);
   if(frame)sendAudio(frame);
  };
  source.connect(node);
 }
 function sync(others){
  const listeners=others.filter(p=>p.relay&&p.listening);
  for(const [color,peer] of playing){
   if(listeners.some(p=>p.color===color&&p.id===peer.id&&p.mic===peer.mic))continue;
   for(const clip of peer.clips)clip.stop();
   playing.delete(color);
  }
  for(const {id,color,mic} of listeners){
   if(!playing.has(color))playing.set(color,{id,mic,clips:new Set(),next:0});
  }
 }
 function receive(frame){
  const peer=playing.get(frame[0]);
  if(closed||!peer?.mic||frame.length!==audioBytes||context.state!=='running')return;
  const now=context.currentTime;
  // A small per-speaker queue absorbs jitter without playing old speech
  // seconds later when a mobile link recovers.
  if(peer.next>now+.24)return;
  if(peer.next<now+.004)peer.next=now+.065;
  const sound=context.createBuffer(1,samples,rate);
  decodeFrame(frame,sound.getChannelData(0));
  const clip=context.createBufferSource();clip.buffer=sound;
  clip.connect(output);peer.clips.add(clip);
  clip.onended=()=>{peer.clips.delete(clip);clip.disconnect();};
  clip.start(peer.next);peer.next+=sound.duration;
 }
 return {capture,stop,receive,sync,play,get blocked(){return context.state!=='running';},
  close(){
   closed=true;stop();sync([]);output.disconnect();
   context.onstatechange=null;context.close().catch(()=>{});
  }};
}
