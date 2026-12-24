const MENU_FRAME_MS = 125;
function menuInterval(lastRenderMs = 0) {
 const cost = Number.isFinite(lastRenderMs) && lastRenderMs > 0 ? lastRenderMs : 0;
 return cost > 45 ? Math.min(2000, Math.max(MENU_FRAME_MS, cost * 2.5)) : MENU_FRAME_MS;
}
function wantsFrame({ hidden, paused, elapsed, forced = !1, renderMs = 0 }) {
 return !hidden && (!paused || forced || elapsed >= menuInterval(renderMs));
}
// Pointer lock deliberately has no drag object. Keep the renderer active
// until the smoothed pose settles, and keep shader/texture idle warming out
// of the main thread while the player is moving their view.
function viewMotionActive(now,lastInput,yaw,viewYaw,pitch,viewPitch){
 return now-lastInput<240||Math.abs(yaw-viewYaw)>.0009||Math.abs(pitch-viewPitch)>.0009;
}
export { MENU_FRAME_MS, menuInterval, wantsFrame, viewMotionActive };

