import {presets} from './phoneSystem.mjs';
import './phoneShell.css';
import './phoneHome.css';
import './handheld.css';
import {restoreWallpaper} from './wallpaper.mjs';

// Use a transparent, screen-aligned PNG with a clear centre, otherwise leave the frame bare.
export const handOverlayUrl='';

export function hardware(layer,overlay=handOverlayUrl){
 layer.innerHTML=`<div class="sb-grip">
  <div class="os-case" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  <div class="sb-phone" role="dialog" aria-label="Campus phone" tabindex="-1">
   <div class="sb-title">
    <button class="os-time" data-app="lock" aria-label="Lock screen and time presets"><span></span></button>
    <button class="os-back" data-home>‹ Home</button>
    <button class="sb-speaker" aria-label="Live updates" data-app="shuttle"></button>
    <button class="os-signal" aria-expanded="false" aria-label="Control Center · 5G, Wi-Fi, battery"><b>5G</b>
     <svg viewBox="0 0 48 14" aria-hidden="true">
      <path fill="currentColor" d="M0 5Q8-2 16 5L14 7Q8 2 2 7ZM3 8Q8 4 13 8L11 10Q8 8 5 10ZM6 11Q8 9 10 11L8 13Z"/>
      <rect stroke="currentColor" opacity=".6" x="21" y="2" width="23" height="11" rx="3"/>
      <rect fill="currentColor" x="23" y="4" width="16" height="7" rx="1.5"/>
      <path fill="currentColor" d="M46 5q3 2.5 0 5Z"/>
     </svg></button>
   </div>
   <div class="sb-screen"></div>
   <button class="sb-home" data-home aria-label="Home screen"></button>
   <button class="sb-lightbox" aria-label="Close full photo" hidden></button>
  </div>
  <button class="os-put" type="button" aria-label="Put away"><svg viewBox="0 0 24 24" width="25" height="25"><path d="m5 9 7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
 </div>`;
 if(overlay){
  const photo=new Image();
  photo.alt='';photo.className='os-hand';
  photo.onload=()=>layer.firstElementChild.append(photo);
  photo.src=overlay;
 }
}
export function installShell(layer,state,render,close,homePreview){
 const grip=layer.querySelector('.sb-grip'),device=grip.querySelector('.sb-phone');
 const screen=device.querySelector('.sb-screen');
 restoreWallpaper(device);
 let start,hideTimer,suppress=0,angle,tilt=0,spring=0,phase=0,bob=0;
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 const still=()=>state.scene.reduceMotion||calm.matches;
 function finish(){
  clearTimeout(hideTimer);
  layer.hidden=true;layer.classList.remove('os-lowering');
 }
 function show(){
  finish();layer.hidden=false;device.classList.toggle('os-still',!!state.scene.reduceMotion);
  suppress=0;start=null;angle=undefined;tilt=spring=bob=0;
  grip.style.rotate=grip.style.translate='';
 }
 function hide(){
  start=null;finger=null;resetDrag();
  if(!state.scene.walking||document.hidden)return finish();
  layer.classList.add('os-lowering');
  hideTimer=setTimeout(finish,still()?150:285);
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
 function motion(dt,camera){
  const yaw=camera.rotation.y;
  const d=yaw-(angle??yaw);angle=yaw;
  if(still()){
   if(grip.style.rotate)grip.style.rotate=grip.style.translate='';
   tilt=spring=bob=0;return;
  }
  const step=Math.min(.04,dt),speed=Math.min(1,(state.player.speed||0)/3);
  if(!speed&&bob<.002&&Math.abs(d)+Math.abs(tilt)+Math.abs(spring)<.002){
   if(grip.style.rotate)grip.style.rotate=grip.style.translate='';
   return;
  }
  phase+=step*(7+speed*5);bob+=(speed-bob)*(1-Math.exp(-10*step));
  spring=(spring+Math.max(-6,Math.min(6,Math.sin(d)*105))-tilt*125*step)*Math.exp(-13*step);
  tilt=Math.min(1.3,Math.max(-1.3,tilt+spring*step));
  const rotation=(tilt+.24*bob*Math.sin(phase*.5)).toFixed(2)+'deg';
  const shift='0px '+(bob*2.2*Math.cos(phase)).toFixed(1)+'px';
  if(grip.style.rotate!==rotation)grip.style.rotate=rotation;
  if(grip.style.translate!==shift)grip.style.translate=shift;
 }
 const reveal=document.createElement('div');
 reveal.className='os-reveal';reveal.inert=true;reveal.hidden=true;screen.before(reveal);
 function resetDrag(){
  reveal.hidden=true;
  reveal.replaceChildren();
  device.classList.remove('os-lifting');
  screen.style.transform=screen.style.borderRadius=screen.style.overflow='';
 }
 function home(){
  if(device.dataset.tab==='found')return render('home');
  if(device.dataset.tab!=='home'||device.querySelector('.os-controls:not([hidden])')){
   render('home');
   screen.animate(still()?[{opacity:.48},{opacity:1}]:[
    {transform:'scale(.92)',opacity:.35},{transform:'none',opacity:1}
   ],{duration:still()?150:280,easing:'cubic-bezier(.32,.72,0,1)'});
  }
 }
 function settle(){
  const transform=screen.style.transform;
  if(!transform||still())return resetDrag();
  const anim=screen.animate([{transform,borderRadius:screen.style.borderRadius},{transform:'none',borderRadius:'0px'}],
   {duration:235,easing:'cubic-bezier(.18,.9,.25,1.2)'});
  anim.onfinish=()=>{if(!start)resetDrag();};
 }
 layer.addEventListener('pointerdown',e=>{
  if(start||e.button!==0||e.target.closest('.os-controls'))return;
  suppress=0;
  const lock=device.dataset.tab==='lock',lens=!!e.target.closest('canvas[data-lens]');
  if(!lens&&!e.target.closest('.os-lock,.sb-home'))return;
  start={id:e.pointerId,x:e.clientX,y:e.clientY,lock,lens,time:e.timeStamp};
  e.target.setPointerCapture(e.pointerId);
 });
 layer.addEventListener('pointermove',e=>{
  if(!start||start.id!==e.pointerId)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  if(start.lens){
   const factor=screen.querySelector('[data-zoom="2"][aria-pressed=true]') ? .55 : 1;
   state.emit('phone:aim',{dx:dx*factor,dy:dy*factor});
   start.x=e.clientX;start.y=e.clientY;return;
  }
  if(still()||Math.abs(dx)>Math.abs(dy))return;
  const lift=Math.min(250,Math.max(0,-dy));
  if(lift>0&&reveal.hidden&&device.dataset.tab!=='home'){
   reveal.hidden=false;device.classList.add('os-lifting');
   if(!reveal.firstChild)reveal.innerHTML=homePreview();
  }
  screen.style.transform='translateY(-'+lift+'px) scale('+(start.lock?1:1-Math.min(.16,lift/560))+')';
  screen.style.borderRadius=Math.min(28,lift*.5)+'px';screen.style.overflow='hidden';
 });
 function cancel(e){
  if(start?.id===e.pointerId){start=null;settle();}
 }
 layer.addEventListener('pointercancel',cancel);
 layer.addEventListener('lostpointercapture',cancel);
 layer.addEventListener('pointerup',e=>{
  if(!start||start.id!==e.pointerId)return;
  const {x,y,lock,lens,time}=start;start=null;
  if(lens)return;
  const dx=e.clientX-x,dy=e.clientY-y;
  if(Math.max(Math.abs(dx),Math.abs(dy))<8){resetDrag();return;}
  suppress=performance.now()+260;
  if(lock&&Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>26){
   settle();
   const at=presets.findIndex(row=>row[0]===device.querySelector('[aria-pressed=true][data-preset]')?.dataset.preset);
   select(presets[(Math.max(0,at)+(dx<0?1:4))%5][0]);
  }else if(-dy>Math.abs(dx)&&(dy<=-40||(dy<-16&&-dy/(e.timeStamp-time)>.56))){
   resetDrag();home();
  }else settle();
 });
 // A thumb held on the joystick makes a second finger non-primary. Some
 // browsers suppress that finger's compatibility click. Forward only a short tap.
 let finger;
 layer.addEventListener('pointerdown',e=>{
  if(e.isPrimary||e.pointerType!=='touch'||finger)return;
  const el=e.target.closest('button,input:not([type=range])');
  if(el)finger={id:e.pointerId,x:e.clientX,y:e.clientY,el};
 });
 layer.addEventListener('pointercancel',e=>{if(finger?.id===e.pointerId)finger=null;});
 layer.addEventListener('pointerup',e=>{
  if(e.pointerId!==finger?.id)return;
  const {el,x,y}=finger;finger=null;
  if(Math.hypot(e.clientX-x,e.clientY-y)>8||!el.isConnected)return;
  e.preventDefault();suppress=performance.now()+240;
  if(el.matches('input'))el.focus();else el.click();
 });
 function handle(e){
  if(layer.classList.contains('os-lowering')||e.detail&&performance.now()<suppress)return true;
  if(e.target.closest('.os-put')){close();return true;}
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
  if(device.dataset.tab!=='search'||!e.target.matches('[data-find]'))return;
  const q=e.target.value.trim().toLowerCase();
  let count=0;
  for(const tile of device.querySelectorAll('.os-results [data-app]')){
   tile.hidden=!tile.dataset.keywords.includes(q);if(!tile.hidden)count++;
  }
  device.querySelector('.os-empty').hidden=count!==0;
 };
 return {show,hide,handle,paint,finish,motion};
}
