export const STARTUP_FENCE_TIMEOUT_MS=60000;
export const STARTUP_COMPILER_TIMEOUT_MS=90000;

// Retry transient startup preparation once, after a bounded context recovery.
// Never treat an absent/false result as a valid GPU completion. The callback
// owns its renderer until it resolves; do not race an outstanding GL job.
export async function retryStartupPreparation(prepare,{lost=()=>false,waitForRestore=async()=>false,stopped=()=>false,onRetry=()=>{}}={}){
 let result={ready:false,reason:'cancelled'};
 for(let attempt=0;attempt<2&&!stopped();attempt++){
  if(lost()&&!await waitForRestore())return {ready:false,reason:'context-lost'};
  if(stopped())return {ready:false,reason:'cancelled'};
  result=await prepare()??{ready:false,reason:'unconfirmed'};
  if(result.ready&&!lost()&&!stopped())return result;
  if(result.reason==='unsupported'||result.reason==='compiler-timeout')return {ready:false,reason:result.reason};
  if(attempt===0&&!stopped())onRetry(result);
 }
 return {ready:false,reason:stopped()?'cancelled':lost()?'context-lost':result.ready?'unconfirmed':result.reason};
}

export function waitForStartupContext(canvas,lost,ms=15000){
 if(!lost())return Promise.resolve(true);
 return new Promise(resolve=>{
  const finish=()=>{
   clearTimeout(timer);canvas.removeEventListener('webglcontextrestored',restored);
   resolve(!lost());
  };
  const restored=()=>queueMicrotask(finish);
  const timer=setTimeout(finish,ms);
  canvas.addEventListener('webglcontextrestored',restored,{once:true});
  if(!lost())finish();
 });
}


// A WebGL context can become invalid before the browser delivers its loss
// event. Treat both signals as cancellation of this submitted generation;
// only the real event handler owns pause/restoration and terminal timeouts.
export function firstWalkingFrameStopped(gl,epoch,{disposed,lost,overview,currentContext,currentEpoch}){
 return ()=>disposed()||lost()||gl.isContextLost()||overview()||currentContext()!==gl||currentEpoch()!==epoch;
}

// The first frame owns submitted commands even after a map approach is held.
// Cancellation prevents transfer, not retirement of the already-issued fence.
export async function waitForViewHandoff(firstFrame,current,drain){
 const ready=await firstFrame;
 if(ready===false||!current())return false;
 const drained=await drain();
 return drained!==false&&current();
}
