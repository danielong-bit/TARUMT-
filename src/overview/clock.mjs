import {klHour} from '../student-flow.mjs';

export const presets={day:9,noon:12,dusk:18.75,night:21};
export function lightPreset(mode='auto',now=Date.now()){
 const sync=mode==='auto',hour=sync?klHour(now):presets[mode];
 return {sync,manual:!sync,hour,weather:hour>=17||hour<6?'wet':'clear'};
}
export function lightMode({sync,hour}){
 if(sync)return 'auto';
 if(hour<6||hour>=20)return 'night';
 if(hour<8||hour>=17)return 'dusk';
 return hour>=11&&hour<14?'noon':'day';
}
export function nextLight(state){
 const order=['auto','day','noon','dusk','night'];
 return order[(order.indexOf(lightMode(state))+1)%order.length];
}
