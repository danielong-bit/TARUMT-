// Synchronous callers (including geometry tests) drain exactly the same
// stages as the browser, preserving the seeded construction order.
export function buildNow(stages){
 let step;
 do {step=stages.next();} while(!step.done);
 return step.value;
}

export async function buildInFrames(stages,pause){
 let start=performance.now();
 for(;;){
  const step=stages.next();
  if(step.done)return step.value;
  if(performance.now()-start>=6){
   await pause();
   start=performance.now();
  }
 }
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
   setTimeout(resolve,0);
  }
  document.addEventListener('visibilitychange',resume,{once:true});
 });
}

// Short tasks may share a frame. Longer batches must give the compositor
// a turn even when this browser implements scheduler.yield().
export function framePause(){
 let start=performance.now();
 return async function pause(force=false){
  if(force||performance.now()-start>=9){
   await afterPaint();
   start=performance.now();
  }else if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
  else await new Promise(resolve=>setTimeout(resolve,0));
 };
}
