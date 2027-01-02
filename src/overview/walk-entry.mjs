import {landingKeys} from './landing-keys.mjs';
import {beginGate,endGate} from '../startup-idle.mjs';
import {beforeWalkFrame} from '../frame-policy.mjs';
import {deferWalkFit} from '../frame-budget.mjs';

// Shader preparation uses transient targets and restores them after each
// compile slice. The aerial camera retains the screen until the walking
// loop requests its first real draw, including on a cached return.
// The map knows the Gate 1 spawn before the walking world exists. Whichever
// side finishes last must acquire a freshly drawn frame for the crossfade.
export function gateDive(camera,point,onWait){
 let arrived=false,ready=null,stopped=false;
 performance.mark('campus-dive-start');
 camera.approach(point,()=>{
  if(stopped)return;
  arrived=true;
  performance.mark('campus-dive-approach-complete');
  if(ready)ready();else onWait?.();
 },undefined,undefined,()=>!!ready);
 return {
  get arrived(){return arrived;},
  ready(land,fail){
   if(stopped)return;
   if(arrived)camera.capture(land).catch(fail);
   else ready=land;
  },
  stop(){stopped=true;ready=null;}
 };
}

export function walkEntry({renderer,el,swap,motion,software,finish,fail}){
 const keys=landingKeys();
 let cancel=null,dive=null,landing=false;
 const blockKeys=e=>{
  if(!cancel||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape')el('cancel').click();
  if(!['Enter',' '].includes(e.key)||!e.target.closest?.('#oa-cancel'))e.stopImmediatePropagation();
 };
 document.addEventListener('keydown',blockKeys,true);
 function launch(game,camera,point,spawn){
  const box=el('wait');
  if(dive)beginGate(renderer,{primeTurn:true});
  box.firstChild.textContent=point?.arrival==='gate-1'?'Entering Gate 1…':'Entering campus…';
  box.firstChild.hidden=!!dive&&!dive.arrived;
  const applySize=deferWalkFit(renderer);
  let release;
  const stop=cancel=()=>{
   cancel=null;keys.cancel();endGate(renderer);release();applySize(false);swap.clear();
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
    landing=!!dive;camera.hide();finish();cancel=dive=null;endGate(renderer,true);
    applySize();release();
   }catch(error){abort(error);}
  }
  release=beforeWalkFrame(()=>{
   box.firstChild.hidden=true;
   if(dive)return dive.ready(landed,abort);
   if(point&&!motion.reduceMotion&&!software){
    performance.mark('campus-dive-start');
    camera.approach(point,landed,spawn?.yaw,spawn);
   }else camera.capture(landed).catch(abort);
  });
  if(dive)camera.resumeApproach();else camera.cancelApproach();
  game.fit();
 }
 return {
  launch,
  begin(action,camera,point){
   if(!point||!['gate-1','yum-yum','citc'].includes(action))return;
   if(action==='gate-1')keys.begin();
   if(motion.reduceMotion)return;
   el('wait').firstChild.hidden=true;
   dive=gateDive(camera,point);
  },
  reveal(){
   if(landing){performance.mark('campus-dive-landed');landing=false;}
   keys.reveal();
  },
  cancel(){keys.cancel();dive?.stop();dive=null;cancel?.();},
  get committed(){return !!cancel;}
 };
}
