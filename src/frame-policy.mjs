const MENU_FRAME_MS = 125;
function menuInterval(lastRenderMs = 0) {
 const cost = Number.isFinite(lastRenderMs) && lastRenderMs > 0 ? lastRenderMs : 0;
 return cost > 45 ? Math.min(2000, Math.max(MENU_FRAME_MS, cost * 2.5)) : MENU_FRAME_MS;
}
function wantsFrame({ hidden, paused, elapsed, forced = !1, renderMs = 0 }) {
 return !hidden && (!paused || forced || elapsed >= menuInterval(renderMs));
}
// Low-end software WebGL yields between expensive *idle* walking frames.
// An automatic route is movement too, even with no keyboard or joystick input.
function softwareWalkShouldWait({software,paused,forced,manual,automatic,talking,airborne,moving,transition,gpuMs,gpuEnd,now}){
 if(!software||paused||forced||manual||(automatic&&!talking)||airborne||moving||transition)return false;
 return gpuMs>450&&gpuEnd>0&&now-gpuEnd<Math.min(4000,gpuMs*1.5);
}
export { MENU_FRAME_MS, menuInterval, wantsFrame, softwareWalkShouldWait };

