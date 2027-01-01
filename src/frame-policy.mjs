const MENU_FRAME_MS = 125;
function menuInterval(lastRenderMs = 0) {
 const cost = Number.isFinite(lastRenderMs) && lastRenderMs > 0 ? lastRenderMs : 0;
 return cost > 45 ? Math.min(2000, Math.max(MENU_FRAME_MS, cost * 2.5)) : MENU_FRAME_MS;
}
// A committed entry must finish the aerial approach before the walking
// loop submits to the shared canvas. This runs after shader preparation.
let pendingEntry=null;
export function beforeWalkFrame(ready){
 const entry=pendingEntry={ready};
 return ()=>{if(pendingEntry===entry)pendingEntry=null;};
}
// The reveal fence resolves before the normal input lock is released.
// Deliver buffered movement inside the very next eligible game tick.
let landingInput=null;
export function onFirstControlFrame(callback){
 landingInput=callback;
 return ()=>{if(landingInput===callback)landingInput=null;};
}
// A paused era fade is live animation. The renderer still waits on its GPU
// fence before calling wantsFrame, so we cannot pile up work on slower GPUs.
let eraFading=false;
export function setEraBlend(value){
 eraFading=value>0&&value<1;
}
function wantsFrame({ hidden, paused, elapsed, forced = !1, renderMs = 0 }) {
 if(!hidden&&pendingEntry){
  const ready=pendingEntry.ready;
  pendingEntry.ready=null;
  ready?.();
  return false;
 }
 if(!hidden&&landingInput){
  const resume=landingInput;
  landingInput=null;
  resume(paused);
 }
 return !hidden && (!paused || forced || eraFading || elapsed >= menuInterval(renderMs));
}
// Pointer lock deliberately has no drag object. Keep the renderer active
// until the smoothed pose settles, and keep shader/texture idle warming out
// of the main thread while the player is moving their view.
function viewMotionActive(now,lastInput,yaw,viewYaw,pitch,viewPitch){
 return now-lastInput<240||Math.abs(yaw-viewYaw)>.0009||Math.abs(pitch-viewPitch)>.0009;
}
export { MENU_FRAME_MS, menuInterval, wantsFrame, viewMotionActive };

