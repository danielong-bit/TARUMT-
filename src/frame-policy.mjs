const MENU_FRAME_MS = 125;
function menuInterval(lastRenderMs = 0) {
 const cost = Number.isFinite(lastRenderMs) && lastRenderMs > 0 ? lastRenderMs : 0;
 return cost > 45 ? Math.min(2000, Math.max(MENU_FRAME_MS, cost * 2.5)) : MENU_FRAME_MS;
}
function wantsFrame({ hidden, paused, elapsed, forced = !1, renderMs = 0 }) {
 return !hidden && (!paused || forced || elapsed >= menuInterval(renderMs));
}
export { MENU_FRAME_MS, menuInterval, wantsFrame };

