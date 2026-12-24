// Tiny transaction for a real resource-preparation handoff. Never apply the
// requested era before preparation has relinquished the shared renderer.
// Cancellation only prevents committing; the owner waits for safe GL cleanup.
export function eraTransition({read,canCommit,begin,prepare,commit,finish,cancelling,onError}){
 let active=null;
 function cancel(){
  if(!active||active.cancelled)return false;
  active.cancelled=true;cancelling?.(active.to);return true;
 }
 function request(to){
  if((to!==0&&to!==1)||to===read()||active||!canCommit())return Promise.resolve(false);
  const work={to,cancelled:false};active=work;
  return (async()=>{
   let committed=false,result=null;
   try{
    begin?.(to,cancel);
    try{result=await prepare(to,()=>work.cancelled||!canCommit());}
    catch(error){onError?.(error);}
    // Non-fatal preparation failure preserves the original usable feature.
    // The owner may still submit the normal transition after releasing GL.
    if(!work.cancelled&&canCommit()){
     commit(to,result);committed=true;
    }
    return committed;
   }finally{
    if(active===work)active=null;
    finish?.({to,committed,cancelled:work.cancelled,result});
   }
  })();
 }
 return {request,cancel,get pending(){return active!==null;}};
}

// One exact last prepared/rendered logical view key for each era. This is not a
// whole-campus readiness flag. Changed pose, projection, environment or
// explicit invalidation must use the actual preparation path again.
export function eraReadiness(){
 const keys=[null,null];
 function valid(era,key){return (era===0||era===1)&&typeof key==='string'&&key.length>0;}
 return {
  mark(era,key){if(valid(era,key))keys[era]=key;},
  has(era,key){return valid(era,key)&&keys[era]===key;},
  clear(){keys[0]=keys[1]=null;}
 };
}
