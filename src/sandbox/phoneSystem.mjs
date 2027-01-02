import {conversations} from './messages.mjs';
import {campusTime} from './studentScreen.mjs';

export const presets=[
 ['auto','MYT','Auto','Real time in Kuala Lumpur'],
 ['rush','08:00','Morning Rush','Catch the morning crowd at Gate 1.'],
 ['lunch','12:30','Lunch Chaos','The canteens are filling up.'],
 ['rain','16:30','KL Rain','Storm clouds over Setapak.'],
 ['night','01:23','After Hours','Quiet paths and empty streets.']
];
export function phoneTime(scene,now=Date.now()){
 return campusTime(scene.machine==='auto'?((now/60000+480)%1440)/60:scene.hour);
}
/** @type {[string,string,number,number][]} */
const routes=[['T250','Wangsa Maju LRT',480,120],['A','West Campus',360,235],['B','East Campus',540,315]];
export function arrivals(seconds){
 return routes.map(([line,to,period,start])=>{
  const left=((start-seconds)%period+period)%period;
  return {line,to,eta:left<=15?'Due':Math.ceil(left/60)+' min'};
 });
}
export function walkRatio(mode,normal,width,height,dpr,scale,software){
 if(mode==='low')return Math.min(1,Math.max(.45,normal*.78));
 if(mode!=='high'||software)return normal;
 // A higher ceiling still yields to the normal frame budget under load.
 const pixels=width*height;
 return Math.max(normal,Math.min(Math.max(1.15,dpr),2,Math.sqrt((pixels<=720000?1100000:4608000)/pixels))*scale);
}
const storageKey='tarumt.phone.v1';
export function preferences(reduced){
 let data={};
 try{data=JSON.parse(localStorage.getItem(storageKey))||{};}catch{}
 return {quality:['auto','high','low'].includes(data.quality)?data.quality:'auto',
  reduceMotion:typeof data.reduceMotion==='boolean'?data.reduceMotion:reduced,kids:data.kids===true,festival:data.festival===true};
}
export function savePrefs({quality,reduceMotion,kids,festival}){
 try{localStorage.setItem(storageKey,JSON.stringify({quality,reduceMotion,kids,festival}));}catch{}
}
export function soften(text){
 if(/empty lecture hall/i.test(text))return 'Time for a late snack?';
 if(/blind|on purpose|watch out/i.test(text))return 'Careful, let’s share the path!';
 if(/DSA|susah|Eh boy|Jangan lari/i.test(text))return 'Please wear long pants, shoes and your ID at Gate 1.';
 return text;
}
export function inbox(state){
 const messages=[];
 let lastTick=-1,elapsed=0;
 const rows=()=>arrivals(Math.floor(elapsed));
 function add({from,to=undefined,text}){
  messages.unshift({from,to,text,time:phoneTime(state.scene),unread:from!=='You'});
  if(messages.length>36)messages.pop();
  state.emit('phoneRefresh','messages');
 }
 const off=state.on('mobileMessage',add);
 add({from:'Jun',text:'Lunch at Yum Yum? I saved you a seat by the fan.'});
 add({from:'Shuttle',text:'T250 to Wangsa Maju LRT in 2 min. Meet at Gate 1.'});
 function tick(dt){
  if(!state.scene.walking)return;
  elapsed+=dt;
  const tick=Math.floor(elapsed);
  if(tick===lastTick)return;
  lastTick=tick;
  if(tick%480===105){
   add({from:'Shuttle',text:'T250 is pulling in at Gate 1.'});
   state.emit('mobileEvent',{text:'T250 · Due now',app:'shuttle'});
  }
  if(tick%130===48){
   const lines=['Who ordered teh ais from the sky?','Library level 2 is freezing. Bring a jacket!','Guard saw my selipar before he saw me.'];
   const afterHours=state.scene.machine==='night';
   const text=afterHours?(state.scene.kids?'Time for a late snack?':'Who left the lights on in that empty lecture hall?'):lines[Math.floor(tick/130)%lines.length];
   add({from:'Mei',text});
  }
 }
 const chat=conversations(state,messages,text=>state.scene.kids?soften(text):text,()=>phoneTime(state.scene));
 return {tick,...chat,dispose:off,rows,get unseen(){return messages.filter(m=>m.unread).length;}};
}
const glyphs={
 quality:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 reduceMotion:'<path d="M3 6h8m-9 6h5m-4 6h8"/><circle cx="15" cy="12" r="6"/>',
 festival:'<rect x="4" y="5" width="16" height="13" rx="6"/><path d="M9 2h6M9 21h6M4 12h16M12 5v13"/>',
 kids:'<circle cx="12" cy="12" r="9"/><path d="M9 10v1m6-1v1m-6 4q3 3 6 0M12 3q-3 3 1 4"/>',
 muted:'<path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3Z"/><path d="M16 9q3 3 0 6m3-9q5 6 0 12"/>',
 bus:'<rect x="4" y="3" width="16" height="16" rx="4"/><path d="M4 12h16M9 6h6M7 19v2m10-2v2M8 15h.1m7.9 0h.1"/>',
 check:'<path d="m5 12 4 4L19 6"/>'
};
const icon=name=>`<svg aria-hidden="true" viewBox="0 0 24 24">${glyphs[name]}</svg>`;

