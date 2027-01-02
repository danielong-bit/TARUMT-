import {phoneAnomalyEvents as anomaly} from './contracts.mjs';
import {campusTime} from './studentScreen.mjs';
import {selfieRig} from './selfie.mjs';
import {wallpaper} from './wallpaper.mjs';
import {readPhotos,storePhoto} from './phoneStorage.mjs';

const LIMIT=18;

const icons={
 flip:'M4 10a8 8 0 0 1 14-3l2 3m0-6v6h-6M20 14a8 8 0 0 1-14 3l-2-3m0 6v-6h6',
 gallery:'M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4M15 8a1 1 0 1 0 .01 0',
 flash:'M14 2 4.5 13h6L9 22l10-12h-6Z',
 back:'M15 5 8 12l7 7',
 camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 0-8 0 4 4 0 0 0 8 0',
 save:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6'
};
const icon=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
const image=p=>`<img src="${p.src}" decoding="async" alt="${p.label} at ${p.time}">`;
const thumb=p=>p?image(p):icon('gallery');

// A single crop shared by the lens and the JPEG. Read the graded frame
// before WebGL discards it. The camera does not render a second scene.
export function copyFrame(source,target,{zoom,ratio,flash,ghost=false},limit=800){
 const {width,height}=source;
 if(!width||!height)throw new Error('No frame');
 const w=Math.min(width,height*ratio)/zoom,h=w/ratio;
 const scale=Math.min(1,limit/Math.max(w,h));
 const widthOut=Math.max(1,Math.round(w*scale)),heightOut=Math.max(1,Math.round(h*scale));
 if(target.width!==widthOut)target.width=widthOut;
 if(target.height!==heightOut)target.height=heightOut;
 const ctx=target.getContext('2d',{alpha:false});
 ctx.filter=flash?'brightness(1.25) contrast(1.04)':'none';
 ctx.drawImage(source,(width-w)/2,(height-h)/2,w,h,0,0,target.width,target.height);
 if(ghost)drawSilhouette(ctx,target.width,target.height,zoom);
}

// A camera-only exposure, recorded in the same crop as the preview.
function drawSilhouette(ctx,w,h,zoom){
 ctx.save();ctx.filter='none';
 const k=Math.min(h,w)*.0038*zoom;
 ctx.translate(w*(.5+.15*zoom),h*.48);ctx.scale(k,k);
 ctx.fillStyle='#06070b';ctx.globalAlpha=.79;
 ctx.shadowColor='#141225';ctx.shadowBlur=6*k;
 ctx.beginPath();
 ctx.moveTo(-8,-24);ctx.bezierCurveTo(-13,-52,13,-52,8,-24);
 ctx.bezierCurveTo(22,-23,16,-4,20,22);
 ctx.lineTo(14,15);ctx.lineTo(19,43);ctx.lineTo(-18,45);
 ctx.lineTo(-12,9);ctx.lineTo(-19,20);
 ctx.bezierCurveTo(-13,2,-23,-21,-8,-24);
 ctx.fill();
 ctx.fillStyle='#dcddd1';ctx.fillRect(-5,-35,2,1);ctx.fillRect(3,-35,2,1);
 ctx.restore();
}

