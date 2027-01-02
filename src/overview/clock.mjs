import {klHour} from '../student-flow.mjs';

export const presets={day:9,dusk:18.75,night:21};
export function lightPreset(mode='auto',now=Date.now()){
 const sync=mode==='auto',hour=sync?klHour(now):presets[mode];
 return {sync,manual:!sync,hour,weather:hour>=17||hour<6?'wet':'clear'};
}
export function lightMode({sync=false,hour}){
 if(sync)return 'auto';
 if(hour<6||hour>=20)return 'night';
 if(hour<8||hour>=17)return 'dusk';
 return 'day';
}
export function nextLight(state,now=Date.now()){
 // Auto takes the place of its matching preset in the shortcut cycle.
 // The picker still allows a deliberate switch to any fixed hour.
 const order=['day','dusk','night'];
 const current=lightMode({hour:state.hour});
 const next=order[(order.indexOf(current)+1)%order.length];
 return !state.sync&&next===lightMode({hour:klHour(now)})?'auto':next;
}
