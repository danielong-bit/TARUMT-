import {lightPreset} from '../overview/clock.mjs';
import {withLightFade} from '../light-transition.mjs';

// Keep phone presets separate from the existing general-purpose light picker.
const slots={
 rush:[8,'clear'],lunch:[12.5,'clear'],rain:[16.5,'rain'],night:[1+23/60,'clear']
};
export function machineLight(key,now){
 if(key==='auto')return lightPreset('auto',now);
 if(!Object.hasOwn(slots,key))return null;
 const [hour,weather]=slots[key];
 return {hour,weather,sync:false,manual:true};
}
export function machineAt(hour,weather,sync){
 if(sync)return 'auto';
 for(const [key,[at,sky]] of Object.entries(slots)){
  if(hour===at&&weather===sky)return key;
 }
 return null;
}
export function connectMachine(state,apply){
 return state.on('machine',key=>{
  const preset=machineLight(key);
  if(!preset)return;
  const change=()=>apply(preset);
  if(state.scene.reduceMotion)change();
  else withLightFade(change);
 });
}
