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
 return (mix,target,weather,reduced)=>{
  if(reduced){
   start=undefined;
   if(!choosing||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return false;
   start=performance.now();from={...mix};
  }
  if(start===undefined)return false;
  const f=easedProgress(performance.now()-start);
  const dusk=+(target.period==='dusk');
  const goal={cloud:weather.cloud,wet:weather.wet,rain:weather.rain,mist:weather.mist,
   dusk,night:+(target.period==='night'),afterglow:dusk*+(target.weather==='wet'),speed:target.speed};
  Object.assign(mix,interpolate(from,goal,f));
  if(exposure){
   const {renderer,from,to}=exposure;
   renderer.toneMappingExposure=from+(to-from)*f;
  }
  if(f===1){start=undefined;exposure=null;}
  return true;
 };
}
