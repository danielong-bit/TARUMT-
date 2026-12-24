import {localLoading,paintLoading} from '../loading/loading.mjs';
import {encodePhoto} from './album.mjs';
import {icon,control} from './ui.mjs';
import {validReport,archive,markFor} from './reports.mjs';
import './corrections.css';

function jpeg(source,limit=1440){
 const canvas=document.createElement('canvas'),scale=Math.min(1,limit/Math.max(source.width,source.height));
 canvas.width=Math.max(1,Math.round(source.width*scale));canvas.height=Math.max(1,Math.round(source.height*scale));
 canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height);
 return encodePhoto(canvas,.86);
}
function download(data,name){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
 a.download='TAR-UMT-'+name+'.json';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
const position=p=>'X '+p.x.toFixed(1)+' · Z '+p.z.toFixed(1);
const button=(key,title,ico)=>control('feedback-'+key,ico,title,title);
export function createCorrections(){
 const dialog=document.createElement('dialog');
 dialog.lang='zh-Hans';dialog.className='oa-dialog';dialog.setAttribute('aria-labelledby','oa-feedback-title');
 document.body.append(dialog);
 const find=id=>dialog.querySelector('#oa-feedback-'+id);
 const inbox=!!document.querySelector('meta[name="campus-inbox"]')&&/^https?:$/.test(location.protocol);
 let after=null,session=0;
 dialog.addEventListener('close',()=>{
  session++;dialog.replaceChildren();const f=after;after=null;f?.();
 });
 function show(title,html){
  session++;
  dialog.innerHTML='<div class="oa-feedback-head"><h2 id="oa-feedback-title">'+title+'</h2>'+
   control('feedback-close','close','关闭')+'</div>'+html;
  find('close').onclick=()=>dialog.close();
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  return session;
 }
 function result(item,text){
  show('地图纠错','<div class="oa-receipt">'+icon('check')+'<strong></strong><div>'+
   button('export','导出纠错包','download')+button('done','完成')+'</div></div>');
  dialog.querySelector('strong').textContent=text;
  find('export').onclick=()=>download(item,item.id);
  find('done').onclick=()=>dialog.close();
 }
 async function list(){
  const id=show('我的纠错','<div class="oa-history"><p>正在读取…</p></div>');
  const rows=dialog.querySelector('.oa-history');
  localLoading(rows.firstChild,'正在读取…');
  const picker=document.createElement('input'),load=document.createElement('button');
  picker.type='file';picker.accept='.json,application/json';picker.hidden=true;
  load.textContent='打开纠错包';load.onclick=()=>picker.click();
  picker.onchange=async()=>{
   const file=picker.files[0];if(!file)return;
   try{
    if(file.size>7500000)throw Error();
    localLoading(rows.firstChild,'读取纠错包…');
    const data=JSON.parse(await file.text());
    if(!validReport(data))throw Error();
    if(session===id)await compose(data,null,true);
   }catch{if(session===id)rows.firstChild.textContent='无法读取，请选择有效的纠错包';}
  };
  rows.append(load,picker);
  let data;
  try{data=await archive('getAll');}catch{rows.firstChild.textContent='无法读取本机记录';return;}
  if(id!==session)return;
  rows.firstChild.textContent=data.length?'保存在本机 · 删除仅影响本机副本':'这台设备还没有纠错记录';
  for(const r of data.sort((a,b)=>b.time-a.time)){
   const row=document.createElement('div');row.className='oa-record';
   row.innerHTML='<img alt=""><div><b></b><p></p><small></small></div>'+button('revise','编辑')+button('save','导出')+button('delete','删除');
   for(const btn of row.querySelectorAll('button'))btn.removeAttribute('id');
   row.querySelector('img').src=r.scene;
   row.querySelector('b').textContent=r.place+' · '+r.view.mode;
   row.querySelector('p').textContent=r.note;
   row.querySelector('small').textContent=new Date(r.time).toLocaleString()+' · '+position(r.view);
   const [edit,exportBtn,del]=row.querySelectorAll('button');
   edit.onclick=()=>compose(structuredClone(r),null,true);
   exportBtn.onclick=()=>download(r,r.id);
   del.onclick=async()=>{
    if(del.textContent==='删除'){del.textContent='确认删除';return;}
    await archive('delete',r.id);list();
   };
   rows.append(row);
  }
 }
 async function compose(item,point,editing=false){
  const id=show(editing?'编辑纠错':'地图纠错',`
   <form class="oa-compose">
    <div><div class="oa-frame"><canvas aria-label="点击或拖动圈出问题"></canvas></div>
     <div class="oa-instructions"><span>点击或拖动圈出问题</span>${button('undo','撤销','undo')}</div></div>
    <div class="oa-details">
     <strong></strong><small></small>
     <textarea aria-label="问题说明" maxlength="800" required placeholder="哪里不对，应该是什么样？一次写一处，有数字或报错可直接附上。"></textarea>
     <div class="oa-photos">
      <input hidden type="file" id="oa-feedback-file" accept="image/jpeg,image/png,image/webp">
      ${button('attach','附实拍照片','photo')}<img alt="附带的实拍照片" hidden>${control('feedback-remove','close','移除照片')}
     </div>
     <p role="status"></p>
     <div class="oa-send">${button('local','保存到本机')}${inbox?'<button type="submit">提交纠错</button>':''}</div>
    </div>
   </form>`);
  const form=dialog.querySelector('form'),canvas=form.querySelector('canvas'),ctx=canvas.getContext('2d');
  const note=form.querySelector('textarea'),status=form.querySelector('[role=status]'),file=find('file'),photo=form.querySelector('img');
  const local=find('local'),send=form.querySelector('button[type=submit]');
  if(editing){
   const exportImage=document.createElement('button');exportImage.type='button';exportImage.textContent='下载标注图';
   exportImage.onclick=async()=>{const link=document.createElement('a');link.download='TAR-UMT-'+item.id+'.jpg';link.href=await jpeg(canvas);link.click();};
   form.querySelector('.oa-instructions').firstElementChild.replaceWith(exportImage);
  }
  (send||local).classList.add('oa-primary');
  status.textContent=inbox?'提交会把截图、位置、说明和所附照片发给本站维护者。':'记录保存在此浏览器，可导出分享。';
  form.querySelector('strong').textContent=item.place;
  form.querySelector('small').textContent=(item.view.mode==='walk'?item.view.era+' · 步行':item.view.mode)+' · '+position(item.view);
  note.value=item.note;
  note.oninput=()=>note.setCustomValidity('');
  const scene=new Image();scene.src=item.scene;
  let drag=null,saving=false,loading=false;
  function updatePhoto(){
   find('remove').hidden=photo.hidden=!item.photo;
   if(item.photo)photo.src=item.photo;else photo.removeAttribute('src');
  }
  updatePhoto();
  function draw(){
   if(!scene.naturalWidth)return;
   const w=canvas.width,h=canvas.height;
   ctx.drawImage(scene,0,0,w,h);
   for(const m of [...item.marks,...(drag?[drag.mark]:[])]){
    ctx.beginPath();ctx.ellipse(m.u*w,m.v*h,m.rx*w,m.ry*h,0,0,Math.PI*2);
    ctx.strokeStyle='#fff9';ctx.lineWidth=Math.max(4,w*.005);ctx.stroke();
    ctx.strokeStyle='#ff3535';ctx.lineWidth=Math.max(2.6,w*.003);ctx.stroke();
   }
   find('undo').disabled=!item.marks.length;
  }
  function coords(e){
   const r=canvas.getBoundingClientRect(),bound=x=>Math.max(0,Math.min(x,1));
   return {u:bound((e.clientX-r.left)/r.width),v:bound((e.clientY-r.top)/r.height)};
  }
  canvas.onpointerdown=e=>{
   if(!scene.naturalWidth||drag||saving||item.marks.length>=24)return;
   canvas.setPointerCapture(e.pointerId);
   const a=coords(e);
   drag={id:e.pointerId,a,mark:markFor(a,a,canvas.width,canvas.height)};draw();
  };
  canvas.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   drag.mark=markFor(drag.a,coords(e),canvas.width,canvas.height);draw();
  };
  canvas.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return;
   const m=drag.mark;
   if(point)m.ground=point(m.u,m.v);
   item.marks.push(m);drag=null;draw();
  };
  canvas.onpointercancel=()=>{drag=null;draw();};
  find('undo').onclick=()=>{item.marks.pop();draw();};
  find('remove').onclick=()=>{item.photo='';file.value='';updatePhoto();};
  find('attach').onclick=()=>file.click();
  file.onchange=async()=>{
   const chosen=file.files?.[0];if(!chosen||loading)return;
   loading=true;find('attach').disabled=true;
   const notice=status.textContent;
   localLoading(status,'读取照片…');
   try{
    if(!['image/jpeg','image/png','image/webp'].includes(chosen.type)||chosen.size>12*1024*1024)throw Error();
    const image=await createImageBitmap(chosen);
    try{
     if(session===id){
      const encoded=await jpeg(image,1280);
      if(session===id){status.textContent=notice;item.photo=encoded;updatePhoto();}
     }
    }finally{image.close();}
   }catch{if(session===id)status.textContent='请选择 12 MB 以内的 JPG、PNG 或 WebP 照片';}
   finally{loading=false;if(session===id)find('attach').disabled=false;}
  };
  async function save(remote){
   if(saving||loading||drag)return;
   item.note=note.value.trim();item.time=Date.now();
   if(!item.note){note.setCustomValidity('请填写问题说明');note.reportValidity();return;}
   if(!validReport(item)){status.textContent='无法保存，请缩小附件后重试';return;}
   saving=true;form.inert=true;
   localLoading(status,remote?'正在提交…':'正在保存…');
   if(remote){
    try{
     const res=await fetch('/api/corrections',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(item),signal:AbortSignal.timeout(20000)});
     if(!res.ok||!(await res.json()).received)throw Error();
    }catch{
     status.textContent='提交失败，可重试或保存到本机。';form.inert=false;saving=false;return;
    }
   }
   let stored=true;
   try{await archive('put',item);}catch{stored=false;}
   if(id!==session)return;
   if(!stored&&!remote){
    status.textContent='本机存储不可用，请导出纠错包。';form.inert=false;saving=false;
    local.textContent='导出纠错包';local.onclick=()=>download(item,item.id);return;
   }
   result(item,remote?'已提交给本站维护者':editing?'本机记录已更新':'已保存到本机');
  }
  form.onsubmit=e=>{e.preventDefault();save(inbox);};
  local.onclick=()=>save(false);
  const busy=document.createElement('div');
  localLoading(busy,'读取截图…');canvas.before(busy);canvas.hidden=true;
  try{await scene.decode();}catch{
   if(id===session){form.inert=true;status.textContent='截图无法读取，请关闭后重试。';}
   return;
  }
  finally{busy.remove();canvas.hidden=false;}
  if(id!==session)return;
  canvas.width=scene.width;canvas.height=scene.height;draw();
 }
 return {
  get active(){return dialog.open;},list,
  open({source,view,place,point,onClose,capture}){
   if(dialog.open)return;
   after=onClose;
   const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
   const own=show('地图纠错','<div role="status" class="oa-history"></div>');
   const notice=dialog.querySelector('[role=status]');
   localLoading(notice,'正在拍摄…');
   // Existing walking callers already drew a frame immediately before
   // open(); copy it now, not after a paint that could discard the buffer.
   // The overview caller instead captures within its next natural frame.
   const build=({source,view,point})=>jpeg(source).then(scene=>({view,point,scene}));
   const job=capture?(async()=>{
    await paintLoading();
    if(session!==own)return null;
    return capture(build);
   })():build({source,view,point});
   job.then(result=>{
    if(session!==own||!result)return;
    const {view,point,scene}=result;
    compose({version:1,id,view,place:place||(view.mode==='walk'?'自由漫游':'校园总览'),scene,marks:[],note:'',photo:''},point);
   }).catch(()=>{if(session===own)notice.textContent='截图失败，请关闭后重试';});
  }
 };
}
