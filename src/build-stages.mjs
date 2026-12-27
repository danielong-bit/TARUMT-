// Synchronous callers (including geometry tests) drain exactly the same
// stages as the browser, preserving the seeded construction order.
export function buildNow(stages){
 let step;
 do {step=stages.next();} while(!step.done);
 return step.value;
}

export async function buildInFrames(stages,pause,budgetMs=10){
 let start=performance.now();
 for(;;){
  const step=stages.next();
  if(step.done)return step.value;
  // Respect work already spent in other generators in the same frame.
  const now=performance.now();
  if(now-start>=budgetMs||pause.due?.(now)){
   await pause();
   start=performance.now();
  }
 }
}

// Avoid nested setTimeout(0) 4 ms browser clamping after rAF while still
// deferring continuation to a macrotask after paint commit.
let channel,queue=[];
function nextMacrotask(fn){
 if(typeof window==='undefined'||typeof MessageChannel!=='function'||typeof requestAnimationFrame!=='function'){
  setTimeout(fn,0);
  return;
 }
 if(!channel){
  channel=new MessageChannel();
  channel.port1.unref?.();channel.port2.unref?.();
  channel.port1.onmessage=()=>{
   const batch=queue;queue=[];
   for(let i=0;i<batch.length;i++)batch[i]();
  };
 }
 queue.push(fn);
 if(queue.length===1)channel.port2.postMessage(null);
}

// A high-priority scheduler.yield() continuation can run before the next
// paint (and before input handlers). Put the continuation *after* a frame.
// A background tab stops receiving frames, so release the waiter on hide.
export function afterPaint(){
 if(typeof requestAnimationFrame!=='function'||document.hidden)return new Promise(resolve=>setTimeout(resolve,0));
 return new Promise(resolve=>{
  const id=requestAnimationFrame(resume);
  function resume(){
   cancelAnimationFrame(id);
   document.removeEventListener('visibilitychange',resume);
   nextMacrotask(resolve);
  }
  document.addEventListener('visibilitychange',resume,{once:true});
 });
}

// Short tasks may share a frame. Longer batches must give the compositor
// a turn even when this browser implements scheduler.yield().
export function framePause(budgetMs=7){
 let start=performance.now();
 function pauseDue(now){return now-start>=budgetMs;}
 async function pause(force=false){
  if(force||pauseDue(performance.now())){
   await afterPaint();
   start=performance.now();
  }else if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
  else await new Promise(resolve=>nextMacrotask(resolve));
 }
 pause.due=pauseDue;
 return pause;
}
