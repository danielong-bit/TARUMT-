export const CONTRIBUTION_ENDPOINT = import.meta.env?.VITE_CONTRIBUTION_ENDPOINT || '';
export const categories = {
 bus:['bus','Bus & Transport','Which stop, direction and departure time? Include the date.'],
 indoor:['layers','Indoor & Shortcuts','Which floor, room or covered path would help others?'],
 photo:['photo','Upload Reference Photo','Where was this taken? Which way were you facing?'],
 shops:['home','Shops & Facilities','What is here, where is it and when is it open?']
};
const maxBytes=800000, cooldown=15000, stamp='campus-tip-sent-v1';
let last=0;
export function destination(){
 const meta=name=>globalThis.document?.querySelector('meta[name="'+name+'"]')?.content;
 const url=globalThis.CONTRIBUTION_ENDPOINT||meta('contribution-endpoint')||CONTRIBUTION_ENDPOINT;
 if(url)return {url,builtin:false};
 if(meta('campus-inbox')==='enabled'&&/^https?:$/.test(location.protocol))return {url:'/api/corrections',builtin:true};
 return null;
}
function verify(data){
 const text=(s,n)=>typeof s==='string'&&s.length<=n&&!s.includes('\0');
 if(data.website||!text(data.locationId,90)||!data.locationId.trim()||!text(data.locationName,100)||!data.locationName.trim()
  ||!Object.hasOwn(categories,data.category))throw Error('Choose a spot and a category.');
 if(!text(data.note,480)||!data.note.trim())throw Error('Add a short note about this spot.');
 if(!text(data.handle,48)||/[<>\r\n]/.test(data.handle))throw Error('Use a short name or @handle.');
 if(data.category==='photo'&&!data.photo)throw Error('Choose a reference photo.');
 if(data.photo){
  const payload=data.photo.slice(23);
  if(!data.photo.startsWith('data:image/jpeg;base64,')||!/^\/9j\/[a-zA-Z0-9+/]+=*$/.test(payload)
   ||atob(payload).length>=maxBytes)throw Error('Choose another photo.');
 }
}
export async function compressPhoto(file){
 if(!file||!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>20*1024*1024)
  throw Error('Choose a JPEG, PNG or WebP up to 20 MB.');
 const image=await createImageBitmap(file).catch(()=>{throw Error('Unable to read this photo.');});
 try{
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false});
  for(let edge=1920;edge>=320;edge=Math.floor(edge*.76)){
   const scale=Math.min(1,edge/Math.max(image.width,image.height));
   canvas.width=Math.max(1,Math.round(image.width*scale));
   canvas.height=Math.max(1,Math.round(image.height*scale));
   ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(image,0,0,canvas.width,canvas.height);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.83));
   if(blob?.type==='image/jpeg'&&blob.size<maxBytes)return await new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Cannot read photo.'));
    reader.readAsDataURL(blob);
   });
  }
  throw Error('Try a smaller photo.');
 }finally{image.close();}
}

// Retain the existing owner inbox format. A small title card takes the place
// of a gameplay screenshot, so an ordinary tip never captures the screen.
function inboxReport(tip){
 const c=document.createElement('canvas');c.width=660;c.height=180;
 const ctx=c.getContext('2d');ctx.fillStyle='#102f51';ctx.fillRect(0,0,660,180);
 ctx.fillStyle='#90daff';ctx.font='bold 20px sans-serif';ctx.fillText('TAR UMT   /   '+categories[tip.category][1],32,50);
 ctx.fillStyle='white';ctx.font='bold 32px sans-serif';ctx.fillText(tip.locationName,32,112,590);
 const note=[categories[tip.category][1]+' · '+tip.locationId,tip.handle?'Credit '+tip.handle:'',tip.note].filter(Boolean).join('\n');
 return {...tip,version:1,place:tip.locationName,view:{mode:'3D',x:tip.x??0,z:tip.z??0},
  marks:[],note,scene:c.toDataURL('image/jpeg',.9)};
}
async function post(tip,target){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 try{
  const url=new URL(target.url,location.href);
  if(url.protocol!=='https:'&&!(url.protocol==='http:'&&url.origin===location.origin))return false;
  const body=target.builtin?JSON.stringify(inboxReport(tip)):new URLSearchParams(tip);
  const res=await fetch(url,{method:'POST',body,signal:controller.signal,credentials:'omit',
   headers:target.builtin?{'Content-Type':'application/json'}:{Accept:'application/json'}});
  if(!res.ok)return false;
  if(!target.builtin&&res.status===204)return true;
  const reply=await res.json();
  return !reply?.error&&!reply?.errors?.length&&(reply?.received===true||reply?.ok===true||reply?.success===true||reply?.next!=null&&!!reply?.id);
 }catch{return false;}finally{clearTimeout(timer);}
}
function queue(action,value){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('tarumt-contributions',1);
  open.onupgradeneeded=()=>open.result.createObjectStore('tips',{keyPath:'id'});
  open.onerror=open.onblocked=()=>reject(Error('Can’t open local storage.'));
  open.onsuccess=()=>{
   const db=open.result,tx=db.transaction('tips',action==='getAll'?'readonly':'readwrite');
   const req=tx.objectStore('tips')[action](value);
   tx.oncomplete=()=>resolve(req.result);
   tx.onabort=()=>reject(Error('Could not save locally. Check browser storage.'));
   db.close();
  };
 });
}
export const pendingTips=()=>queue('getAll');
export const removeTip=id=>queue('delete',id);
export async function submitContribution(data,{retry=false}={}){
 verify(data);
 const now=Date.now();
 try{last=Math.max(last,Number(localStorage.getItem(stamp))||0);}catch{}
 if(last&&now>=last&&now-last<cooldown)throw Error('Please wait '+Math.ceil((last+cooldown-now)/1000)+'s before sending another tip.');
 last=now;
 try{localStorage.setItem(stamp,String(last));}catch{}
 const {locationId,locationName,category,photo='',note,handle,x,z}=data;
 const tip={id:retry?data.id:now.toString(36)+'-'+Math.random().toString(36).slice(2),time:retry?data.time:now,
  locationId,locationName,category,note:note.trim(),handle:handle.trim(),photo};
 if(Number.isFinite(x)&&Number.isFinite(z))Object.assign(tip,{x,z});
 const target=destination();
 if(target&&await post(tip,target)){
  if(retry)await removeTip(tip.id).catch(()=>{throw Error('Sent. Please remove the saved copy manually.');});
  return {status:'sent',tip};
 }
 if(!retry)await queue('put',tip);
 return {status:'local',tip};
}
