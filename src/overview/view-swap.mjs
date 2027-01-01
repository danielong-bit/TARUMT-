// Store exactly one submitted frame while the walking scene takes ownership.
// Capture inside the draw callback. WebGL may discard its buffer after paint.
export function viewSwap(source,reduce){
 let still;
 function clear(){still?.remove();still=null;}
 function capture(){
  clear();
  const canvas=document.createElement('canvas');
  canvas.width=source.width;canvas.height=source.height;
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)return;
  ctx.drawImage(source,0,0);
  canvas.setAttribute('aria-hidden','true');
  canvas.className='oa-last-frame';
  source.parentElement.append(canvas);
  still=canvas;
 }
 function reveal(){
  if(!still)return;
  const image=still;still=null;
  if(reduce||!image.animate)return image.remove();
  const fade=image.animate([{opacity:1},{opacity:0}],{duration:150,easing:'ease-out',fill:'forwards'});
  fade.onfinish=fade.oncancel=()=>image.remove();
 }
 // A previously presented walking frame cannot be read back reliably. The
 // browser can snapshot its composited pixels without another WebGL draw.
 async function toMap(draw){
  if(reduce||!document.startViewTransition)return draw();
  const swap=document.startViewTransition(draw);
  swap.ready.catch(()=>{}); // An interrupted animation still runs the update.
  await swap.updateCallbackDone;
 }
 return {capture,reveal,clear,toMap};
}

// The existing startup queue wakes once, then yields whenever the aerial
// camera is moving. A real request takes priority over this idle pass.
const started=new WeakSet();
export function warmWhenIdle(request,allowed){
 if(!request)return;
 const prepare=()=>{
  if(started.has(request)||!allowed())return;
  if(document.hidden){
   document.addEventListener('visibilitychange',prepare,{once:true});
   return;
  }
  started.add(request);
  request(true);
  request(false);
 };
 if(window.requestIdleCallback)window.requestIdleCallback(prepare,{timeout:900});
 else setTimeout(prepare,100);
}
