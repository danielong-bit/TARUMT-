// Pointer lock can combine several samples during a long frame. Keep the
// direction of the turn, but bound an anomalous jump after lock acquisition.
export function lockedLook(dx,dy,apply){
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||(!dx&&!dy))return;
 const scale=155/Math.max(155,Math.abs(dx),Math.abs(dy));
 apply(dx*scale,dy*scale);
}

// Keep the manual camera clock separate from the bounded physics step.
export function createManualLookTime(){
 let lastDrawAt=null,pending=null;
 function reset(){lastDrawAt=null;pending=null;}
 function input(yaw,pitch){pending=Number.isFinite(yaw)&&Number.isFinite(pitch)?{yaw,pitch}:null;}
 function sample({now,dt,allowed,yaw,pitch,viewYaw,viewPitch}){
  const base=1-Math.exp(-dt*18);
  if(!allowed||!Number.isFinite(now)||!Number.isFinite(dt)||dt<0){reset();return {alpha:base,seconds:dt,elapsed:false};}
  if(lastDrawAt!==null&&now<lastDrawAt){reset();lastDrawAt=now;return {alpha:base,seconds:dt,elapsed:false};}
  const gap=lastDrawAt===null?null:now-lastDrawAt;lastDrawAt=now;
  if(!pending||pending.yaw!==yaw||pending.pitch!==pitch){pending=null;return {alpha:base,seconds:dt,elapsed:false};}
  if(Math.abs(yaw-viewYaw)<=1e-7&&Math.abs(pitch-viewPitch)<=1e-7){pending=null;return {alpha:base,seconds:dt,elapsed:false};}
  // Preserve exactly the existing smoothing at normal frame cadence. A long
  // GPU wait must not require several extra frame submissions just to converge.
  if(gap===null||gap<=55)return {alpha:base,seconds:dt,elapsed:false};
  const seconds=Math.max(dt,Math.min(.5,gap/1000)),alpha=1-Math.exp(-seconds*18);
  return {alpha,seconds,elapsed:true};
 }
 return {input,sample,reset};
}
