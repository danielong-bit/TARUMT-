import {Vector3,Quaternion,MathUtils} from 'three';
import {changeKit} from './kit.mjs';

const products={
 tea:['Ikat Tepi Teh Ice','Fresh milk tea · 3 sips'],
 selipar:['Selipar (Pair)','Wear them with short pants'],
 umbrella:['Foldable Umbrella','Open and fold by hand'],
 pants:['Borrowed Long Pants','Includes trainers and student ID']
};
const flavours=['Biasa','Kurang Manis','Kaw'];
const replies=['Thanks Auntie!','Jangan tumpah'];
const title=o=>products[o.item][0]+(o.item==='tea'?' · '+o.sugar:'');
const stars=o=>`<div class="yy-stars" role="group" aria-label="Rate your order">${[1,2,3,4,5].map(n=>
 `<button data-rating="${n}" aria-label="${n} stars" aria-pressed="${n===o.rating}" class="${n<=o.rating?'yy-lit':''}">★</button>`
).join('')}</div>`;

export function deliveryView(order,sugar){
 const queued=order&&!order.delivered;
 const show=o=>`<section><small>Order #${o.id} · ${queued?'In flight':'Delivered'}</small>
 <strong>${title(o)}</strong>
 ${queued?'<p>Right above you — look up to catch!</p>':`
 <button class="yy-again" data-reorder>Same as usual ah? <b>Reorder</b></button>
 ${o.rating?'<p>Thanks for the '+o.rating+' stars!</p>':'<small>Rate your delivery</small>'}${stars(o)}`}
 <p>Auntie · ${o.response??o.line}</p>
 <div class="yy-choice">${replies.map((text,i)=>`<button data-reply="${i}" aria-pressed="${o.reply===i}">${text}</button>`).join('')}</div></section>`;
 return `<div class="yy"><h2>Yum Yum</h2><p>Campus airdrop · Free delivery</p>
 ${order?show(order):''}
 ${Object.entries(products).map(([key,[name,note]])=>`<section><strong>${name}</strong><small>${note}</small>
 ${key==='tea'?`<div class="yy-choice">${flavours.map(v=>`<button data-sugar="${v}" aria-pressed="${v===sugar}">${v}</button>`).join('')}</div>`:''}
 <button class="yy-order" data-order="${key}" ${queued?'disabled':''}>Order free <span>↑</span></button></section>`).join('')}</div>`;
}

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
 const notify=(text,speaker='Auntie')=>state.emit('subtitle',{speaker,text,duration:2});
 function submit(item){
  if(!Object.hasOwn(products,item)||order&&!order.delivered)return;
  const line=(item==='tea'?'Teh Ice':products[item][0])+' coming ah! Look up!';
  order={id:++serial,item,sugar,line,delivered:false,rating:0};
  const request={item};
  state.emit('parcelMesh',request);
  parcel=request.mesh;
  if(parcel){parcel.visible=false;scene.add(parcel);}
  elapsed=0;timer=0;
  prompt.textContent='↑  Right above you — look up to catch!';
  prompt.hidden=false;
  state.emit('phoneClose');
  message('Order #'+serial+' · '+line);island('Auntie on the way · #'+serial);
  notify(line);
 }
 function click(button){
  const b=button.dataset;
  if(b.order){submit(b.order);return;}
  if(b.reorder!==undefined&&order){sugar=order.sugar;submit(order.item);return;}
  if(flavours.includes(b.sugar))sugar=b.sugar;
  else if(order&&replies[+b.reply]){
   if(order.reply===+b.reply)return;
   order.reply=+b.reply;
   order.response=order.reply?'Steady lah, double bag for you!':'Welcome, come again ah!';
   message(replies[order.reply],'You');message(order.response);
  }else if(order?.delivered&&/^[1-5]$/.test(b.rating)){
   order.rating=+b.rating;
   message(order.rating>=4?'Wah, thank you! Next time I give extra ice.':'Aiya, next one I pack better.');
   timer=0;prompt.hidden=true;
  }else return;
  state.emit('phoneRefresh','delivery');
 }
 prompt.onclick=e=>{const button=e.target.closest('[data-rating]');if(button)click(button);};
 function arrive(){
  order.delivered=true;
  parcel?.removeFromParent();parcel=null;
  receiveItem(state,order);
  if(order.item==='pants')pants=.55;
  const receipt='Order #'+order.id+' · '+title(order)+' delivered!';
  message(receipt);island('Caught · #'+order.id);
  state.emit('crowdLine',{speaker:'Student',text:'Eh, how did Grab deliver from the sky?!'});
  prompt.innerHTML=`<span>Order #${order.id} · Rate delivery</span>${stars(order)}`;
  timer=6;
  state.emit('phoneRefresh','delivery');
 }
 function tick(dt){
  if(!order)return;
  const {walking,phase,phone,reduceMotion}=state.scene;
  const active=walking&&!phone&&(phase==='PATROL'||phase==='RELEASE');
  prompt.hidden=!active||order.delivered&&timer<=0;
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
 return {tick,view:()=>deliveryView(order,sugar),click,dispose(){
  prompt.remove();parcel?.removeFromParent();
 }};
}
const up=new Vector3(0,1,0);
