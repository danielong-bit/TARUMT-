// One outstanding overview draw on software rasterizers. A queued pointer
// pose is owned by the camera, never by the GL command queue. Hardware takes
// the normal rAF path with no new WebGL synchronization calls.
export function overviewFence(context,enabled,wait=()=>new Promise(resolve=>setTimeout(resolve,16))){
 let pending=null,owner=null;
 function clear(lost=false){
  const fence=pending,gl=owner;
  pending=owner=null;
  if(fence&&!lost&&!gl.isContextLost?.())gl.deleteSync(fence);
 }
 function ready(){
  if(!pending)return true;
  if(owner!==context()||owner.isContextLost?.()){clear(true);return true;}
  if(owner.getSyncParameter(pending,owner.SYNC_STATUS)===owner.UNSIGNALED)return false;
  clear();return true;
 }
 function submitted(){
  if(!enabled)return true;
  const gl=context();
  if(!gl?.fenceSync||!gl.getSyncParameter||gl.isContextLost?.())return true;
  if(!ready())return false;
  const next=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  if(next){pending=next;owner=gl;gl.flush();}
  return true;
 }
 async function drain(current=()=>true){while(current()&&!ready())await wait();}
 return {ready,submitted,clear,drain};
}
