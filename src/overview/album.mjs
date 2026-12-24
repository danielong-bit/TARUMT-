import {button,disclosure} from './tools.mjs';
import {campusImage,localLoading,paintLoading} from '../loading/loading.mjs';
import {archive} from './reports.mjs';
const names={'arena-sign':'Arena 入口','pool-parking':'泳池停车区','round-tables':'Yum Yum 餐厅','track-bend':'屋顶跑道'};
// JPEG compression can take tens of milliseconds. The canvas copy must
// occur while the WebGL frame still exists; encoding and reading can yield.
export async function encodePhoto(canvas,quality=.91){
 if(!canvas.toBlob||typeof FileReader!=='function')return canvas.toDataURL('image/jpeg',quality);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
 if(!blob)return canvas.toDataURL('image/jpeg',quality);
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve(reader.result);
  reader.onerror=()=>reject(reader.error);
  reader.readAsDataURL(blob);
 });
}
export async function takePhoto(source){
 const canvas=document.createElement('canvas'),s=Math.min(1,1920/source.width);
 canvas.width=source.width*s;canvas.height=source.height*s;
 canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height);
 const id='photo-'+Date.now();
 const shot={id,url:await encodePhoto(canvas)};
 try{await archive('put',shot,'photos');return true;}
 catch{save(shot.url,shot.id);return false;}
}
function save(url,name){
 const a=document.createElement('a');a.download='TAR-UMT-'+name+(url.startsWith('data:image/webp')?'.webp':'.jpg');
 a.href=url;a.click();
}
export function albumPanel(ctx){
 const {previews,el,plan,panel,camera,renderer}=ctx;
 const box=panel('album','校园相册',button('shoot','photo','拍摄当前画面')+'<small>游戏画面 · 保存在本机</small><div class="oa-gallery"></div>');
 const gallery=box.querySelector('.oa-gallery'),note=box.querySelector('small');
 let closed=false,generation=0;
 const stock=Object.entries(previews).filter(([k,url])=>k!=='official-campus-map'&&url.startsWith('data:image/')).map(([id,url])=>({
  id,url,title:names[id]??plan.places.find(p=>p.preview===id)?.title??id
 }));
 camera.overlay({hidePins:true,tap(){}});
 async function refresh(){
  const own=++generation;
  const busy=document.createElement('div');
  busy.setAttribute('role','status');
  localLoading(busy,'读取照片…');gallery.before(busy);
  const local=await archive('getAll',undefined,'photos').catch(()=>[]);
  busy.remove();
  if(closed||own!==generation)return;
  const items=[...local.reverse().map(p=>({...p,title:'我的照片',local:true})),...stock];
  gallery.replaceChildren();
  function open(i){
   const p=items[i],d=disclosure(ctx,p.title,'<img alt="校园游戏画面" class="oa-fullshot"><footer>'+
    button('previous','','上一张')+button('next','','下一张')+button('pic','download','下载')+(p.local?button('erase','','删除'):'')+'</footer>');
   campusImage(d.querySelector('img'),p.url);
   const go=n=>{d.close();open((i+n+items.length)%items.length);};
   d.querySelector('#oa-previous').onclick=()=>go(-1);
   d.querySelector('#oa-next').onclick=()=>go(1);
   d.querySelector('#oa-pic').onclick=()=>save(p.url,p.id);
   if(p.local)d.querySelector('#oa-erase').onclick=async()=>{
    if(!confirm('删除这张本机照片？'))return;
    await archive('delete',p.id,'photos');d.close();refresh();
   };
  }
  for(const [i,p] of items.entries()){
   const b=document.createElement('button');
   b.innerHTML='<img alt="" loading="lazy"><span></span>';
   campusImage(b.firstChild,p.url);b.lastChild.textContent=p.title;
   b.onclick=()=>open(i);gallery.append(b);
   // A growing local gallery must not block the map/tool controls.
   if(i%12===11){await paintLoading();if(closed||own!==generation)return;}
  }
 }
 el('shoot').onclick=async()=>{
  const shoot=el('shoot');
  if(shoot.disabled)return;
  shoot.disabled=true;note.textContent='正在拍摄…';
  await paintLoading();
  if(closed)return;
  try{
   const stored=await camera.capture(({source})=>takePhoto(source));
   if(!closed){note.textContent=stored?'已存入本机相册':'存储不可用，已下载照片';refresh();}
  }catch(error){if(!closed)note.textContent='拍摄失败，请重试';}
  finally{shoot.disabled=false;}
 };
 refresh();
 return ()=>{closed=true;generation++;};
}
