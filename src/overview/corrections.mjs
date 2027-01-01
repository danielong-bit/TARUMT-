import {openContribution,contributing} from '../contribute/dialog.mjs';
import {findSpot} from '../contribute/landmarks.mjs';
import {localLoading,paintLoading} from '../loading/loading.mjs';
import {encodePhoto} from './album.mjs';
import {icon,control} from './ui.mjs';
import {validReport,archive,markFor} from './reports.mjs';
import './corrections.css';

function jpeg(src,limit=1440){
 const c=document.createElement('canvas'),s=Math.min(1,limit/Math.max(src.width,src.height));
 c.width=Math.max(1,Math.round(src.width*s));c.height=Math.max(1,Math.round(src.height*s));
 c.getContext('2d').drawImage(src,0,0,c.width,c.height);return encodePhoto(c,.86);
}
function download(data,name){
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
 a.download='TAR-UMT-'+name+'.json';a.href=u;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);
}
const posText=p=>'X '+p.x.toFixed(1)+' · Z '+p.z.toFixed(1),btn=(k,t,ic)=>control('feedback-'+k,ic,t,t);

export function createCorrections(){
 const dialog=document.createElement('dialog');dialog.lang='en';dialog.className='oa-dialog';dialog.setAttribute('aria-labelledby','oa-feedback-title');
 document.body.append(dialog);
 const find=id=>dialog.querySelector('#oa-feedback-'+id);
 const inbox=!!document.querySelector('meta[name="campus-inbox"]')&&/^https?:$/.test(location.protocol);
 let after=null,session=0;
 dialog.addEventListener('close',()=>{session++;dialog.replaceChildren();const f=after;after=null;f?.();});
 function show(title,html){
  session++;dialog.innerHTML='<div class="oa-feedback-head"><h2 id="oa-feedback-title">'+title+'</h2>'+control('feedback-close','close','Close')+'</div>'+html;
  find('close').onclick=()=>dialog.close();if(!dialog.open)dialog.showModal();dialog.scrollTop=0;return session;
 }
 function result(item,text){
  show('Mark a screenshot','<div class="oa-receipt">'+icon('check')+'<strong></strong><div>'+btn('export','Export report bundle','download')+btn('done','Done')+'</div></div>');
  dialog.querySelector('strong').textContent=text;find('export').onclick=()=>download(item,item.id);find('done').onclick=()=>dialog.close();
 }
 async function list(onClose){
  if(onClose)after=onClose;
  const id=show('My map reports','<div class="oa-history"><p>Loading…</p></div>'),rows=dialog.querySelector('.oa-history');
  localLoading(rows.firstChild,'Loading…');
  const picker=document.createElement('input'),load=document.createElement('button');
  picker.type='file';picker.accept='.json,application/json';picker.hidden=true;load.textContent='Open report bundle';load.onclick=()=>picker.click();
  picker.onchange=async()=>{
   const file=picker.files[0];if(!file)return;
   try{
    if(file.size>7500000)throw Error();localLoading(rows.firstChild,'Loading report bundle…');
    const data=JSON.parse(await file.text());if(!validReport(data))throw Error();
    if(session===id)await compose(data,null,true);
   }catch{if(session===id)rows.firstChild.textContent='Unable to read. Select a valid report bundle.';}
  };
  rows.append(load,picker);
  let data;try{data=await archive('getAll');}catch{rows.firstChild.textContent='Unable to read local records';return;}
  if(id!==session)return;
  const recs=data.filter(validReport);
  rows.firstChild.textContent=(recs.length?'Saved locally · Deletion affects this local copy only':'No readable map reports on this device yet')+
   (recs.length!==data.length?' · '+(data.length-recs.length)+' unreadable record(s) retained':'');
  for(const r of recs.sort((a,b)=>b.time-a.time)){
   const row=document.createElement('div');row.className='oa-record';
   row.innerHTML='<img alt=""><div><b></b><p></p><small></small></div>'+btn('revise','Edit')+btn('save','Export')+btn('delete','Delete');
   for(const b of row.querySelectorAll('button'))b.removeAttribute('id');
   row.querySelector('img').src=r.scene;row.querySelector('b').textContent=r.place+' · '+r.view.mode;
   row.querySelector('p').textContent=r.note;row.querySelector('small').textContent=new Date(r.time).toLocaleString()+' · '+posText(r.view);
   const [ed,ex,del]=row.querySelectorAll('button');
   ed.onclick=()=>compose(structuredClone(r),null,true);ex.onclick=()=>download(r,r.id);
   del.onclick=async()=>{
    if(del.textContent==='Delete'){del.textContent='Confirm delete';return;}
    try{await archive('delete',r.id);list();}catch{del.textContent='Delete';rows.firstChild.textContent='Unable to delete this local report. Try again.';}
   };
   rows.append(row);
  }
 }
 async function compose(item,point,editing=false){
  const id=show(editing?'Edit map report':'Mark a screenshot',`<form class="oa-compose"><div><div class="oa-frame"><canvas aria-label="Click or drag to mark the issue"></canvas></div><div class="oa-instructions"><span>Click or drag to mark the issue</span>${btn('undo','Undo','undo')}</div></div><div class="oa-details"><strong></strong><small></small><textarea aria-label="Issue description" maxlength="800" required placeholder="What is wrong, and what should it look like? Describe one issue at a time and include measurements or errors if available."></textarea><div class="oa-photos"><input hidden type="file" id="oa-feedback-file" accept="image/jpeg,image/png,image/webp">${btn('attach','Attach reference photo','photo')}<img alt="Attached reference photo" hidden>${control('feedback-remove','close','Remove photo')}</div><p role="status"></p><div class="oa-send">${btn('local','Save locally')}${inbox?'<button type="submit">Submit report</button>':''}</div></div></form>`);
  const form=dialog.querySelector('form'),canvas=form.querySelector('canvas'),ctx=canvas.getContext('2d');
  const note=form.querySelector('textarea'),status=form.querySelector('[role=status]'),file=find('file'),photo=form.querySelector('img');
  const local=find('local'),send=form.querySelector('button[type=submit]');
  if(editing){
   const b=document.createElement('button');b.type='button';b.textContent='Download annotated image';
   b.onclick=async()=>{const l=document.createElement('a');l.download='TAR-UMT-'+item.id+'.jpg';l.href=await jpeg(canvas);l.click();};
   form.querySelector('.oa-instructions').firstElementChild.replaceWith(b);
  }
  (send||local).classList.add('oa-primary');
  status.textContent=inbox?'Submitting sends the screenshot, location, description and attached photo to this site maintainer.':'Reports are stored in this browser and can be exported for sharing.';
  form.querySelector('strong').textContent=item.place;
  form.querySelector('small').textContent=(item.view.mode==='walk'?item.view.era+' · Walking':item.view.mode)+' · '+posText(item.view);
  note.value=item.note;note.oninput=()=>note.setCustomValidity('');
  const scene=new Image();scene.src=item.scene;let drag=null,saving=false,loading=false;
  const updatePhoto=()=>{find('remove').hidden=photo.hidden=!item.photo;if(item.photo)photo.src=item.photo;else photo.removeAttribute('src');};
  updatePhoto();
  function draw(){
   if(!scene.naturalWidth)return;const w=canvas.width,h=canvas.height;ctx.drawImage(scene,0,0,w,h);
   for(const m of [...item.marks,...(drag?[drag.mark]:[])]){
    ctx.beginPath();ctx.ellipse(m.u*w,m.v*h,m.rx*w,m.ry*h,0,0,Math.PI*2);
    ctx.strokeStyle='#fff9';ctx.lineWidth=Math.max(4,w*.005);ctx.stroke();ctx.strokeStyle='#ff3535';ctx.lineWidth=Math.max(2.6,w*.003);ctx.stroke();
   }
   find('undo').disabled=!item.marks.length;
  }
  const coords=e=>{const r=canvas.getBoundingClientRect(),cl=x=>Math.max(0,Math.min(x,1));return {u:cl((e.clientX-r.left)/r.width),v:cl((e.clientY-r.top)/r.height)};};
  canvas.onpointerdown=e=>{if(!scene.naturalWidth||drag||saving||item.marks.length>=24)return;canvas.setPointerCapture(e.pointerId);const a=coords(e);drag={id:e.pointerId,a,mark:markFor(a,a,canvas.width,canvas.height)};draw();};
  canvas.onpointermove=e=>{if(drag?.id===e.pointerId){drag.mark=markFor(drag.a,coords(e),canvas.width,canvas.height);draw();}};
  canvas.onpointerup=e=>{if(drag?.id!==e.pointerId)return;const m=drag.mark;if(point)m.ground=point(m.u,m.v);item.marks.push(m);drag=null;draw();};
  canvas.onpointercancel=()=>{drag=null;draw();};
  find('undo').onclick=()=>{item.marks.pop();draw();};find('remove').onclick=()=>{item.photo='';file.value='';updatePhoto();};find('attach').onclick=()=>file.click();
  file.onchange=async()=>{
   const chosen=file.files?.[0];if(!chosen||loading)return;loading=true;find('attach').disabled=true;
   const prev=status.textContent;localLoading(status,'Loading photo…');
   try{
    if(!['image/jpeg','image/png','image/webp'].includes(chosen.type)||chosen.size>12*1024*1024)throw Error();
    const img=await createImageBitmap(chosen);
    try{if(session===id){const enc=await jpeg(img,1280);if(session===id){status.textContent=prev;item.photo=enc;updatePhoto();}}}finally{img.close();}
   }catch{if(session===id)status.textContent='Choose a JPG, PNG or WebP photo under 12 MB';}
   finally{loading=false;if(session===id)find('attach').disabled=false;}
  };
  async function save(remote){
   if(saving||loading||drag)return;item.note=note.value.trim();item.time=Date.now();
   if(!item.note){note.setCustomValidity('Enter an issue description');note.reportValidity();return;}
   if(!validReport(item)){status.textContent='Unable to save. Reduce the attachment size and try again.';return;}
   saving=true;form.inert=true;localLoading(status,remote?'Submitting…':'Saving…');
   if(remote){
    try{const res=await fetch('/api/corrections',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(item),signal:AbortSignal.timeout(20000)});if(!res.ok||!(await res.json()).received)throw Error();}
    catch{status.textContent='Submission failed. Try again or save locally.';form.inert=false;saving=false;return;}
   }
   let stored=true;try{await archive('put',item);}catch{stored=false;}
   if(id!==session)return;
   if(!stored&&!remote){
    status.textContent='Local storage unavailable. Export the report bundle.';form.inert=false;saving=false;
    local.textContent='Export report bundle';local.onclick=()=>{item.note=note.value.trim();item.time=Date.now();if(validReport(item))download(item,item.id);else note.reportValidity();};return;
   }
   result(item,remote?'Submitted to the site maintainer':editing?'Local report updated':'Saved locally');
  }
  form.onsubmit=e=>{e.preventDefault();save(inbox);};local.onclick=()=>save(false);
  const busy=document.createElement('div');localLoading(busy,'Loading screenshot…');canvas.before(busy);canvas.hidden=true;
  try{await scene.decode();}catch{if(id===session){form.inert=true;status.textContent='Unable to read screenshot. Close and try again.';}return;}
  finally{busy.remove();canvas.hidden=false;}
  if(id===session){canvas.width=scene.width;canvas.height=scene.height;draw();}
 }
 return {
  get active(){return dialog.open||contributing();},list,
  open(options){
   if(dialog.open||contributing())return;
   const {place,view,onClose}=options;
   openContribution(findSpot(place,view),{onClose,annotate:()=>this.annotate(options)});
  },
  annotate({source,view,place,point,onClose,capture}){
   if(dialog.open)return;after=onClose;
   const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),own=show('Mark a screenshot','<div role="status" class="oa-history"></div>');
   const notice=dialog.querySelector('[role=status]');localLoading(notice,'Capturing…');
   const build=({source:s,view:v,point:p})=>jpeg(s).then(scene=>({view:v,point:p,scene}));
   (capture?(async()=>{await paintLoading();return session===own?capture(build):null;})():build({source,view,point}))
    .then(r=>{if(session===own&&r)compose({version:1,id,view:r.view,place:place||(r.view.mode==='walk'?'Free walk':'Campus overview'),scene:r.scene,marks:[],note:'',photo:''},r.point);})
    .catch(()=>{if(session===own)notice.textContent='Screenshot failed. Close and try again.';});
  }
 };
}
