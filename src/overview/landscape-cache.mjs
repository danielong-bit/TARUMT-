// Store only one release of the public base map, never edits or player state.
// The worker owns all structured cloning so a cache hit cannot pause input.
export async function openLandscapeCache(key,storage=globalThis.indexedDB){
 if(!key||!storage)return;
 return new Promise(resolve=>{
  const req=storage.open('tarumt-overview',1);
  const timer=setTimeout(resolve,120);
  req.onupgradeneeded=()=>req.result.createObjectStore('terrain');
  req.onerror=req.onblocked=()=>{clearTimeout(timer);resolve();};
  req.onsuccess=()=>{
   clearTimeout(timer);
   const db=req.result;
   db.onversionchange=()=>db.close();
   resolve({
    read:()=>new Promise(done=>{
     const timeout=setTimeout(done,600);
     const get=db.transaction('terrain').objectStore('terrain').get(key);
     get.onsuccess=get.onerror=()=>{clearTimeout(timeout);done(get.error?undefined:get.result);};
    }),
    write:data=>new Promise(done=>{
     const tx=db.transaction('terrain','readwrite');
     tx.oncomplete=tx.onabort=()=>done();
     const store=tx.objectStore('terrain');
     store.clear();
     store.put(data,key);
    }),
    close:()=>db.close()
   });
  };
 }).catch(()=>undefined);
}

export function terrainBuffers(data){
 if(!data?.bottomUp||!Array.isArray(data.blocks)||!Array.isArray(data.plants)||
    data.width!==3975||data.height!==2640||!(data.pixels instanceof Uint8ClampedArray)||
    data.pixels.length!==4*data.width*data.height)return null;
 const {position,color,normal,nightNear}=data.districtBuffers??{};
 if(![position,color,normal,nightNear].every(a=>a instanceof Float32Array&&a.length)||
    position.length%9||position.length!==color.length||position.length!==normal.length||
    position.length!==nightNear.length*3)return null;
 return [data.pixels,position,color,normal,nightNear].map(a=>a.buffer);
}
