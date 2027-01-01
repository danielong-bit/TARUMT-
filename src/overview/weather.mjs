import {skyTarget} from './light-fade.mjs';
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
  '<div class="oa-choice">'+['Day','Afterglow','Night'].map((v,i)=>button('t'+i,'',v)).join('')+'</div>'+
  '<div class="oa-choice oa-skies">'+keys.map(k=>button('wx-'+k,'',TOUR_WEATHER[k].label)).join('')+'</div>'+
  '<label>Sync Malaysia time<input type="checkbox" id="oa-sync"></label>');
 camera.overlay({hidePins:true,tap(){}});
 const input=box.querySelector('input'),clock=box.querySelector('b'),sync=el('sync');sync.checked=env.sync;
 const syncTime=()=>{Object.assign(env,lightPreset('auto'));update(false);};
 function update(manual=true){
  if(manual)env.manual=true;env.sync=sync.checked;input.value=env.hour*4;
  const minutes=Math.round(env.hour*60)%1440;
  clock.textContent=[Math.floor(minutes/60),minutes%60].map(v=>String(v).padStart(2,'0')).join(':');
  clock.parentElement.dataset.time=periodAt(env.hour);
  for(const k of keys)el('wx-'+k).setAttribute('aria-pressed',env.weather===k);
  light();
 }
 input.oninput=()=>{sync.checked=false;env.hour=input.value/4;update();};
 ['day','dusk','night'].forEach((m,i)=>el('t'+i).onclick=()=>{sync.checked=false;Object.assign(env,lightPreset(m));update();});
 for(const k of keys)el('wx-'+k).onclick=()=>{sync.checked=false;env.weather=k;update();};
 sync.onchange=()=>sync.checked?syncTime():update();
 const timer=setInterval(()=>{if(sync.checked)syncTime();},30000);
 update(false);return ()=>clearInterval(timer);
}
export function atmosphere(T,scene,sky,sun,plan,lite,avenues,timeline){
 const windows=windowLight(T,scene,plan,timeline),twilight=citySky(T,scene),streaks=[];
 for(let i=0;i<(lite?160:410);i++){const x=Math.sin(i*71.41)*1.12,y=(i*.618%1)*2;streaks.push(x,y,0,x+.0021,y+.023,.023);}
 const rain=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(streaks,3)),new T.ShaderMaterial({
  uniforms:{time:{value:0}},transparent:true,depthTest:false,depthWrite:false,
  vertexShader:'uniform float time;void main(){float f=mod(position.y-position.z-time,2.06)-1.03;gl_Position=vec4(position.x+.09*f,f+position.z,0.,1.);}',
  fragmentShader:'void main(){gl_FragColor=vec4(.78,.87,.98,.42);}'
 }));
 rain.frustumCulled=false;rain.renderOrder=500;rain.onBeforeRender=()=>{rain.material.uniforms.time.value=performance.now()*.0015;};scene.add(rain);
 const c1=new T.Color('#c4d7f0'),c2=new T.Color();
 const tint=new T.Color();
 return function light(env,mix=skyTarget(env)){
  const {cloud,mist,rain:wet,wet:w2,night,dusk,sunX,sunY,intensity}=mix;
  const gain=night+dusk*.46,day=1-night-dusk;
  const sunset=night===1?0:Math.min(1,dusk/(1-night));
  rain.visible=wet>.5;twilight(night,cloud,dusk);windows(gain);avenues.update(gain,w2);this.gateLighting(gain);this.boundary.setGlow(gain);
  sun.position.set(sunX,sunY,-.29);sun.intensity=intensity;
  sun.color.set('#fff0d3').lerp(tint.set('#ffb471'),sunset).lerp(tint.set('#9bcaff'),night);
  sky.intensity=(night*.65+dusk*1.39+day*1.66)*(1-.19*cloud);
  sky.color.set('#fffefa').lerp(tint.set('#ffdfce'),sunset).lerp(tint.set('#a1c3fc'),night).lerp(c1,cloud*.4);
  sky.groundColor.set('#cfdfef').lerp(tint.set('#8baff0'),night);
  scene.fog.color.set('#dae7ee').lerp(tint.set('#fad3ad'),sunset).lerp(tint.set(evening.fog),night)
   .lerp(c2.set('#bac6d0').lerp(tint.set('#394863'),night),cloud*.85);
  this.night=night>.5;this.hour=env.hour;this.haze=mist;this.raining=rain.visible;
 };
}
