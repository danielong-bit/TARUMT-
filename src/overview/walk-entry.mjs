import {beforeWalkFrame} from '../frame-policy.mjs';
import {deferWalkFit} from '../frame-budget.mjs';

// Shader preparation uses transient targets and restores them after each
// compile slice. The aerial camera retains the screen until the walking
// loop requests its first real draw, including on a cached return.
export function walkEntry({renderer,el,swap,reduce,software,finish,fail}){
 let cancel=null;
 const blockKeys=e=>{
  if(!cancel||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape')el('cancel').click();
  if(!e.target.closest?.('#oa-cancel'))e.stopImmediatePropagation();
 };
 document.addEventListener('keydown',blockKeys,true);
 function launch(game,camera,point,spawn){

  const box=el('wait');
  box.firstChild.textContent=point?.arrival==='gate-1'?'Entering Gate 1…':'Entering campus…';
  box.firstChild.hidden=false;
  const applySize=deferWalkFit(renderer);
  let release;
  const stop=cancel=()=>{
   cancel=null;release();applySize(false);swap.clear();
  };
  function abort(error){
   if(cancel!==stop)return;
   stop();fail(error);
  }
  async function landed(){
   try{
    if(cancel!==stop)return;
    swap.capture();
    const held=await camera.hold();
    if(cancel!==stop)return;
    if(!held)throw Error('Aerial frame did not retire');
    camera.hide();finish();cancel=null;
    applySize();release();
   }catch(error){abort(error);}
  }
  release=beforeWalkFrame(()=>{
   box.firstChild.hidden=true;
   if(point&&!reduce&&!software){
    performance.mark('campus-dive-start');
    camera.approach(point,landed,spawn?.yaw,spawn);
   }else camera.capture(landed).catch(abort);
  });
  camera.cancelApproach();
  game.fit();
 }
 return {launch,cancel(){cancel?.();},get committed(){return !!cancel;}};
}
