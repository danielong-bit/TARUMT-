import {button,disclosure} from './tools.mjs';
import {archive} from './reports.mjs';
const names={'arena-sign':'Arena 入口','pool-parking':'泳池停车区','round-tables':'Yum Yum 餐厅','track-bend':'屋顶跑道'};
export async function takePhoto(source){
 const canvas=document.createElement('canvas'),s=Math.min(1,1920/source.width);
 canvas.width=source.width*s;canvas.height=source.height*s;
 canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height);
 const shot={id:'photo-'+Date.now(),url:canvas.toDataURL('image/jpeg',.91)};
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
 const stock=Object.entries(previews).filter(([k,url])=>k!=='official-campus-map'&&url.startsWith('data:image/')).map(([id,url])=>({
  id,url,title:names[id]??plan.places.find(p=>p.preview===id)?.title??id
 }));
 camera.overlay({hidePins:true,tap(){}});
 async function refresh(){
  const local=await archive('getAll',undefined,'photos').catch(()=>[]);
  const items=[...local.reverse().map(p=>({...p,title:'我的照片',local:true})),...stock];
  gallery.replaceChildren();
  function open(i){
   const p=items[i],d=disclosure(ctx,p.title,'<img alt="校园游戏画面" class="oa-fullshot"><footer>'+
    button('previous','','上一张')+button('next','','下一张')+button('pic','download','下载')+(p.local?button('erase','','删除'):'')+'</footer>'+(p.local?'<p role="status"></p>':''));
   d.querySelector('img').src=p.url;
   const go=n=>{d.close();open((i+n+items.length)%items.length);};
   d.querySelector('#oa-previous').onclick=()=>go(-1);
   d.querySelector('#oa-next').onclick=()=>go(1);
   d.querySelector('#oa-pic').onclick=()=>save(p.url,p.id);
   if(p.local){
    const erase=d.querySelector('#oa-erase'),status=d.querySelector('[role=status]');
    erase.onclick=async()=>{
     if(erase.disabled||!confirm('删除这张本机照片？'))return;
     erase.disabled=true;status.textContent='正在删除…';
     try{await archive('delete',p.id,'photos');}
     catch{if(d.open){status.textContent='删除失败，请重试。';erase.disabled=false;}return;}
     if(d.open)d.close();
     refresh();
    };
   }
  }
  items.forEach((p,i)=>{
   const b=document.createElement('button');
   b.innerHTML='<img alt=""><span></span>';
   b.firstChild.src=p.url;b.lastChild.textContent=p.title;
   b.onclick=()=>open(i);gallery.append(b);
  });
 }
 el('shoot').onclick=async()=>{
  camera.draw();const stored=await takePhoto(renderer.domElement);
  note.textContent=stored?'已存入本机相册':'存储不可用，已下载照片';refresh();
 };
 refresh();
}
