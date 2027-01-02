// The gallery is the only disposable store. Never clear unrelated origin data.
const album='tarumt.photos.1';
export function readLocal(key,fallback=null){
 try{return JSON.parse(localStorage.getItem(key)??'null')??fallback;}catch{return fallback;}
}
export function writeLocal(key,value){
 for(let remaining=18;remaining>=0;remaining--){
  try{localStorage.setItem(key,value);return true;}
  catch(error){
   if(!['QuotaExceededError','NS_ERROR_DOM_QUOTA_REACHED'].includes(error?.name))return false;
   const list=readLocal(album,[]);
   if(!remaining||!Array.isArray(list)||!list.length)return false;
   const oldest=list.pop();
   try{
    localStorage.setItem(album,JSON.stringify(list));
    if(typeof oldest==='string'&&oldest.startsWith(album+'.'))localStorage.removeItem(oldest);
   }catch{return false;}
  }
 }
}
export function readPhotos(){
 const keys=readLocal(album,[]);
 if(!Array.isArray(keys))return [];
 return keys.slice(0,18).filter(k=>typeof k==='string'&&k.startsWith(album+'.'))
  .map(k=>readLocal(k)).filter(p=>p&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(p.src)
   &&/^\d\d:\d\d$/.test(p.time));
}
export function storePhoto(src,time,label){
 const key=album+'.'+Date.now()+'.'+Math.random().toString(36).slice(2,8);
 if(!writeLocal(key,JSON.stringify({src,time,label})))return;
 try{
  // Refresh after each eviction. Never overwrite an updated index with stale keys.
  const list=readLocal(album,[]);
  const keys=Array.isArray(list)?list.filter(k=>typeof k==='string'&&k.startsWith(album+'.')):[];
  const next=[key,...keys].slice(0,18);
  try{localStorage.setItem(album,JSON.stringify(next));}
  catch{
   if(!keys.length)throw Error('Full');
   localStorage.removeItem(keys.pop());
   localStorage.setItem(album,JSON.stringify([key,...keys]));
  }
  for(const old of keys.slice(17))localStorage.removeItem(old);
 }catch{try{localStorage.removeItem(key);}catch{}}
}
