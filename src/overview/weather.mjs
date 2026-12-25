import {evening} from '../campus-evening.mjs';
import {windowLight} from './windows.mjs';
import {citySky} from '../evening-sky.mjs';
import {TOUR_WEATHER} from '../tour-weather.mjs';
import {lightPreset} from './clock.mjs';
import {button} from './tools.mjs';

export const periodAt=h=>h<6||h>=20?'night':h<8||h>=17?'dusk':'day';
export function weatherPanel({el,panel,env,light,camera}){
 const keys=Object.keys(TOUR_WEATHER);
 const box=panel('weather','Lighting and weather',
  '<div class="oa-clock"><b></b><span>Kuala Lumpur</span><input type="range" min="0" max="95" step="1" aria-label="Hour"></div>'+
  '<div class="oa-choice">'+['Day','Noon','Afterglow','Night'].map((v,i)=>button('t'+i,'',v)).join('')+'</div>'+
  '<div class="oa-choice oa-skies">'+keys.map(k=>button('wx-'+k,'',TOUR_WEATHER[k].label)).join('')+'</div>'+
  '<label>Sync Malaysia time<input type="checkbox" id="oa-sync"></label>');
 camera.overlay({hidePins:true,tap(){}});
 const input=box.querySelector('input'),clock=box.querySelector('b'),sync=el('sync');
 sync.checked=env.sync;
 const syncTime=()=>{Object.assign(env,lightPreset('auto'));update(false);};
 function update(manual=true){
  if(manual)env.manual=true;
  env.sync=sync.checked;
  input.value=env.hour*4;
  clock.textContent=[Math.floor(env.hour),env.hour%1*60].map(v=>String(v).padStart(2,'0')).join(':');
  clock.parentElement.dataset.time=periodAt(env.hour);
  for(const k of keys)el('wx-'+k).setAttribute('aria-pressed',env.weather===k);
  light();
 }
 input.oninput=()=>{sync.checked=false;env.hour=input.value/4;update();};
 ['day','noon','dusk','night'].forEach((mode,i)=>el('t'+i).onclick=()=>{sync.checked=false;Object.assign(env,lightPreset(mode));update();});
 for(const k of keys)el('wx-'+k).onclick=()=>{sync.checked=false;env.weather=k;update();};
 sync.onchange=()=>{if(sync.checked)syncTime();else update();};
 const timer=setInterval(()=>{if(sync.checked)syncTime();},30000);
 update(false);return ()=>clearInterval(timer);
}
export function atmosphere(T,scene,sky,sun,plan,lite,avenues){
 const windows=windowLight(T,scene,plan);
 const twilight=citySky(T,scene);
 const n=lite?160:410,streaks=[];
 for(let i=0;i<n;i++){
  const x=Math.sin(i*71.41)*1.12,y=(i*.618%1)*2;
  streaks.push(x,y,0,x+.0021,y+.023,.023);
 }
 const streakGeo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(streaks,3));
 const rain=new T.LineSegments(streakGeo,new T.ShaderMaterial({
  uniforms:{time:{value:0}},transparent:true,depthTest:false,depthWrite:false,
  vertexShader:'uniform float time;void main(){float f=mod(position.y-position.z-time,2.06)-1.03;gl_Position=vec4(position.x+.09*f,f+position.z,0.,1.);}',
  fragmentShader:'void main(){gl_FragColor=vec4(.78,.87,.98,.42);}'
 }));
 rain.frustumCulled=false;rain.renderOrder=500;
 rain.onBeforeRender=()=>{rain.material.uniforms.time.value=performance.now()*.0015;};scene.add(rain);
 return function light({hour,weather}){
  const {cloud,mist,rain:wet}=TOUR_WEATHER[weather];
  const night=periodAt(hour)==='night',dusk=periodAt(hour)==='dusk';
  rain.visible=!!wet;
  const gain=night?1:dusk?.46:0;
  twilight(night,cloud,dusk);windows(gain);avenues.update(gain,TOUR_WEATHER[weather].wet);
  this.gateLighting(gain);
  this.boundary.mesh.material.color.setScalar(night?.19:1);
  const phase=Math.PI*(hour-6)/14;
  sun.position.set(Math.cos(phase),Math.max(.18,Math.sin(phase)),-.29);
  sun.intensity=(night?.51:dusk?1.75:hour>=11&&hour<14?2.45:2.05)*(1-cloud*.61);
  sun.color.set(night?'#9bcaff':dusk?'#ffb471':'#fff0d3');
  sky.intensity=(night?.65:dusk?1.39:1.66)*(1-.19*cloud);
  sky.color.set(night?'#a1c3fc':dusk?'#ffdfce':'#fffefa').lerp(new T.Color('#c4d7f0'),cloud*.4);
  sky.groundColor.set(night?'#8baff0':'#cfdfef');
  scene.fog.color.set(night?evening.fog:dusk?'#fad3ad':'#dae7ee').lerp(new T.Color(night?'#394863':'#bac6d0'),cloud*.85);
  this.night=night;this.hour=hour;this.haze=mist;this.raining=rain.visible;
 };
}
