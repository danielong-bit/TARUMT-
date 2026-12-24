import LandscapeWorker from './landscape.worker.mjs?worker&inline';

export function prepareOverviewLandscape(plan,lite,streets){
 if(typeof Worker!=='function'||typeof OffscreenCanvas!=='function')return Promise.resolve(null);
 let worker;
 try{worker=new LandscapeWorker();}catch{return Promise.resolve(null);}
 return new Promise(resolve=>{
  let done=false,timer;
  const finish=result=>{if(done)return;done=true;clearTimeout(timer);clearTimeout(cap);worker.terminate();performance.mark(result?'campus-landscape-worker-ready':'campus-landscape-worker-fallback');resolve(result);};
  const arm=ms=>{clearTimeout(timer);timer=setTimeout(()=>finish(null),ms);};
  const cap=setTimeout(()=>finish(null),90000);
  arm(12000); // Worker startup, not a fictitious loading percentage.
  worker.onmessage=({data})=>{
   if(data.progress){arm(30000);return;}
   finish(data.error?null:data);
  };
  worker.onmessageerror=()=>finish(null);
  worker.onerror=e=>{e.preventDefault();finish(null);};
  // The index has methods, and is the immutable official road index. Drafts
  // change the explicit footprints and road arrays; the worker rebuilds it.
  const {index,...serializable}=plan;
  try{worker.postMessage({plan:serializable,lite,streets});}catch{finish(null);}
 });
}
