import {campusTime} from './studentScreen.mjs';

const LIMIT=18;

// Copy the graded framebuffer in the same task as renderInView, before WebGL
// discards it. Neither a second scene render nor preserveDrawingBuffer is needed.
function copyFrame(source,target){
 const {width,height}=source;
 if(!width||!height)throw new Error('No frame');
 const scale=Math.min(1,800/Math.max(width,height));
 target.width=Math.max(1,Math.round(width*scale));
 target.height=Math.max(1,Math.round(height*scale));
 target.getContext('2d',{alpha:false}).drawImage(source,0,0,target.width,target.height);
}

export function installGallery(state,scene,camera,renderer){
 const photos=[];
 let id=0,selected=null,preview=false,pending=false,saving=false,disposed=false;
 let message='';
 const refresh=()=>state.emit('phoneRefresh','gallery');
 function release(item){
  if(item.owned)URL.revokeObjectURL(item.src);
 }
 function add(src,time,owned){
  const entry={id:++id,src,time,owned,label:owned?'Camera':'Confessions'};
  photos.unshift(entry);
  if(photos.length>LIMIT){
   const last=photos.pop();
   if(selected===last)selected=null;
   release(last);
  }
  return entry;
 }
 const stopWitness=state.on('witnessPhoto',({photo,time}={})=>{
  if(typeof photo!=='string'||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(photo))return;
  if(photos.some(x=>x.src===photo))return;
  add(photo,typeof time==='string'&&/^\d\d:\d\d$/.test(time)?time:campusTime(state.scene.hour),false);
  if(state.scene.phone)refresh();
 });
 const stopSync=state.on('phoneSync',()=>{
  if(!state.scene.phone){selected=null;preview=false;message='';}
 });
 function finish(blob,time){
  if(disposed)return;
  saving=false;
  if(blob){
   add(URL.createObjectURL(blob),time,true);
   message='Saved to Gallery';
  }else message='Couldn’t save. Try again.';
  if(state.scene.phone)refresh();
 }
 function capture(){
  if(disposed||(!pending&&!preview))return;
  if(pending){
   pending=false;
   const time=campusTime(state.scene.hour);
   try{
    const canvas=document.createElement('canvas');
    copyFrame(renderer.domElement,canvas);
    canvas.toBlob(blob=>finish(blob,time),'image/jpeg',.9);
   }catch{finish(null,time);}
   return;
  }
  // One still preview per view, since walking and looking are locked with
  // the phone open. The shutter always requests a fresh frame.
  preview=false;
  const lens=document.querySelector('#sb-device:not([hidden]) canvas[data-lens]');
  if(lens)try{copyFrame(renderer.domElement,lens);}
  catch{lens.replaceWith('Preview unavailable');}
 }
 function click(button){
  if(disposed)return;
  const {shutter,shot,roll}=button.dataset;
  if(shutter!==undefined){
   if(saving)return;
   pending=saving=true;message='Saving…';button.disabled=true;
  }else if(shot!==undefined||roll!==undefined){
   selected=photos.find(p=>p.id===Number(shot));
   message='';refresh();
  }
 }
 function view(){
  if(selected){
   const {time,src,label}=selected;
   return `<section class="sb-gallery">
    <button data-roll>‹ Gallery</button>
    <img class="sg-large" src="${src}" alt="${label} at ${time}">
    <div class="sg-bar"><strong>${label} · ${time}</strong>
     <a href="${src}" download="TAR-UMT-${label}-${time.replace(':','')}.jpg">Save JPEG</a>
    </div></section>`;
  }
  preview=true;
  return `<section class="sb-gallery">
   <h2>Camera</h2>
   <div class="sg-lens"><canvas data-lens aria-label="Campus view"></canvas></div>
   <div class="sg-bar">
    <span role="status">${message||'Current view'}</span>
    <button data-shutter aria-label="Take photo" ${saving?'disabled':''}>Snap</button>
   </div>
   <div class="sg-bar"><strong>Gallery</strong><small>${photos.length} / ${LIMIT} · This session</small></div>
   <div class="sg-grid">${photos.map(p=>`<button data-shot="${p.id}">
    <img loading="lazy" decoding="async" alt="${p.label} at ${p.time}" src="${p.src}">
    <span>${p.label}</span><small>${p.time}</small></button>`).join('')}</div>
   ${photos.length?'':'<p>Take a photo here or get tagged on Confessions to start your gallery.</p>'}
  </section>`;
 }
 function dispose(){
  disposed=true;stopSync();stopWitness();
  photos.forEach(release);photos.length=0;selected=null;
 }
 return {capture,view,click,dispose};
}
