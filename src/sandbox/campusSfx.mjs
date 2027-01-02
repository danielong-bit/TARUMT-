// One reusable noise sample, short native envelopes, no timers or per-frame synthesis.
export function campusSfx(ctx,output){
 const voices=new Set(),loops=new Map(),recent=new Map();
 let noise,gain=1;
 function noiseSample(){
  if(noise)return noise;
  noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  return noise;
 }
 function note(start,end,delay,duration,level,filter,loop){
  if(voices.size>=32)return;
  const g=ctx.createGain(),t=ctx.currentTime+delay;
  const node=filter?ctx.createBufferSource():ctx.createOscillator();
  let fx;
  if(filter){
   node.buffer=noiseSample();node.loop=!!loop;
   fx=ctx.createBiquadFilter();fx.type=filter;
   node.connect(fx).connect(g);
  }else node.connect(g);
  const f=(fx??node).frequency;
  f.setValueAtTime(start,t);f.linearRampToValueAtTime(end,t+duration);
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(level*gain,t+(loop?.18:.009));
  if(!loop){
   g.gain.setValueAtTime(level*gain,t+duration*.32);
   g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  }
  g.connect(output);
  voices.add(node);
  node.onended=()=>{voices.delete(node);node.disconnect();fx?.disconnect();g.disconnect();};
  node.start(t);
  if(loop)loops.set(loop,()=>{
   g.gain.cancelScheduledValues(ctx.currentTime);
   g.gain.setTargetAtTime(0,ctx.currentTime,.036);node.stop(ctx.currentTime+.16);
  });
  else node.stop(t+duration);
 }
 const band=(a,b,delay,duration,level)=>note(a,b,delay,duration,level,'bandpass');
 function play(key,active=true,attenuation=1){
  gain=Math.max(.0001,attenuation);
  if(!active){loops.get(key)?.();loops.delete(key);return;}
  if(loops.has(key))return;
  const now=ctx.currentTime;
  if(now-(recent.get(key)??-1)<.065)return;
  recent.set(key,now);
  switch(key){
   case 'murmur':note(340,390,0,.054,.016);note(372,290,.077,.075,.012);break;
   case 'rustle':band(1100,440,0,.32,.03);break;
   case 'whistle':note(2060,2450,0,.17,.065);note(2440,2210,.20,.36,.060);break;
   case 'buzz':note(154,122,0,.11,.074);note(950,1050,.12,.13,.032);break;
   case 'ping':note(880,880,0,.12,.065);note(1320,1320,.10,.24,.05);break;
   case 'squirt':band(590,4100,0,.27,.15);note(380,830,.05,.17,.021);break;
   case 'splash':
    band(3200,560,0,.41,.24);
    for(let i=0;i<4;i++)note(400+i*102,980+i*101,.08*i,.082,.024);
    break;
   case 'slap':case 'hit':band(3700,350,0,.106,.27);note(195,72,0,.115,.11);break;
   case 'crunch':for(let i=0;i<5;i++)band(1900+620*i,560,.037*i,.058,.25);break;
   case 'alarm':for(let i=0;i<5;i++){
    note(1180,1178,i*.29,.46,.048);note(2430,2422,i*.29,.38,.026);
   }break;
   case 'knock':for(const t of [0,.18]){note(243,167,t,.095,.095);band(830,430,t,.093,.19);}break;
   case 'hiss':band(5300,2100,0,.74,.19);break;
   case 'pop':note(485,87,0,.14,.089);band(2430,790,.019,.17,.18);break;
   case 'thunder':note(150,53,0,2.6,.85,'lowpass');band(470,160,.15,1.7,.14);break;
   case 'rain':note(920,920,0,.3,.064,'highpass',key);break;
   case 'drone':note(95,77,0,4,.32,'lowpass',key);break;
   case 'music':note(660,710,0,2,.086,'bandpass',key);break;
  }
 }
 let next=0;
 function tick(){
  if(!loops.has('music')||ctx.currentTime<next)return;
  // Campus Walk ambience with alternating footsteps and occasional distant birds.
  next=ctx.currentTime+.52+Math.random()*.09;gain=1;
  band(690,166,0,.128,.105);band(1300,780,.056,.11,.032);
  if(Math.random()<.13){note(2300,2750,.24,.116,.009);note(2680,2130,.37,.14,.01);}
 }
 function dispose(){
  for(const voice of voices)voice.stop();
  voices.clear();loops.clear();recent.clear();noise=null;
 }
 return {play,tick,dispose};
}
