import {presets} from './phoneSystem.mjs';
import './phoneShell.css';
import './phoneHome.css';

// Use a transparent, screen-aligned PNG with a clear centre, or keep the stock grip.
export const handOverlayUrl='';

export function hardware(layer,overlay=handOverlayUrl){
 layer.innerHTML=`<div class="sb-grip">
  <div class="sb-palm" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  <div class="os-case" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  <div class="sb-phone" role="dialog" aria-modal="true" aria-label="Campus phone" tabindex="-1">
   <div class="sb-title">
    <button class="os-time" data-app="lock" aria-label="Lock screen and time presets"><span></span></button>
    <button class="sb-speaker" aria-label="Live updates" data-app="shuttle"></button>
    <div class="os-signal" aria-label="5G, Wi-Fi, battery"><b>5G</b>
     <svg viewBox="0 0 48 14" aria-hidden="true">
      <path fill="currentColor" d="M0 5Q8-2 16 5L14 7Q8 2 2 7ZM3 8Q8 4 13 8L11 10Q8 8 5 10ZM6 11Q8 9 10 11L8 13Z"/>
      <rect stroke="currentColor" opacity=".6" x="21" y="2" width="23" height="11" rx="3"/>
      <rect fill="currentColor" x="23" y="4" width="16" height="7" rx="1.5"/>
      <path fill="currentColor" d="M46 5q3 2.5 0 5Z"/>
     </svg></div>
   </div>
   <div class="sb-screen"></div>
   <nav><button data-app="feed">Confessions</button><button data-app="wear">Wardrobe</button></nav>
   <button class="sb-home" data-home aria-label="Home screen"></button>
   <button class="sb-lightbox" aria-label="Close full photo" hidden></button>
  </div>
 </div>`;
 if(overlay){
  const photo=new Image();
  photo.alt='';photo.className='os-hand';
  photo.onload=()=>{layer.querySelector('.sb-palm').hidden=true;layer.firstChild.append(photo);};
  photo.src=overlay;
 }
}
export function installShell(layer,state,render,close){
 const grip=layer.querySelector('.sb-grip'),device=grip.querySelector('.sb-phone');
 let start,hideTimer,suppress=0;
 const still=()=>state.scene.reduceMotion||matchMedia('(prefers-reduced-motion: reduce)').matches;
 function finish(){
  clearTimeout(hideTimer);
  layer.hidden=true;layer.classList.remove('os-lowering');
 }
 function show(){
  finish();layer.hidden=false;device.classList.toggle('os-still',!!state.scene.reduceMotion);
  suppress=0;start=null;
 }
 function hide(){
  start=null;
  if(still()||!state.scene.walking||document.hidden)return finish();
  layer.classList.add('os-lowering');
  hideTimer=setTimeout(finish,205);
 }
 function select(id){
  state.emit('machine',id);
  paint();
 }
 function paint(){
  const scene=state.scene,hour=scene.hour;
  const sky=hour<6||hour>=19?'night':hour<10?'rush':'lunch';
  const key=scene.machine;
  device.dataset.sky=key||sky;
  device.dataset.auto=sky;
  if(device.dataset.tab!=='lock')return;
  for(const b of device.querySelectorAll('[data-preset]')){
   b.setAttribute('aria-pressed',String(b.dataset.preset===(key||sky)));
  }
  const selected=presets.find(row=>row[0]===key);
  const caption=device.querySelector('.os-scene-name');
  const value=selected?selected[2]:'Campus time';
  if(caption&&caption.textContent!==value)caption.textContent=value;
 }
 function home(){
  if(device.dataset.tab==='found')return close();
  if(device.dataset.tab!=='home'||device.querySelector('[data-find]'))render('home');
 }
 layer.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  suppress=0;
  const lock=device.dataset.tab==='lock'&&e.target.closest('.os-lock');
  if(!lock&&!e.target.closest('.sb-home'))return;
  start={id:e.pointerId,x:e.clientX,y:e.clientY,lock};
  e.target.setPointerCapture(e.pointerId);
 });
 layer.addEventListener('pointercancel',()=>start=null);
 layer.addEventListener('pointerup',e=>{
  if(!start||start.id!==e.pointerId)return;
  const {x,y,lock}=start;start=null;
  const dx=e.clientX-x,dy=e.clientY-y;
  if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;
  suppress=performance.now()+320;
  if(lock&&Math.abs(dx)>Math.abs(dy)){
   const at=presets.findIndex(row=>row[0]===device.querySelector('[aria-pressed=true][data-preset]')?.dataset.preset);
   select(presets[(Math.max(0,at)+(dx<0?1:4))%5][0]);
  }else if(dy<0)home();
  else if(dy>35)close();
 });
 function handle(e){
  if(layer.classList.contains('os-lowering')||e.detail&&performance.now()<suppress)return true;
  if(!grip.contains(e.target)){close();return true;}
  const b=e.target.closest('button');
  if(b?.hasAttribute('data-home')){home();return true;}
  if(b?.dataset.preset){select(b.dataset.preset);return true;}
  if(e.target.closest('.os-lock')){home();return true;}
  if(b?.hasAttribute('data-search')){
   render('search');device.querySelector('[data-find]').focus({preventScroll:true});return true;
  }
  return false;
 }
 layer.oninput=e=>{
  if(!e.target.matches('[data-find]'))return;
  const q=e.target.value.trim().toLowerCase();
  let count=0;
  for(const tile of device.querySelectorAll('.os-results [data-app]')){
   tile.hidden=!tile.dataset.keywords.includes(q);if(!tile.hidden)count++;
  }
  device.querySelector('.os-empty').hidden=count!==0;
 };
 return {show,hide,handle,paint,finish};
}
