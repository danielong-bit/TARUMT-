const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export function bindCameraInput({stage,pointerMap,locked,begin,zoom,pan,rotateBy,tap,beginInteract,schedule}){
 let moved=false,spread=0,rotate=false;
 const dist=()=>{const [a,b]=pointerMap.values();return Math.hypot(a.x-b.x,a.y-b.y);};
 stage.oncontextmenu=e=>e.preventDefault();
 stage.onpointerdown=e=>{
  if(e.target.closest('button')||locked())return;
  begin();stage.setPointerCapture(e.pointerId);
  pointerMap.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY});
  if(pointerMap.size===2){spread=dist();moved=true;return;}
  moved=false;rotate=e.button===2||e.shiftKey;
 };
 stage.onpointermove=e=>{
  const old=pointerMap.get(e.pointerId);if(!old)return;
  const dx=e.clientX-old.x,dy=e.clientY-old.y;
  if(dx===0&&dy===0)return;
  if(!moved&&Math.hypot(e.clientX-old.sx,e.clientY-old.sy)<4)return;
  moved=true;old.x=e.clientX;old.y=e.clientY;
  if(pointerMap.size===2){const l=dist();if(l>0&&spread>0)zoom(spread/l);spread=l;}
  else if(rotate)rotateBy(dx,dy);else pan(dx,dy);
  beginInteract();schedule();
 };
 stage.onpointerup=e=>{
  if(!pointerMap.delete(e.pointerId)||moved||rotate||pointerMap.size)return;
  tap(e);
 };
 stage.onlostpointercapture=stage.onpointercancel=e=>pointerMap.delete(e.pointerId);
 stage.addEventListener('wheel',e=>{e.preventDefault();if(!locked()){beginInteract();zoom(Math.exp(clamp(e.deltaY*.0017,-.55,.55)),e.clientX,e.clientY);}},{passive:false});
 stage.onkeydown=e=>{
  if(locked()||!e.key.startsWith('Arrow'))return;
  e.preventDefault();begin();
  pan(e.key==='ArrowLeft'?70:e.key==='ArrowRight'?-70:0,e.key==='ArrowUp'?70:e.key==='ArrowDown'?-70:0);schedule();
 };
}
