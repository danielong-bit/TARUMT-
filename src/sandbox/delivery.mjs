import {Vector3,Quaternion,MathUtils} from 'three';
import {changeKit} from './kit.mjs';
import {sandboxEvents} from './contracts.mjs';

import {products,flavours,replies,title,stars,deliveryView,menuClick} from './deliveryMenu.mjs';
export {deliveryView};

export function receiveItem(state,order){
 const {player:p}=state;
 changeKit(p,'away');
 if(order.item==='tea'){
  p.tea.remaining=3;p.tea.sugar=order.sugar;
  state.emit('teaFlavour',order.sugar);
 }else if(order.item==='pants')p.outfit='compliant';
 p.held=order.item;
 state.emit('kit',order.item);state.emit('phoneSync');
}

// Delivery time advances in active gameplay only. The parcel starts above the
// player and converges on the left-hand anchor regardless of camera pitch.
export function installDelivery(state,scene,camera){
 const hud=document.querySelector('#sandbox-hud');
 const prompt=document.createElement('div');prompt.className='yy-prompt';prompt.hidden=true;
 hud.append(prompt);
 let serial=428,order=null,sugar=flavours[0],parcel=null,elapsed=0,timer=0,pants=0;
 const toHand=new Vector3(),rotation=new Quaternion(),drop=new Vector3();
 const message=(text,from='Auntie')=>state.emit('mobileMessage',{from,text});
 const island=text=>state.emit('mobileEvent',{text,app:'delivery'});
 const notify=(key,text)=>state.emit(sandboxEvents.voice,{key,speaker:'Auntie',text,duration:2});
 function submit(item,repeat=false){
  if(!Object.hasOwn(products,item)||order&&!order.delivered)return;
  const line=(item==='tea'?'Teh Ice':products[item].name)+' coming ah! Look up!';
  order={id:++serial,item,sugar,line,delivered:false,rating:0};
  state.scene.deliveryRating=false;
  const request={item};
  state.emit('parcelMesh',request);
  parcel=request.mesh;
  if(parcel){parcel.visible=false;scene.add(parcel);}
  elapsed=0;timer=0;
  prompt.textContent='↑  Right above you — look up to catch!';
  prompt.hidden=false;
  state.emit('phoneRefresh','delivery');
  message('Order #'+serial+' · '+line);island('Auntie on the way · #'+serial);
  if(repeat)notify('usual','Same as usual ah? Coming!');
  else notify(item==='tissue'?'pack':item,line);
 }
 function click(button){
  const b=button.dataset;
  if(b.order){submit(b.order);return;}
  if(b.reorder!==undefined&&order){sugar=order.sugar;submit(order.item,true);return;}
  if(flavours.includes(b.sugar))sugar=b.sugar;
  if(b.product||b.category||b.dismiss!==undefined||b.sugar){
   if(button.closest)menuClick(button,sugar);
   return;
  }
  if(order&&replies[+b.reply]){
   if(order.reply===+b.reply)return;
   order.reply=+b.reply;
   order.response=order.reply?'Steady lah, double bag for you!':'Welcome, come again ah!';
   message(replies[order.reply],'You');message(order.response);
   notify(order.reply?'doubleBag':'chat',order.response);
  }else if(order?.delivered&&/^[1-5]$/.test(b.rating)){
   order.rating=+b.rating;
   state.scene.deliveryRating=false;
   message(order.rating>=4?'Wah, thank you! Next time I give extra ice.':'Aiya, next one I pack better.');
   timer=0;prompt.hidden=true;
  }else return;
  const before=button.closest?.('.yy-catalog');
  const scroll=before?.scrollTop;
  state.emit('phoneRefresh','delivery');
  if(scroll){
   const after=hud.querySelector('.yy-catalog');
   if(after)after.scrollTop=scroll;
  }
 }
 prompt.onclick=e=>{if(!(e.target instanceof Element))return;const button=e.target.closest('[data-rating]');if(button)click(button);};
 function arrive(){
  order.delivered=true;
  state.scene.deliveryRating=true;
  parcel?.removeFromParent();parcel=null;
  receiveItem(state,order);
  if(order.item==='pants')pants=.55;
  const receipt='Order #'+order.id+' · '+title(order)+' delivered!';
  message(receipt);island('Caught · #'+order.id);
  state.emit(sandboxEvents.voice,{key:'airdrop',channel:'crowdLine'});
  prompt.innerHTML=`<span>Order #${order.id} · Rate delivery</span>${stars(order)}`;
  timer=6;
  state.emit('phoneRefresh','delivery');
 }
 function tick(dt){
  if(!order)return;
  const {walking,phase,phone,reduceMotion}=state.scene;
  const active=walking&&(phase==='PATROL'||phase==='RELEASE');
  prompt.hidden=phone||!active||order.delivered&&timer<=0;
  if(!active){if(parcel)parcel.visible=false;return;}
  if(order.delivered){
   if(timer>0)timer-=dt;
   if(pants>0&&(pants-=dt)<=0&&state.player.held==='pants'){
    changeKit(state.player,'away');state.emit('phoneSync');
   }
   return;
  }
  elapsed+=dt*(camera.rotation.x>.55?1.45:1);
  if(elapsed>=3.7){arrive();return;}
  if(!parcel)return;
  const t=MathUtils.smoothstep(elapsed,1.6,3.7);
  const depth=.3,aspect=Math.min(1.45,camera.aspect);
  const tan=Math.tan(camera.fov*Math.PI/360);
  toHand.set(-aspect*depth*tan*.55,-depth*tan*.15,-depth).applyQuaternion(camera.quaternion);
  drop.set(-Math.sin(camera.rotation.y)*.92,reduceMotion?.88:4.6-elapsed*.96,-Math.cos(camera.rotation.y)*.92);
  parcel.visible=true;
  parcel.position.copy(camera.position).add(drop.lerp(toHand,t));
  parcel.scale.setScalar(1.32-t*.93);
  rotation.setFromAxisAngle(up, camera.rotation.y+(reduceMotion?0:elapsed*2.5));
  parcel.quaternion.copy(rotation).slerp(camera.quaternion,t);
 }
 const offRate=state.on('delivery:rate',rating=>click({dataset:{rating}}));
 return {tick,view:()=>deliveryView(order),click,dispose(){
  offRate();
  prompt.remove();parcel?.removeFromParent();
 }};
}
const up=new Vector3(0,1,0);
