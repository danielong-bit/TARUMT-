import {phoneAnomalyEvents as phone,sandboxEvents} from './contracts.mjs';
import './phoneControl.css';

const paths={
 music:'M9 18V6l11-2v12M9 9l11-2M9 18a3 2 0 1 1-6 0 3 2 0 1 1 6 0M20 16a3 2 0 1 1-6 0 3 2 0 1 1 6 0',
 torch:'M6 3h12v4l-3 4v10H9V11L6 7ZM6 7h12m-6 6v2',
 muted:'M4 10v5h4l5 5V5l-5 5ZM17 10l5 5m-5 0 5-5',
 brightness:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2m10-10h-2M4 12H2m3-7 1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 volume:'M3 10v5h4l5 5V5l-5 5ZM16 9q3 3 0 6m3-9q6 6 0 12'
};
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[id]+'"/></svg>';
const slider=(key,name)=>'<label>'+icon(key)+'<input aria-label="'+name+'" type="range" data-adjust="'+key+'" min="0" max="100"></label>';

export function controlCenter(device,state){
 const {scene}=state,trigger=device.querySelector('.os-signal'),screen=device.querySelector('.sb-screen');
 const center=document.createElement('section');
 center.className='os-controls';
 center.setAttribute('aria-label','Control Center');
 center.hidden=true;
 center.innerHTML=`<div class="os-panel">
  <button data-control="music">${icon('music')}<span><small>Campus Radio</small>TAR UMT Walk Loop</span><b></b></button>
  <button data-control="torch">${icon('torch')}Flashlight</button>
  <button data-control="muted">${icon('muted')}Mute</button>
  ${slider('brightness','Brightness')}${slider('volume','Volume')}
 </div><button class="os-dismiss" aria-label="Close Control Center"></button>`;
 device.append(center);
 let music=false,brightness=1;
 function sync(){
  const values={music,torch:!!scene.flashlight,muted:!!scene.muted};
  for(const button of center.querySelectorAll('[data-control]'))
   button.setAttribute('aria-pressed',String(values[button.getAttribute('data-control')]));
  center.querySelector('b').textContent=music?'Ⅱ':'▶';
  /** @type {HTMLInputElement} */(center.querySelector('[data-adjust=volume]')).value=String(Math.round(100*(scene.volume??1)));
  /** @type {HTMLInputElement} */(center.querySelector('[data-adjust=brightness]')).value=String(Math.round(100*brightness));
 }
 function show(open){
  if(open===!center.hidden)return;
  center.hidden=!open;
  screen.inert=open;
  trigger.setAttribute('aria-expanded',String(open));
  if(open){sync();center.querySelector('button').focus({preventScroll:true});}
 }
 // Pointer capture keeps the pull gesture local to the right status area.
 let start;
 trigger.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  start=e.clientY;trigger.setPointerCapture(e.pointerId);
 };
 trigger.onpointercancel=()=>start=null;
 trigger.onpointerup=e=>{if(start!=null&&e.clientY-start>22)show(true);start=null;};
 trigger.onclick=e=>{e.stopPropagation();show(true);};
 center.onclick=e=>{
  e.stopPropagation();
  if(!(e.target instanceof Element))return;
  const key=e.target.closest('button')?.dataset.control;
  if(key==='torch')state.emit(phone.flashlight,!scene.flashlight);
  else if(key==='muted'){
   scene.muted=!scene.muted;state.emit('preference','muted');
   screen.querySelector('[data-pref=muted]')?.setAttribute('aria-checked',String(!scene.muted));
  }else if(key==='music'){
   music=!music;state.emit(sandboxEvents.sfx,{key:'music',active:music});
  }else if(e.target===center||e.target.closest('.os-dismiss'))show(false);
  sync();
 };
 center.oninput=e=>{
  e.stopPropagation();
  if(!(e.target instanceof HTMLInputElement))return;
  const value=e.target.valueAsNumber/100;
  if(e.target.dataset.adjust==='volume'){
   scene.volume=value;state.emit('phone:volume',value);
  }else{
   brightness=value;
   device.style.setProperty('--os-dim',String(.68*(1-value)));
  }
 };
 device.addEventListener('keydown',e=>{
  if(!center.hidden&&e.key==='Escape'){e.stopPropagation();show(false);trigger.focus();}
 });
 return {hide:()=>show(false),sync(){if(!center.hidden)sync();},dispose(){
  if(music)state.emit(sandboxEvents.sfx,{key:'music',active:false});
  center.remove();
 }};
}
