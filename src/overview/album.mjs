import {button,disclosure} from './tools.mjs';
import {campusImage,localLoading,paintLoading} from '../loading/loading.mjs';
import {archive} from './reports.mjs';

const names={'arena-sign':'Arena entrance','pool-parking':'Pool parking','round-tables':'Yum Yum dining hall','track-bend':'Rooftop running track'};
const hostedPreview=u=>/^\/campus-assets\/preview-[\w-]{43}\.webp$/.test(u);
const save=(url,name)=>{const a=document.createElement('a');a.download='TAR-UMT-'+name+(url.startsWith('data:image/webp')||hostedPreview(url)?'.webp':'.jpg');a.href=url;a.click();};

export async function encodePhoto(canvas,quality=.91){
 if(!canvas.toBlob||typeof FileReader!=='function')return canvas.toDataURL('image/jpeg',quality);
 const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',quality));
 if(!blob)return canvas.toDataURL('image/jpeg',quality);
 return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(blob);});
}
export async function takePhoto(source){
 const c=document.createElement('canvas'),s=Math.min(1,1920/source.width);
 c.width=source.width*s;c.height=source.height*s;c.getContext('2d').drawImage(source,0,0,c.width,c.height);
 const shot={id:'photo-'+Date.now(),url:await encodePhoto(c)};
 try{await archive('put',shot,'photos');return true;}catch{save(shot.url,shot.id);return false;}
}
export function albumPanel(ctx){
 const {previews,el,plan,panel,camera}=ctx;
 const box=panel('album','Campus album',button('shoot','photo','Capture current view')+'<small>Game screenshots · Saved locally</small><div class="oa-gallery"></div>');
 const gallery=box.querySelector('.oa-gallery'),note=box.querySelector('small');
 let closed=false,gen=0;
 const stock=Object.entries(previews).filter(([k,u])=>k!=='official-campus-map'&&(u.startsWith('data:image/')||hostedPreview(u))).map(([id,url])=>({id,url,title:names[id]??plan.places.find(p=>p.preview===id)?.title??id}));
 camera.overlay({hidePins:true,tap(){}});
 async function refresh(){
  const own=++gen,busy=document.createElement('div');busy.setAttribute('role','status');
  localLoading(busy,'Loading photos…');gallery.before(busy);
  const local=await archive('getAll',undefined,'photos').catch(()=>[]);busy.remove();
  if(closed||own!==gen)return;
  const items=[...local.reverse().map(p=>({...p,title:'My photo',local:true})),...stock];
  gallery.replaceChildren();
  const open=i=>{
   const p=items[i],d=disclosure(ctx,p.title,'<img alt="Campus game screenshot" class="oa-fullshot"><footer>'+button('previous','','Previous')+button('next','','Next')+button('pic','download','Download')+(p.local?button('erase','','Delete'):'')+'</footer>');
   campusImage(d.querySelector('img'),p.url);
   const go=n=>{d.close();open((i+n+items.length)%items.length);};
   d.querySelector('#oa-previous').onclick=()=>go(-1);d.querySelector('#oa-next').onclick=()=>go(1);
   d.querySelector('#oa-pic').onclick=()=>save(p.url,p.id);
   if(p.local)d.querySelector('#oa-erase').onclick=async()=>{if(!confirm('Delete this local photo?'))return;await archive('delete',p.id,'photos');d.close();refresh();};
  };
  for(const [i,p] of items.entries()){
   const b=document.createElement('button');b.innerHTML='<img alt="" loading="lazy"><span></span>';
   campusImage(b.firstChild,p.url);b.lastChild.textContent=p.title;b.onclick=()=>open(i);gallery.append(b);
   if(i%12===11){await paintLoading();if(closed||own!==gen)return;}
  }
 }
 el('shoot').onclick=async()=>{
  const shoot=el('shoot');if(shoot.disabled)return;
  shoot.disabled=true;note.textContent='Capturing…';await paintLoading();if(closed)return;
  try{const stored=await camera.capture(({source})=>takePhoto(source));if(!closed){note.textContent=stored?'Saved to local album':'Storage unavailable. Photo downloaded.';refresh();}}
  catch{if(!closed)note.textContent='Capture failed. Please try again.';}finally{shoot.disabled=false;}
 };
 refresh();return ()=>{closed=true;gen++;};
}
