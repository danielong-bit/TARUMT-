const ratio=n=>Number.isFinite(n)&&n>=0&&n<=1,coord=n=>Number.isFinite(n)&&Math.abs(n)<=1e5;
const img=s=>typeof s==='string'&&s.length<=36e5&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(s);
export const validReport=r=>r?.version===1&&typeof r.id==='string'&&/^[a-z0-9-]{6,70}$/i.test(r.id)&&typeof r.place==='string'&&r.place.length<=100&&Number.isFinite(r.time)&&typeof r.note==='string'&&r.note.trim().length>0&&r.note.length<=800&&['walk','3D','2D'].includes(r.view?.mode)&&coord(r.view.x)&&coord(r.view.z)&&Array.isArray(r.marks)&&r.marks.length<=24&&r.marks.every(m=>ratio(m?.u)&&ratio(m.v)&&ratio(m.rx)&&ratio(m.ry))&&img(r.scene)&&(r.photo==null||r.photo===''||img(r.photo));
export function markFor(a,b,w,h){
 const unit=Math.min(w,h)*.045;let rx=Math.abs(b.u-a.u)*w,ry=Math.abs(b.v-a.v)*h;
 if(Math.max(rx,ry)<5)rx=ry=unit;
 return {u:a.u,v:a.v,rx:Math.min(1,Math.max(rx,8)/w),ry:Math.min(1,Math.max(ry,8)/h)};
}
const dbs=new Map();
function db(name){
 if(!dbs.has(name)){
  const p=new Promise((resolve,reject)=>{
   const req=indexedDB.open('tarumt-campus-'+name,1);let fail=false;
   req.onupgradeneeded=()=>req.result.createObjectStore(name,{keyPath:'id'});
   req.onsuccess=()=>{if(fail)return req.result.close();req.result.onversionchange=()=>{req.result.close();dbs.delete(name);};resolve(req.result);};
   req.onerror=()=>reject(req.error);req.onblocked=()=>{fail=true;reject(Error('Local reports database is busy'));};
  });
  dbs.set(name,p);p.catch(()=>{if(dbs.get(name)===p)dbs.delete(name);});
 }
 return dbs.get(name);
}
export async function archive(method,value,name='reports'){
 const store=await db(name);
 return new Promise((resolve,reject)=>{
  const tx=store.transaction(name,method==='getAll'?'readonly':'readwrite'),op=tx.objectStore(name)[method](value);
  tx.oncomplete=()=>resolve(op.result);tx.onabort=tx.onerror=()=>reject(tx.error);
 });
}
