import {Vector3} from 'three';

// Competitive aiming: one visible E action, independent secondary shortcuts.
// Reuse button elements across frames so a moving target can't swallow a tap.
export function campusActions({hud,state,camera,mover}){
 const bar=document.createElement('div');bar.className='sb-extra';bar.hidden=true;hud.append(bar);
 const buttons=new Map(),actions=new Map(),forward=new Vector3(),delta=new Vector3();
 let best,rank,active,clock=0;
 const perform=fn=>{if(!active||!fn||clock>0||state.scene.phone)return;clock=.16;fn();};
 const off=state.on('interact',id=>{if(best?.id===id)perform(best.fn);});
 function begin(dt,canUse){
  clock=Math.max(0,clock-dt);active=canUse;rank=-Infinity;best=null;actions.clear();
  forward.set(0,0,-1).applyQuaternion(camera.quaternion);
 }
 function offer(id,label,position,fn,range=4.5,radius=.85,priority=0){
  if(!active||!position)return;
  delta.subVectors(position,camera.position);
  const distance=delta.length(),along=forward.dot(delta);
  if(distance>range||along<=0)return;
  const miss=Math.sqrt(Math.max(0,distance*distance-along*along));
  if(miss>radius)return;
  const score=priority*10-miss/Math.max(radius,.01)-distance*.09;
  if(score<=rank)return;
  for(let f=.32;f<distance-.45;f+=.34){
   const a=f/distance,p=camera.position;
   if(!mover.openSight(p.x+a*delta.x,p.y+a*delta.y,p.z+a*delta.z,.04))return;
  }
  rank=score;best={id:'campus:'+id,label,fn};
 }
 function action(id,label,code,fn,priority=0){
  if(!active)return;
  const previous=actions.get(code||id);
  if(!previous||previous.priority<priority)actions.set(code||id,{id,label,code,fn,priority});
 }
 function key(e){
  if(!active||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target?.closest?.('input,textarea,select,[contenteditable]'))return;
  const item=actions.get(e.code);
  if(!item||state.scene.phone||state.scene.activity)return;
  e.preventDefault();e.stopImmediatePropagation();perform(item.fn);
 }
 window.addEventListener('keydown',key,true);
 function end(){
  if(!active||state.scene.phone){actions.clear();best=null;}
  for(const [key,b] of buttons)if(!actions.has(key))b.hidden=true;
  for(const [key,item] of actions){
   let b=buttons.get(key);
   if(!b){
    b=document.createElement('button');b.type='button';b.innerHTML='<kbd></kbd><span></span>';
    b.onclick=()=>perform(actions.get(key)?.fn);buttons.set(key,b);bar.append(b);
   }
   b.hidden=false;
   if(b.lastChild.textContent!==item.label)b.lastChild.textContent=item.label;
   const hint=(item.code||'').replace(/^(Key|Digit)/,'');
   if(b.firstChild.textContent!==hint)b.firstChild.textContent=hint;
   const order=String(-Math.round(item.priority));
   if(b.style.order!==order)b.style.order=order;
  }
  if(bar.hidden===!!actions.size)bar.hidden=!actions.size;
  return best;
 }
 return {begin,offer,action,end,dispose(){off();bar.remove();window.removeEventListener('keydown',key,true);}};
}
