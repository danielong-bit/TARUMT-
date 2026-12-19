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
  if(performance.now()-start>=12){
   await pause();
   start=performance.now();
  }
 }
}
