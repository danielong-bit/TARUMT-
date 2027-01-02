import {sandboxEvents as events} from './contracts.mjs';
import {readLocal,writeLocal} from './phoneStorage.mjs';

export const goals=[
 ['Gate 1 Dress Code Menace','Get escorted out and posted on Confessions.',events.escortPost],
 ['Campus Phone Bandit','Knock a phone loose, pick it up and bin it.',events.bin],
 ['Teh Ice Summoner','Attract a cockroach or spray someone with tea.',events.roaches,events.spray],
 ['Toilet Stall Hero','Pass a tissue pack under the occupied door.',events.tissue],
 ['Yum Yum Part-Timer','Serve one order at the juice counter.',events.served],
 ['01:23 Night Survivor','Sign all five night patrol logbooks.',events.survived]
];
const key='tarumt.chaos.1';
export function progress(state,changed){
 const stored=readLocal(key,[]);
 const done=new Set(goals.map(row=>row[2]).filter(id=>Array.isArray(stored)&&stored.includes(id)));
 const save=name=>{
  const saved=writeLocal(key,JSON.stringify([...done]));
  changed(done,name,saved);
 };
 const off=goals.flatMap(([name,,...ids])=>ids.map(event=>state.on(event,()=>{
  if(done.has(ids[0]))return;
  done.add(ids[0]);save(name);
 })));
 changed(done,null,true);
 return {reset(){done.clear();save(null);},dispose(){off.forEach(fn=>fn());}};
}

export function bucket({state,hud,mobile}){
 const panel=document.createElement('aside');
 panel.className='chaos-list';
 panel.innerHTML=`<button type="button" class="chaos-open" aria-controls="chaos-sheet" aria-expanded="false">
 <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3h12v5a6 6 0 1 1-12 0zM6 5H2q0 6 5 6m11-6h4q0 6-5 6m-5 3v6m-5 1h10"/></svg>
 Campus 1 <b></b><i>›</i></button>
 <section id="chaos-sheet" hidden><header>Chaos Bucket List<button>Reset</button></header>
 <ol>${goals.map(([name,text])=>'<li><strong>'+name+'</strong><span>'+text+'</span></li>').join('')}</ol></section>`;
 const hint=document.createElement('div'),toast=document.createElement('div');
 toast.className='chaos-toast';toast.setAttribute('role','status');toast.hidden=true;
 hint.className='chaos-hint';hint.hidden=true;
 hud.append(panel,hint,toast);
 const [open,reset]=panel.querySelectorAll('button'),sheet=panel.querySelector('section');
 const rows=panel.querySelectorAll('li'),count=open.querySelector('b');
 let timer,confirm,hintTimer,started=false;
 const tracker=progress(state,(done,name,saved)=>{
  count.textContent='· '+done.size+'/6';
  rows.forEach((row,i)=>row.classList.toggle('won',done.has(goals[i][2])));
  if(name||!saved){
   if(name&&state.scene.phone)state.emit('mobileEvent',{text:'🏆 Chaos '+done.size+'/6 · '+name,app:'feed'});
   toast.textContent=(name?'🏆 Chaos '+done.size+'/6 · '+name:'Reset')+(saved?'':' · Session only');
   toast.hidden=false;clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,3300);
  }
 });
 function toggle(on){
  sheet.hidden=!on;open.setAttribute('aria-expanded',String(on));
  reset.textContent='Reset';clearTimeout(confirm);
 }
 open.onclick=()=>toggle(sheet.hidden);
 reset.onclick=()=>{
  if(reset.textContent==='Confirm'){tracker.reset();toggle(false);return;}
  reset.textContent='Confirm';confirm=setTimeout(()=>reset.textContent='Reset',2800);
 };
 const seen='tarumt.walkHint.1';
 function dismiss(){
  if(!hint.hidden){hint.hidden=true;clearTimeout(hintTimer);writeLocal(seen,'true');}
 }
 function input(e){
  dismiss();
  if(!sheet.hidden&&(e.key==='Escape'||e.type==='pointerdown'&&!panel.contains(e.target)))toggle(false);
 }
 const abort=new AbortController();
 for(const type of ['pointerdown','keydown'])window.addEventListener(type,input,{capture:true,signal:abort.signal});
 return {tick(dt,active){
  if(!active||state.scene.phone||state.scene.activity||state.scene.phase!=='PATROL'){
   if(!sheet.hidden)toggle(false);
   return;
  }
  if(started||hud.hidden||document.querySelector('#loading-view[open]'))return;
  started=true;
  if(readLocal(seen))return;
  hint.textContent=mobile?'Joystick + Drag · Tap Phone':'WASD + Drag · P for Phone';
  hint.hidden=false;hintTimer=setTimeout(dismiss,3000);
 },dispose(){
  tracker.dispose();abort.abort();clearTimeout(timer);clearTimeout(confirm);clearTimeout(hintTimer);
  panel.remove();hint.remove();toast.remove();
 }};
}
