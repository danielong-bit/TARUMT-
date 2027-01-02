import {beginGate,endGate} from '../startup-idle.mjs';
import {gateProgress,mapProgress} from '../loading/map-progress.mjs';

// Interactive launches only count the map. A blocking preload can still
// request a fenced ground draw for callers that need both scenes ready.
export function gateStartup({enabled,renderer,loading,boot,request,background=false}){
 let step,confirm;
 const parallel=(globalThis.navigator?.hardwareConcurrency??0)>=6&&
  (!globalThis.navigator?.deviceMemory||navigator.deviceMemory>4);
 function start(){
  step=mapProgress(loading,enabled&&!background);
  return item=>{
   if(enabled&&item===(parallel?'plan':'landscape')){
    boot(true);
    request(true);
   }
   step(item);
   if(item==='frame')step=null;
  };
 }
 function progress(message,fraction){
  if(!enabled||background||!step)return;
  if(Number.isFinite(fraction))step('walk-'+Math.round(fraction*14));
  if(message)loading.progress(message,'map');
 }
 async function prepare(walkReady){
  if(!enabled||background)return;
  loading.progress('Preparing Gate 1…','map');
  const game=await walkReady;
  if(loading.failed)return;
  loading.progress('Preparing Gate 1 graphics…','map');
  beginGate(renderer,{primeTurn:true});
  gateProgress.set(renderer,{
   layout:n=>step('layout',n),
   link:n=>step('link',n),
   textures(){
    step('layout',1);step('link',1);
    loading.progress('Loading Gate 1 textures…','map');
   }
  });
  // fit() uses the real spawn, camera, materials and post-processing while
  // paused. Never enter gameplay or start audio on the user's behalf.
  await new Promise(resolve=>{
   confirm=resolve;
   game.fit();
  });
 }
 function reveal(){
  if(!confirm)return false;
  const done=confirm;confirm=null;
  performance.mark('campus-gate-primed');
  endGate(renderer);
  gateProgress.delete(renderer);
  step('layout',1);step('link',1);step('textures');step('gate-frame');
  done();
  return true;
 }
 return {start,progress,prepare,reveal,get drawing(){return !!confirm;}};
}
