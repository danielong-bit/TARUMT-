import {campusExposure} from '../daylight.mjs';
import {TOUR_WEATHER} from '../tour-weather.mjs';
import {easedProgress,interpolate,walkExposure} from '../light-transition.mjs';
import {lightMode} from './clock.mjs';

const states=new WeakMap();
export function skyTarget({hour,weather}){
 const {cloud,mist,wet,rain}=TOUR_WEATHER[weather];
 const period=lightMode({hour}),night=+(period==='night'),dusk=+(period==='dusk');
 const ph=Math.PI*(hour-6)/14;
 return {night,dusk,cloud,mist,wet,rain,sunX:Math.cos(ph),sunY:Math.max(.18,Math.sin(ph)),
  intensity:(night?.51:dusk?1.75:hour>=11&&hour<14?2.45:2.05)*(1-cloud*.61),
  exposure:campusExposure(hour)};
}
export function fadeOverview({model,camera,env,renderer,motion,active}){
 const prev=states.get(camera);
 if(prev?.frame)cancelAnimationFrame(prev.frame);
 const target=skyTarget(env),from=prev?.mix;
 const state={frame:0,mix:target},start=performance.now();
 states.set(camera,state);
 if(!active())walkExposure(renderer,target.exposure);
 function draw(f){
  state.mix=f===1?target:interpolate(from,target,f);
  model.light(env,state.mix);
  if(active()){
   renderer.toneMappingExposure=state.mix.exposure;
   camera.schedule();
  }
 }
 function step(now){
  state.frame=0;
  if(!active()){draw(1);renderer.toneMappingExposure=target.exposure;return;}
  const f=easedProgress(now-start);
  draw(f);
  if(f<1)state.frame=requestAnimationFrame(step);
 }
 if(!from||!active()||(motion?.reduceMotion??matchMedia('(prefers-reduced-motion: reduce)').matches)||
    Object.keys(target).every(k=>target[k]===from[k]))draw(1);
 else step(start);
}
