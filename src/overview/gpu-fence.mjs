// One outstanding overview draw on software rasterizers. A queued pointer
// pose is owned by the camera, never by the GL command queue. Hardware takes
// the normal rAF path with no new WebGL synchronization calls.
export function overviewFence(context,enabled,wait=()=>new Promise(resolve=>setTimeout(resolve,16)),{timeoutMs=60000,now=()=>performance.now()}={}){
 let pending=null,owner=null,issuedAt=0,generation=0,failure=null;
 function retire(lost=false){
  const fence=pending,gl=owner;
  pending=owner=null;issuedAt=0;
  if(fence&&!lost&&!gl.isContextLost?.())try{gl.deleteSync(fence);}catch{}
 }
 function clear(lost=false){generation++;retire(lost);failure=null;}
 function fail(reason){failure??=reason;return false;}
 function ready(){
  if(pending&&(owner!==context()||owner.isContextLost?.())){clear(true);return true;}
  if(failure)return false;
  if(!pending)return true;
  let status;
  try{status=owner.getSyncParameter(pending,owner.SYNC_STATUS);}
  catch{if(owner.isContextLost?.()){clear(true);return true;}return fail('fence-status-exception');}
  if(owner.isContextLost?.()){clear(true);return true;}
  // Neither a null/undefined result nor an unknown GLenum is retirement.
  if(typeof owner.SIGNALED==='number'&&status===owner.SIGNALED){retire();return true;}
  if(typeof owner.UNSIGNALED!=='number'||status!==owner.UNSIGNALED)return fail('fence-status-invalid');
  if(now()-issuedAt>=timeoutMs)return fail('fence-timeout');
  return false;
 }
 function submitted(){
  if(!enabled)return true;
  const gl=context();
  if(gl?.isContextLost?.())return false;
  // Preserve the ordinary compatibility path when no fence API is present.
  if(!ready())return false;
  if(!gl?.fenceSync||!gl.getSyncParameter)return true;
  try{
   const next=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
   if(!next)return gl.isContextLost?.()?false:fail('fence-allocation');
   pending=next;owner=gl;issuedAt=now();gl.flush();
  }catch{if(gl.isContextLost?.()){clear(true);return false;}return fail('fence-submission-exception');}
  return true;
 }
 async function drain(current=()=>true){
  const epoch=generation;
  while(current()&&epoch===generation){
   if(enabled&&context()?.isContextLost?.())return false;
   if(ready())return current()&&epoch===generation;
   if(failure)return false;
   await wait();
  }
  // A cancelled request must not delete an in-flight sync or certify a
  // new context generation. Its owner can still complete or explicitly clear.
  return false;
 }
 return {ready,submitted,clear,drain,get failure(){return failure;}};
}
