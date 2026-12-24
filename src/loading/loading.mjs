// One modal owns the shared canvas. Only a frame from the requested view
// can dismiss it. An aerial frame may still be drawn during a walking load.
export function campusLoading({reduce=false,qa=false}={}){
 const view=document.getElementById('loading-view');
 const label=document.getElementById('loading-status'),cancel=document.getElementById('loading-cancel');
 const retry=document.getElementById('loading-retry');
 let pending=null,timer,fade,first=true,lost=false;
 function clear(){
  clearTimeout(timer);
  if(fade){fade.cancel();fade=null;}
  cancel.onclick=null;cancel.hidden=true;
  view.onclick=null;
 }
 function close(){
  clear();pending=null;first=false;
  if(view.open)view.close();
 }
 function fail(message){
  clear();pending=null;view.dataset.error='';
  label.textContent=message;retry.hidden=false;
  if(!view.open)view.showModal();
 }
 function begin(scene,message,{delay=0,onCancel}={}){
  if(lost||view.hasAttribute('data-error'))return;
  clear();pending=scene;
  label.textContent=message;
  cancel.hidden=!onCancel;cancel.onclick=onCancel??null;
  if(view.open){if(onCancel)cancel.focus({preventScroll:true});return;}
  const show=()=>view.showModal();
  if(delay)timer=setTimeout(show,delay);else show();
 }
 function rendered(scene){
  if(!pending||lost||view.hasAttribute('data-error')||pending!==scene&&pending!=='restore')return;
  clear();pending=null;
  if(!view.open||reduce||qa||!view.animate){close();return;}
  // Finish the opening reveal on a fast cached visit. Once the first
  // frame is ready a tap can skip it. Never hold up later transitions.
  const reveal=view.querySelector('.kl-original').getAnimations?.()[0];
  const delay=first&&reveal?Math.max(0,reveal.effect.getComputedTiming().endTime-reveal.currentTime):0;
  view.onclick=close;
  fade=view.animate([{opacity:1},{opacity:0}],{duration:240,delay,easing:'ease-out',fill:'forwards'});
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
  progress(message,scene='world'){
   if(pending===scene&&!view.hasAttribute('data-error')&&label.textContent!==message)label.textContent=message;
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

// Non-blocking panels reuse the same artwork in place, without hiding the
// rest of the map. A separate SVG image keeps path IDs local to each copy.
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

// Wait until a large photo or guide image really needs a placeholder.
// Do not cover a cached thumbnail or replace the image's error handler.
export function campusImage(image,url){
 // Let the compositor present the dialog before decoding embedded photos.
 // The browser still displays the full-resolution original image.
 image.decoding='async';
 image.src=url;
 if(image.complete||!image.ownerDocument)return;
 const timer=setTimeout(()=>{
  if(!image.isConnected||image.complete)return;
  image.style.background='#fff url("'+logoUrl()+'") center / min(72%, 260px) auto no-repeat';
 },220);
 function finish(){
  clearTimeout(timer);
  image.style.removeProperty('background');
  image.removeEventListener('load',finish);
  image.removeEventListener('error',finish);
 }
 image.addEventListener('load',finish);
 image.addEventListener('error',finish);
}
