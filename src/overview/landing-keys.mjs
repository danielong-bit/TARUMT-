import {onFirstControlFrame} from '../frame-policy.mjs';

const movement=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','ShiftLeft','ShiftRight']);

// The normal key handler deliberately ignores keydown and repeats until
// the first frame retires. Remember only movement still held at reveal.
export function landingKeys(target=window){
 const held=new Map();
 let controller=null,release=null;
 function clear(){held.clear();}
 function cancel(){
  release?.();release=null;
  controller?.abort();controller=null;
  clear();
 }
 function begin(){
  cancel();
  controller=new AbortController();
  const options={capture:true,signal:controller.signal};
  target.addEventListener('keydown',event=>{
   const {code,key,shiftKey,ctrlKey,metaKey,altKey}=event;
   if(!movement.has(code)||event.repeat||ctrlKey||metaKey||altKey||event.isComposing)return;
   if(event.target?.closest?.('input,select,textarea,[contenteditable],dialog'))return;
   held.set(code,{code,key,shiftKey});
  },options);
  target.addEventListener('keyup',event=>held.delete(event.code),options);
  target.addEventListener('blur',event=>{if(event.target===target)clear();},options);
  target.document.addEventListener('visibilitychange',clear,options);
  target.addEventListener('pagehide',cancel,options);
 }
 function reveal(){
  if(!controller||release)return;
  release=onFirstControlFrame(paused=>{
   const keys=paused?[]:[...held.values()];
   cancel();
   for(const key of keys)target.dispatchEvent(new KeyboardEvent('keydown',key));
  });
 }
 return {begin,cancel,reveal};
}
