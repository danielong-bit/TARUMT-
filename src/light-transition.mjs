let choosing=false;
export function withLightFade(fn){
 choosing=true;
 try{return fn();}finally{choosing=false;}
}
let exposure;
export function walkExposure(renderer,to){
 if(choosing&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
  exposure={renderer,from:renderer.toneMappingExposure,to};
 }else{
  exposure=null;renderer.toneMappingExposure=to;
 }
}
export function easedProgress(elapsed){
 const t=Math.min(1,Math.max(0,elapsed/1500));
 return t*t*(3-2*t);
}
export function interpolate(from,to,f){
 if(f>=1)return to;
 const result={};
 for(const key of Object.keys(to))result[key]=from[key]+(to[key]-from[key])*f;
 return result;
}
export function weatherFade(){
 let start,from;
 const goal={cloud:0,wet:0,rain:0,mist:0,dusk:0,night:0,afterglow:0,speed:0};
 return (mix,target,weather,reduced)=>{
  if(reduced){
   start=undefined;
   if(!choosing||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return false;
   start=performance.now();from={...mix};
  }
  if(start===undefined)return false;
  const f=easedProgress(performance.now()-start);
  const dusk=+(target.period==='dusk');
  goal.cloud=weather.cloud;goal.wet=weather.wet;goal.rain=weather.rain;goal.mist=weather.mist;
  goal.dusk=dusk;goal.night=+(target.period==='night');goal.afterglow=dusk*+(target.weather==='wet');goal.speed=target.speed;
  for(const k in goal)mix[k]=f===1?goal[k]:from[k]+(goal[k]-from[k])*f;
  if(exposure){
   const {renderer,from,to}=exposure;
   renderer.toneMappingExposure=from+(to-from)*f;
  }
  if(f===1){start=undefined;exposure=null;}
  return true;
 };
}
