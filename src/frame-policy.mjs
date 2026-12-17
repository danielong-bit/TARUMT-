const MENU_FRAME_MS = 125;
function wantsFrame({ hidden, paused, elapsed, forced = !1 }) { return !hidden && (!paused || forced || elapsed >= 125); }
export { MENU_FRAME_MS, wantsFrame };