export function shuttle(rows,alert){
 return `<h2>Shuttle</h2><div class="os-board">
  <div class="os-station">Gate 1 <span>Simulated arrivals</span></div>
  ${alert?'<div class="os-night-bus">'+String(alert).replaceAll("&","&amp;").replaceAll("<","&lt;")+'</div>':""}
  ${rows.map(({line,to,eta})=>{
   const loop=line!=='T250';
   return `<section class="os-route ${loop?'os-loop':''}">
    <div><b>${icon('bus')}${loop?'Campus Loop '+line:line}</b>
     <strong data-eta="${line}" aria-live="polite">${eta}</strong></div>
    <ol><li>Gate 1</li><li>${line==='A'?'Block H <span>· '+to+'</span>':to}</li></ol>
   </section>`;
  }).join('')}
 </div>`;
}

export function settings(scene){
 const switches=[['reduceMotion','Reduce Motion'],['kids','Kids Mode'],['festival','Festival'],['muted','Sound']];
 return `<h2>Settings</h2><div class="os-settings">
  <section role="group" aria-label="Graphics Quality">
   <div class="os-setting">${icon('quality')}Graphics Quality</div>
   <div class="os-quality">${['Auto','Low','High'].map(label=>{
    const key=label.toLowerCase();
    return `<button data-quality="${key}" aria-pressed="${key===(scene.quality??'auto')}">${label}</button>`;
   }).join('')}</div>
  </section>
  <p>Walking resolution adapts to frame rate.</p>
  <section>${switches.map(([key,label])=>`<button class="os-setting" role="switch" data-pref="${key}" aria-checked="${key==='muted'?!scene.muted:!!scene[key]}">
    ${icon(key)}${label}<i aria-hidden="true"></i></button>`).join('')}
  </section>
  <p>Kids Mode softens student and guard dialogue. Festival lights up campus with lanterns.</p>
 </div>`;
}

export function wardrobe(outfit,selipar,trainers){
 const looks=[
  ['violator',selipar,'Violator','Guard Risk','Short Pants','Selipar','No ID'],
  ['compliant',trainers,'Compliant','Gate 1 Safe','Long Pants','Trainers','Student ID']
 ];
 return `<h2>Wardrobe</h2><div class="sb-outfits">${looks.map(([id,src,title,badge,pants,shoes,card])=>{
  const active=outfit===id;
  return `<button data-wear="${id}" aria-pressed="${active}" ${active?'disabled':''}>
   <span class="os-look"><b>${badge}</b><img src="${src}" alt=""></span>
   <strong>${title}</strong>
   <span class="os-pieces">T-shirt · ${pants}<br>${shoes} · ${card}</span>
   <span class="os-wear">${active?icon('check')+' Wearing':'Wear Now'}</span>
  </button>`;
 }).join('')}</div>`;
}
export function lockScreen(scene){
 const date=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kuala_Lumpur',
  weekday:'short',day:'numeric',month:'short'}).format(new Date());
 return `<section class="os-lock">
  <div class="os-date">${date} · TAR UMT · Gate 1</div>
  <strong data-os-clock>${phoneTime(scene)}</strong>
  <div class="os-scene-name"></div>
  <div class="os-photos">${presets.map(([id,t,label])=>
   `<button data-preset="${id}" aria-pressed="${scene.machine===id}" aria-label="${label}">
    <i></i><span>${id==='auto'?'Auto':t}</span></button>`).join('')}</div>
  <small>Swipe up to open</small>
 </section>`;
}
