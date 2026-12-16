// While the player is looking at a menu, redraw the backdrop at 8 Hz so
// textures can settle without monopolising a low-end phone's GPU.
export const MENU_FRAME_MS=125;
export function wantsFrame({hidden,paused,elapsed,forced=false}) {
 return !hidden&&(!paused||forced||elapsed>=MENU_FRAME_MS);
}
