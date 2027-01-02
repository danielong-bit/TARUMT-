export function startsInOverview(query,qa=false){
 return (!qa||query.has('overview'))&&query.get('autostart')!=='1'&&!query.has('classic');
}

// One modal owns the shared canvas; only a frame from the requested scene dismisses it.
export function campusLoading({reduce=false,qa=false}={}){
 const view=/** @type {HTMLDialogElement & {setFlightProgress?:(n:number)=>void}} */(document.getElementById('loading-view'));
 const label=document.getElementById('loading-status'),cancel=document.getElementById('loading-cancel');
 const retry=document.getElementById('loading-retry');
 const meter=document.getElementById('loading-percent');
 let pending=null,timer,fade,first=true,lost=false,percent=-1;
 function setProgress(next){
  if(percent===next)return;
  percent=next;
  view.style?.setProperty?.('--campus-progress',String(percent/100));
  if(meter){meter.textContent=percent+'%';meter.setAttribute('aria-valuenow',String(percent));}
  view.setFlightProgress?.(percent);
 }
 function clear(){
  clearTimeout(timer);
  if(fade){fade.cancel();fade=null;}
  cancel.onclick=null;cancel.hidden=true;view.onclick=null;
 }
 function close(){
  clear();pending=null;first=false;
  if(view.open)view.close();
 }
 function showModal(){
  if(!view.open)view.showModal();
 }
 function fail(message){
  clear();pending=null;view.dataset.error='';
  label.textContent=message;retry.hidden=false;
  if(!view.open)view.showModal();
 }
 function begin(scene,message,{delay=0,onCancel=undefined,fraction=0}={}){
  if(lost||view.hasAttribute('data-error'))return;
  // A cold walk changes from geometry to graphics under the same modal.
  if(pending!==scene)setProgress(0);
  if(fraction>0)setProgress(Math.max(percent,Math.min(99,Math.round(fraction*100))));
  clear();pending=scene;label.textContent=message;
  cancel.hidden=!onCancel;cancel.onclick=onCancel??null;
  if(view.open){if(onCancel)cancel.focus({preventScroll:true});return;}
  if(delay)timer=setTimeout(showModal,delay);else showModal();
 }
 function rendered(scene){
  if(!pending||lost||view.hasAttribute('data-error')||pending!==scene&&pending!=='restore')return;
  clear();pending=null;setProgress(100);
  if(!view.open||reduce||qa||!view.animate){close();return;}
  const reveal=view.querySelector?.('.kl-original')?.getAnimations?.()[0];
  const delay=first&&reveal?Math.max(0,Number(reveal.effect.getComputedTiming().endTime)-Number(reveal.currentTime)):0;
  view.onclick=close;
  fade=view.animate([{opacity:1},{opacity:0}],{duration:220,delay,easing:'ease-out',fill:'forwards'});
  fade.onfinish=close;
 }
 document.addEventListener('keydown',event=>{
  if(!view.open)return;
  event.stopPropagation();
  if(event.key==='Escape'&&!cancel.hidden){event.preventDefault();cancel.click();}
  else if(fade&&['Enter',' ','Escape'].includes(event.key)){event.preventDefault();close();}
 },true);
 return {
  begin,rendered,fail,
  get visible(){return view.open;},get failed(){return view.hasAttribute('data-error');},
  progress(message,scene='world',fraction){
   if(pending!==scene||view.hasAttribute('data-error'))return;
   if(message&&label.textContent!==message)label.textContent=message;
   if(Number.isFinite(fraction))setProgress(Math.max(percent,Math.min(99,Math.round(fraction*100))));
  },
  cancel(){if(pending==='world'&&!lost&&!view.hasAttribute('data-error'))close();},
  monitor(canvas){
   canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    begin('restore','Waiting for graphics to recover…');
    lost=true;retry.hidden=false;
   });
   canvas.addEventListener('webglcontextrestored',()=>{
    lost=false;
    if(view.hasAttribute('data-error')){retry.hidden=false;return;}
    retry.hidden=true;label.textContent='Restoring graphics…';
   });
  }
 };
}

export {afterPaint as paintLoading} from '../build-stages.mjs';

let emblem;
function logoUrl(){
 return emblem??='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(
  new XMLSerializer().serializeToString(document.querySelector('#loading-view .kl-mark'))
 );
}
export function localLoading(element,message){
 const image=new Image();
 image.alt='';image.className='kl-local';image.src=logoUrl();
 element.replaceChildren(image,message);
}
export function campusImage(image,url){
 image.decoding='async';image.src=url;
 if(image.complete||!image.ownerDocument)return;
 const timer=setTimeout(()=>{
  if(!image.isConnected||image.complete)return;
  image.style.background='#fff url("'+logoUrl()+'") center / min(72%, 260px) auto no-repeat';
 },220);
 const finish=()=>{
  clearTimeout(timer);image.style.removeProperty('background');
  image.removeEventListener('load',finish);image.removeEventListener('error',finish);
 };
 image.addEventListener('load',finish);image.addEventListener('error',finish);
}
