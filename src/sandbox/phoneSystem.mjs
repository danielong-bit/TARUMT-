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
export function arrivals(seconds){
 return [['T250','Wangsa Maju LRT',480,120],['A','West Campus',360,235],['B','East Campus',540,315]]
 .map(([line,to,period,start])=>{
  const left=((start-seconds)%period+period)%period;
  return {line,to,eta:left<=15?'Due':Math.ceil(left/60)+' min'};
 });
}
export function walkRatio(mode,normal,width,height,dpr,scale,software){
 if(mode==='low')return Math.max(.45,normal*.78);
 if(mode!=='high'||software)return normal;
 // A higher ceiling still yields to the normal frame budget under load.
 const pixels=width*height;
 return Math.max(normal,Math.min(Math.max(1.15,dpr),1.75,Math.sqrt((pixels<=720000?1100000:4608000)/pixels))*scale);
}
const storageKey='tarumt.phone.v1';
export function preferences(reduced){
 let data={};
 try{data=JSON.parse(localStorage.getItem(storageKey))||{};}catch{}
 return {quality:['auto','high','low'].includes(data.quality)?data.quality:'auto',
  reduceMotion:typeof data.reduceMotion==='boolean'?data.reduceMotion:reduced,kids:data.kids===true};
}
export function savePrefs({quality,reduceMotion,kids}){
 try{localStorage.setItem(storageKey,JSON.stringify({quality,reduceMotion,kids}));}catch{}
}
export function soften(text){
 if(/empty lecture hall/i.test(text))return 'Time for a late snack?';
 if(/blind|on purpose|watch out/i.test(text))return 'Careful, let’s share the path!';
 if(/DSA|susah|Eh boy|Jangan lari/i.test(text))return 'Please wear long pants, shoes and your ID at Gate 1.';
 return text;
}
const escapeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function inbox(state){
 const messages=[];
 let unseen=0,lastTick=-1,elapsed=0;
 const rows=()=>arrivals(Math.floor(elapsed));
 function add({from,text}){
  messages.unshift({from,text,time:phoneTime(state.scene)});
  if(messages.length>36)messages.pop();
  unseen=Math.min(36,unseen+1);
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
 function view(){
  unseen=0;
  return '<h2>Messages</h2><div class="os-mail">'+messages.map(({from,time,text})=>
   '<article><header><strong>'+escapeText(from)+'</strong><time>'+time+'</time></header><p>'+
   escapeText(state.scene.kids?soften(text):text)+'</p></article>').join('')+'</div>';
 }
 return {tick,view,dispose:off,rows,get unseen(){return unseen;}};
}
export function shuttle(rows){
 return '<h2>Shuttle</h2><p class="os-muted">Gate 1 · Simulated arrivals</p>'+rows.map(({line,to,eta})=>
 '<div class="os-stop"><b>'+line+'</b><span>'+to+'</span><strong data-eta="'+line+'">'+eta+'</strong></div>').join('');
}
export function settings(scene){
 return '<h2>Settings</h2><section class="os-settings"><h3>Graphics quality</h3><div>'+
 ['auto','low','high'].map(q=>'<button data-quality="'+q+'" aria-pressed="'+(q===scene.quality)+'">'+q+'</button>').join('')+
 '</div><p>Walking resolution adapts to frame rate.</p>'+
 [['reduceMotion','Reduce motion','Less head bob and UI animation'],['kids','Kids mode','Gentler student and guard dialogue'],
 ['muted','Mute audio','Campus sounds and notifications']].map(([key,label,desc])=>
 '<button role="switch" data-pref="'+key+'" aria-checked="'+!!scene[key]+'"><span>'+label+'<small>'+desc+'</small></span><i></i></button>').join('')+'</section>';
}
export function lockScreen(scene){
 const current=scene.machine||'auto';
 return '<section class="os-lock"><h2>Time Machine</h2><div class="os-swipe">'+presets.map(([id,t,label,desc])=>
 '<button data-preset="'+id+'" aria-pressed="'+(scene.machine===id)+'"><span>'+(id==='auto'?phoneTime({machine:id}):t)+
 '</span><strong>'+label+'</strong><small>'+desc+'</small></button>').join('')+
 '</div><div class="os-dots">'+presets.map(([id,t,label])=>'<button data-jump="'+id+'" aria-label="'+label+'" aria-pressed="'+(id===current)+'">'+
 (id==='auto'?'Auto':t)+'</button>').join('')+'</div><p>Swipe to change time</p><button data-home>Unlock phone</button></section>';
}
