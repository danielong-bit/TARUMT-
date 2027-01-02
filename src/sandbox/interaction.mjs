import {Box3,Matrix4,Ray,Vector3} from 'three';

export function targetBox(id,label,origin,width,height,depth,yaw=0){
 const local=new Matrix4().makeRotationY(yaw).setPosition(origin).invert();
 const box=new Box3(new Vector3(-width/2,0,-depth/2),new Vector3(width/2,height,depth/2));
 return {id,label,box,local};
}

// Test registered volumes only. Do not raycast the campus or allocate per-frame hit lists.
const hit=new Vector3(),probe=new Ray();
export function pickTarget(ray,targets,range=4.6){
 let closest=range,selected=null;
 for(const target of targets){
  probe.copy(ray).applyMatrix4(target.local);
  if(!probe.intersectBox(target.box,hit))continue;
  const distance=hit.distanceTo(probe.origin);
  if(distance<closest){closest=distance;selected=target;}
 }
 return selected;
}

export function interactionHud(bus,targets,allowed){
 const hud=document.createElement('div');
 hud.id='sandbox-hud';hud.hidden=true;
 hud.innerHTML=`
  <i class="sb-ring" aria-hidden="true"></i>
  <div class="sb-caption" role="status" aria-live="polite" hidden><b></b><span></span></div>
  <div class="sb-reactions" role="status"></div>
  <div class="sb-actions" hidden>
   <small>Aim at the guard or blue intercom</small>
   <button type="button" hidden><kbd>E</kbd><span></span></button>
  </div>`;
 document.body.append(hud);
 const button=hud.querySelector('button'),label=button.querySelector('span');
 const caption=/** @type {HTMLElement} */(hud.querySelector('.sb-caption')),speaker=caption.querySelector('b'),line=caption.querySelector('span');
 const actions=button.parentElement,hint=actions.querySelector('small');
 const ray=new Ray(),queue=[];
 const reactions=hud.querySelector('.sb-reactions');
 const offReaction=bus.on('crowdLine',({speaker,text})=>{
  const row=document.createElement('div'),who=document.createElement('b');
  who.textContent=speaker;row.append(who,text);
  while(reactions.childElementCount>=3)reactions.firstChild.remove();
  reactions.append(row);
  setTimeout(()=>row.remove(),2450);
 });
 let dynamic=null;
 let remaining=0,lock=0,hintUntil=null;
 function advance(){
  const message=queue.shift();
  caption.hidden=!message;
  if(!message)return;
  speaker.textContent=message.speaker;line.textContent=message.text;
  remaining=message.duration??2.2;
 }
 const offCaption=bus.on('subtitle',message=>{
  if(message.priority){queue.length=0;caption.hidden=true;}
  if(queue.length>=3)return;
  queue.push(message);
  if(caption.hidden)advance();
 });
 const offFocus=bus.on('focus',id=>{
  const item=dynamic?.id===id?dynamic:targets.find(t=>t.id===id);
  button.classList.toggle('sb-toss',id==='toss');
  hud.classList.toggle('locked',!!item);
  button.hidden=!item;hint.hidden=!!item||performance.now()>=hintUntil;
  label.textContent=item?.label??'';
 });
 function interact(){
  if(hud.hidden||!bus.player.focus||!allowed()||document.querySelector('dialog[open]'))return false;
  if(lock>0)return true;
  lock=.35;hintUntil=0;hint.hidden=true;
  bus.emit('interact',bus.player.focus);
  return true;
 }
 button.onclick=interact;
 function tick(dt,camera,active,near,extra){
  dynamic=extra;
  if(hud.hidden===active)hud.hidden=!active;
  if(!active){
   bus.focus(null);
   if(!caption.hidden){queue.length=0;caption.hidden=true;remaining=0;}
   lock=0;return;
  }
  lock=Math.max(0,lock-dt);
  if(remaining>0&&(remaining-=dt)<=0)advance();
  if(extra){actions.hidden=false;bus.focus(extra.id);if(label.textContent!==extra.label)label.textContent=extra.label;return;}
  if(actions.hidden===near)actions.hidden=!near;
  if(!near){bus.focus(null);return;}
  const now=performance.now();
  if(hintUntil===null)hintUntil=now+3500;
  if(now>=hintUntil&&!hint.hidden)hint.hidden=true;
  ray.origin.copy(camera.position);
  ray.direction.set(0,0,-1).applyQuaternion(camera.quaternion);
  bus.focus(pickTarget(ray,targets)?.id??null);
 }
 return {tick,interact,dispose(){offCaption();offReaction();offFocus();hud.remove();}};
}
