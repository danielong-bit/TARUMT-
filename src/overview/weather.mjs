import {campusProfile as ground} from '../campus-height.mjs';
import {TOUR_WEATHER} from '../tour-weather.mjs';
import {klHour} from '../student-flow.mjs';
import {button} from './tools.mjs';

export const periodAt=h=>h<6||h>=20?'night':h<8||h>=17?'dusk':'day';
export function weatherPanel({el,panel,env,light,camera}){
 const keys=Object.keys(TOUR_WEATHER);
 const box=panel('weather','光影天气',
  '<div class="oa-clock"><b></b><span>吉隆坡</span><input type="range" min="0" max="95" step="1" aria-label="小时"></div>'+
  '<div class="oa-choice">'+['清晨','午后','黄昏','夜晚'].map((v,i)=>button('t'+i,'',v)).join('')+'</div>'+
  '<div class="oa-choice oa-skies">'+keys.map(k=>button('wx-'+k,'',TOUR_WEATHER[k].label)).join('')+'</div>'+
  '<label>同步当地时间与人流<input type="checkbox" id="oa-sync"></label>');
 camera.overlay({hidePins:true,tap(){}});
 const input=box.querySelector('input'),clock=box.querySelector('b'),sync=el('sync');
 sync.checked=env.sync;
 const syncTime=()=>{env.hour=klHour();update();};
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
 [7,14,18.75,21].forEach((h,i)=>el('t'+i).onclick=()=>{sync.checked=false;env.hour=h;update();});
 for(const k of keys)el('wx-'+k).onclick=()=>{env.weather=k;update();};
 sync.onchange=()=>{if(sync.checked)syncTime();else env.sync=false;};
 const timer=setInterval(()=>{if(sync.checked)syncTime();},30000);
 update(false);return ()=>clearInterval(timer);
}
export function atmosphere(T,scene,sky,sun,plan,lite){
 // One batched set of warm windows and walkway lights. No per-lamp shadows.
 const bulbs=[];
 for(const w of plan.wings){
  const c=Math.cos(w.yaw),s=Math.sin(w.yaw);
  for(let i=-w.w/2+1.6;i<w.w/2;i+=4.1){
   for(const side of [-1,1]){
    const k=side*(w.d/2+.38);
    bulbs.push(w.x+c*i+s*k,ground(w.x,w.z)+w.h*.59,w.z-s*i+c*k);
   }
  }
 }
 for(const [kind,pts] of plan.roads)if(kind==='road'){
  for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i];
   if(i%4===0)bulbs.push(x,ground(x,z)+1,z);
  }
 }
 const geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(bulbs,3));
 const lamps=new T.Points(geometry,new T.ShaderMaterial({
  uniforms:{gain:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:'void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(1800./max(1.,-p.z),4.,12.);}',
  fragmentShader:'uniform float gain;void main(){float d=length(gl_PointCoord-.5);float f=exp(-d*d*23.)*.6+exp(-d*d*109.);gl_FragColor=vec4(1.,.79,.48,gain*f);}'
 }));
 scene.add(lamps);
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
  rain.visible=!!wet;lamps.visible=night||dusk;lamps.material.uniforms.gain.value=night?.98:.52;
  const phase=Math.PI*(hour-6)/14;
  sun.position.set(Math.cos(phase),Math.max(.18,Math.sin(phase)),-.29);
  sun.intensity=(night?.51:dusk?1.75:2.05)*(1-cloud*.61);
  sun.color.set(night?'#9bcaff':dusk?'#ffb471':'#fff0d3');
  sky.intensity=(night?.65:dusk?1.39:1.66)*(1-.19*cloud);
  sky.color.set(night?'#a1c3fc':dusk?'#ffdfce':'#fffefa').lerp(new T.Color('#c4d7f0'),cloud*.4);
  sky.groundColor.set(night?'#8baff0':'#cfdfef');
  scene.fog.color.set(night?'#233956':dusk?'#fad3ad':'#f3f6f4').lerp(new T.Color(night?'#334564':'#bac6d0'),cloud*.85);
  this.hour=hour;this.haze=mist;this.raining=rain.visible;
 };
}
