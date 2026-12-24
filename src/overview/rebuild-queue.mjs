// Keep the rendered map alive until an entire replacement has been built.
// Edits may arrive during any construction yield; never publish an older
// snapshot or launch multiple expensive map builds at once.
export function rebuildQueue({build, publish, discard, pause, busy=()=>{}, failed=()=>{}}){
 let pending,active;
 async function drain(){
  let succeeded=true;
  try{
   while(pending){
    const snapshot=pending;pending=null;
    await pause();
    if(pending)continue; // Coalesce edits arriving before work began.
    let next;
    try{next=await build(snapshot);}
    catch(error){failed(error);succeeded=false;continue;}
    if(pending){discard(next);continue;}
    publish(next);succeeded=true;
   }
   return succeeded;
  }finally{active=null;busy(false);}
 }
 return snapshot=>{
  pending=snapshot;
  if(!active){
   busy(true);
   active=drain();
  }
  return active;
 };
}
