// Shared, versioned format for the browser archive, export and optional inbox.
const ratio=n=>Number.isFinite(n)&&n>=0&&n<=1;
// A report can be a free-flight capture outside campus, but cannot move
// the owner camera to nonphysical/unrepresentable world coordinates.
const coordinate=n=>Number.isFinite(n)&&Math.abs(n)<=100000;
const image=s=>typeof s==='string'&&s.length<=3600000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(s);
export function validReport(r){
 return r?.version===1&&typeof r.id==='string'&&/^[a-z0-9-]{6,70}$/i.test(r.id)&&
  typeof r.place==='string'&&r.place.length<=100&&Number.isFinite(r.time)&&
  typeof r.note==='string'&&r.note.trim().length>0&&r.note.length<=800&&
  ['walk','3D','2D'].includes(r.view?.mode)&&[r.view.x,r.view.z].every(coordinate)&&
  Array.isArray(r.marks)&&r.marks.length<=24&&r.marks.every(m=>ratio(m?.u)&&ratio(m.v)&&ratio(m.rx)&&ratio(m.ry))&&
  image(r.scene)&&(r.photo==null||r.photo===''||image(r.photo));
}
export function markFor(a,b,width,height){
 const min=Math.min(width,height),unit=min*.045;
 let rx=Math.abs(b.u-a.u)*width,ry=Math.abs(b.v-a.v)*height;
 if(Math.max(rx,ry)<5){rx=unit;ry=unit;}
 return {u:a.u,v:a.v,rx:Math.min(1,Math.max(rx,8)/width),ry:Math.min(1,Math.max(ry,8)/height)};
}

const databases=new Map();
function db(name){
 if(!databases.has(name)){
  const opening=new Promise((resolve,reject)=>{
   const req=indexedDB.open('tarumt-campus-'+name,1);
   let failed=false;
   req.onupgradeneeded=()=>req.result.createObjectStore(name,{keyPath:'id'});
   req.onsuccess=()=>{
    if(failed){req.result.close();return;}
    req.result.onversionchange=()=>{req.result.close();databases.delete(name);};
    resolve(req.result);
   };
   req.onerror=()=>reject(req.error);
   req.onblocked=()=>{failed=true;reject(Error('Local reports database is busy'));};
  });
  databases.set(name,opening);
  opening.catch(()=>{if(databases.get(name)===opening)databases.delete(name);});
 }
 return databases.get(name);
}
export async function archive(method,value,name='reports'){
 const store=await db(name);
 return new Promise((resolve,reject)=>{
  const tx=store.transaction(name,method==='getAll'?'readonly':'readwrite');
  const op=tx.objectStore(name)[method](value);
  tx.oncomplete=()=>resolve(op.result);
  tx.onabort=tx.onerror=()=>reject(tx.error);
 });
}
