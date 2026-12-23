// Shared, versioned format for the browser archive, export and optional inbox.
const ratio=n=>Number.isFinite(n)&&n>=0&&n<=1;
const image=s=>typeof s==='string'&&s.length<=3600000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(s);
export function validReport(r){
 return r?.version===1&&typeof r.id==='string'&&/^[a-z0-9-]{6,70}$/i.test(r.id)&&
  typeof r.place==='string'&&r.place.length<=100&&Number.isFinite(r.time)&&
  typeof r.note==='string'&&r.note.trim().length>0&&r.note.length<=800&&
  ['walk','3D','2D'].includes(r.view?.mode)&&[r.view.x,r.view.z].every(Number.isFinite)&&
  Array.isArray(r.marks)&&r.marks.length<=24&&r.marks.every(m=>ratio(m?.u)&&ratio(m.v)&&ratio(m.rx)&&ratio(m.ry))&&
  image(r.scene)&&(!r.photo||image(r.photo));
}
export function markFor(a,b,width,height){
 const min=Math.min(width,height),unit=min*.045;
 let rx=Math.abs(b.u-a.u)*width,ry=Math.abs(b.v-a.v)*height;
 if(Math.max(rx,ry)<5){rx=unit;ry=unit;}
 return {u:a.u,v:a.v,rx:Math.min(1,Math.max(rx,8)/width),ry:Math.min(1,Math.max(ry,8)/height)};
}

let database;
function db(){
 if(!database)database=new Promise((resolve,reject)=>{
  const req=indexedDB.open('tarumt-campus-reports',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('reports',{keyPath:'id'});
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error);
 });
 return database;
}
export async function archive(method,value){
 const store=await db();
 return new Promise((resolve,reject)=>{
  const tx=store.transaction('reports',method==='getAll'?'readonly':'readwrite');
  const op=tx.objectStore('reports')[method](value);
  tx.oncomplete=()=>resolve(op.result);
  tx.onabort=()=>reject(tx.error);
 });
}
