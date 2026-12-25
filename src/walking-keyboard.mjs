// A focused native HUD button owns its keyboard activation. Pointer-focused
// controls and manual/free flight keep the existing game Space behavior.
export function walkingButtonSpace(event,airborne=false){
 return !airborne&&event.code==='Space'&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!event.shiftKey&&
  !!event.target?.matches?.('button:not(:disabled):focus-visible');
}