export function installGallery(state,scene,camera,renderer){
 const photos=[];
 const selfie=selfieRig(scene,camera,state);
 let front=false;
 let id=0,selected=null,preview=false,pending=null,saving=false,disposed=false;
 let mode='camera',message='',zoom=1,flash=false;
 const compact=globalThis.matchMedia?.('(max-height: 560px)');
 let ghost=false;
 const setGhost=value=>{ghost=!!value;reframe();};
 const stopGhost=state.on(anomaly.ghost,setGhost),stopReset=state.on(anomaly.reset,()=>setGhost(false));
 const options=()=>({zoom,flash,ghost:ghost&&!state.scene.kids,ratio:compact?.matches?4/3:4/5});
 function reframe(){
  if(state.scene.phone&&mode==='camera')preview=true;
 }
 compact?.addEventListener('change',reframe);
 const refresh=()=>state.emit('phoneRefresh','gallery');
 function release(item){
  if(item.owned)URL.revokeObjectURL(item.src);
 }
 function add(src,time,owned,portrait=false,restored=''){
  const label=restored==='Camera'||owned?'Camera':restored==='Student'||portrait?'Student':'Confessions';
  const entry={id:++id,src,time,owned,label};
  if(!owned&&!restored)storePhoto(src,time,label);
  photos.unshift(entry);
  if(photos.length>LIMIT){
   const last=photos.pop();
   if(selected===last){selected=null;mode='recents';}
   release(last);
  }
  return entry;
 }
 for(const photo of readPhotos().reverse())add(photo.src,photo.time,false,false,photo.label||'Camera');
 const stopWitness=state.on('witnessPhoto',({photo=null,time=null,portrait=false}={})=>{
  if(typeof photo!=='string'||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(photo))return;
  if(photos.some(x=>x.src===photo))return;
  add(photo,typeof time==='string'&&/^\d\d:\d\d$/.test(time)?time:campusTime(state.scene.hour),false,portrait);
  if(state.scene.phone)refresh();
 });
 const stopSync=state.on('phoneSync',()=>{
  if(!state.scene.phone)reset();
 });
 function finish(blob,time){
  if(disposed)return;
  saving=false;
  if(blob){
   add(URL.createObjectURL(blob),time,true);
   if(typeof FileReader!=='undefined'){
    const reader=new FileReader();
    reader.onload=()=>{if(!disposed)storePhoto(reader.result,time,'Camera');};
    reader.readAsDataURL(blob);
   }
   message='';
  }else message='Couldn’t save. Try again.';
  if(state.scene.phone)refresh();
 }
 let live=null;
 function mount(canvas){
  live=canvas;preview=!!canvas;state.scene.phoneCamera=!!canvas;
 }
 function orbit(dx,dy){
  if(!front||!live)return false;
  selfie.orbit(dx,dy);return true;
 }
 function frame(dt,draw){
  if(!(pending?.front??(front&&live&&state.scene.phone))||state.mode==='CUTSCENE')return draw();
  try{selfie.begin(dt);draw();}finally{selfie.end();}
 }
 function capture(){
  if(disposed||(!pending&&!preview&&!live))return;
  if(pending){
   state.scene.cameraPending=false;
   const shot=pending;pending=null;
   const time=campusTime(state.scene.hour);
   try{
    const canvas=document.createElement('canvas');
    copyFrame(renderer.domElement,canvas,shot);
    const lens=/** @type {HTMLCanvasElement} */(document.querySelector('#sb-device:not([hidden]) canvas[data-lens]'));
    if(lens&&lens.isConnected&&zoom===shot.zoom&&flash===shot.flash){
     lens.width=canvas.width;lens.height=canvas.height;
     lens.getContext('2d').drawImage(canvas,0,0);
    }
    canvas.toBlob(blob=>finish(blob,time),'image/jpeg',.9);
   }catch{finish(null,time);}
   return;
  }
  // Crop the main render only while the viewfinder is mounted.
  preview=false;
  const lens=live||document.querySelector('#sb-device:not([hidden]) canvas[data-lens]');
  if(lens)try{copyFrame(renderer.domElement,lens,options(),live?512:800);}
  catch{live=null;lens.replaceWith('Preview unavailable');}
 }
 function reset(){
  front=false;selfie.reset();
  selected=null;preview=false;mode='camera';message='';zoom=1;flash=false;
 }
 function click(button){
  if(disposed)return;
  const b=button.dataset;
  if(b.wall!==undefined&&selected){wallpaper(button,b.wall==='reset'?null:selected.src);return;}
  if(b.flip!==undefined){
   front=!front;selfie.reset();button.setAttribute('aria-pressed',String(front));
   return;
  }
  if(b.shutter!==undefined){
   if(saving||mode!=='camera')return;
   pending={...options(),front};state.scene.cameraPending=true;saving=true;message='';button.disabled=true;
   const curtain=button.closest?.('.sg-camera')?.querySelector('.sg-curtain');
   if(!state.scene.reduceMotion&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    curtain?.animate([{opacity:.95},{opacity:0}],{duration:220,easing:'ease-out'});
   return;
  }
  if(b.zoom==='1'||b.zoom==='2'||b.flash!==undefined){
   if(b.flash!==undefined)flash=!flash;
   else zoom=Number(b.zoom);
   const root=button.closest?.('.sg-camera');
   for(const el of root?.querySelectorAll('[data-zoom]')??[])
    el.setAttribute('aria-pressed',String(Number(el.dataset.zoom)===zoom));
   root?.querySelector('[data-flash]')?.setAttribute('aria-pressed',String(flash));
   preview=true;return;
  }
  if(b.shot!==undefined){
   selected=photos.find(p=>p.id===Number(b.shot));
   if(!selected)return;
   mode='photo';
  }else if(b.roll!==undefined){selected=null;mode='recents';}
  else if(b.camera!==undefined){selected=null;mode='camera';}
  else return;
  preview=false;message='';refresh();
 }
 function view(){
  if(selected){
   const {time,src,label}=selected;
   return `<section class="sg-photo">
    <div><button data-roll>${icon('back')}Back</button>
     <a href="${src}" download="TAR-UMT-${label}-${time.replace(':','')}.jpg" aria-label="Save JPEG">${icon('save')}</a></div>
    ${image(selected)}<span role="status">${label} · ${time}</span>
    <footer><button data-wall="set">Use as Wallpaper</button><button data-wall="reset">Reset</button></footer></section>`;
  }
  if(mode==='recents'){
   return `<section class="sg-roll">
    <div class="sg-heading"><h2>Recents</h2><button data-camera aria-label="Camera">${icon('camera')}</button></div>
    <div class="sg-grid">${photos.map(p=>`<button data-shot="${p.id}">${image(p)}</button>`).join('')}</div>
    ${photos.length?'':'<p>No photos yet</p><button data-camera>Take a photo</button>'}
   </section>`;
  }
  preview=true;
  return `<section class="sg-camera">
   <div class="sg-lens"><canvas data-lens aria-label="Campus view"></canvas><div class="sg-curtain"></div>
    <button data-flash aria-label="Flash" aria-pressed="${flash}">${icon('flash')}</button></div>
   <div class="sg-zoom">${[1,2].map(z=>`<button data-zoom="${z}" aria-pressed="${zoom===z}">${z}×</button>`).join('')}</div>
   <div class="sg-controls">
    <button data-roll aria-label="Open Recents">${thumb(photos[0])}</button>
    <button data-shutter aria-label="Take photo" ${saving?'disabled':''}></button>
    <button data-flip aria-label="Flip camera" aria-pressed="${front}">${icon('flip')}</button>
   </div><span role="status">${message}</span>
  </section>`;
 }
 // Keep the lens mounted across async saves so the shutter animation can finish.
 function update(screen){
  const controls=screen.querySelector('.sg-controls');
  if(mode!=='camera'||!controls)return false;
  controls.querySelector('[data-roll]').innerHTML=thumb(photos[0]);
  controls.querySelector('[data-shutter]').disabled=saving;
  screen.querySelector('[role=status]').textContent=message;
  return true;
 }
 function dispose(){
  mount(null);pending=null;state.scene.cameraPending=false;
  selfie.dispose();
  disposed=true;stopGhost();stopReset();stopSync();stopWitness();
  compact?.removeEventListener('change',reframe);
  photos.forEach(release);photos.length=0;selected=null;
 }
 return {capture,view,click,dispose,update,reset,mount,frame,orbit};
}
