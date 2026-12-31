export function runLandscapeJobs(WorkerClass,plan,lite,streets,parallel,version=null){
 const jobs=new Set();
 try{jobs.add(new WorkerClass());}catch{return Promise.resolve(null);}
 if(parallel)try{jobs.add(new WorkerClass());}catch{/* continue with one */}
 const split=jobs.size===2;
 // The worker rebuilds the immutable official road index. Draft footprints
 // remain specific to this request, including on owner map rebuilds.
 const {index,...serializable}=plan;
 const result={};
 return new Promise(resolve=>{
  let done=false,timer;
  const finish=data=>{
   if(done)return;
   done=true;clearTimeout(timer);clearTimeout(cap);
   for(const worker of jobs)worker.terminate();
   performance.mark(data?'campus-landscape-worker-ready':'campus-landscape-worker-fallback');
   resolve(data);
  };
  const arm=ms=>{clearTimeout(timer);timer=setTimeout(()=>finish(null),ms);};
  const cap=setTimeout(()=>finish(null),90000);
  arm(12000);
  let n=0;
  for(const worker of jobs){
   const part=split?(n++===0?'canvas':'grid'):'all';
   worker.onmessage=({data})=>{
    if(done||!jobs.has(worker))return;
    if(data.progress){arm(30000);return;}
    if(data.error){finish(null);return;}
    if(data.cacheHit)performance.mark('campus-landscape-cache-hit');
    Object.assign(result,data);
    if(!data.saving)worker.terminate();
    jobs.delete(worker);
    if(!jobs.size)finish(result);
   };
   worker.onmessageerror=()=>finish(null);
   worker.onerror=e=>{e.preventDefault();finish(null);};
   try{
    worker.postMessage(part==='grid'?{plan:{roads:plan.roads},lite,part}:{plan:serializable,lite,streets,part,...(part==='canvas'&&version?{version}:{})});
   }catch{finish(null);return;}
  }
 });
}
