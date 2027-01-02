import {roomPhone} from '../friends/phone-chat.mjs';
import './phone.css';
import {controlCenter} from './phoneControl.mjs';
import {phoneAnomalyEvents as anomaly,sandboxEvents} from './contracts.mjs';
import selipar from '../assets/selipar.webp?inline';
import trainers from '../assets/trainers.webp?inline';
import {portalView,launcher,searchApps} from './campusApps.mjs';
import {phoneTime,settings,lockScreen,shuttle,wardrobe,savePrefs} from './phoneSystem.mjs';
import './phoneOS.css';
import './gallery.css';
import './messages.css';
import {hardware,installShell} from './phoneShell.mjs';
import {confessions} from './confessions.mjs';
import './confessions.css';
export function installPhone(state,lock,volume,{messages,delivery,gallery}){
 const hud=document.getElementById('sandbox-hud'),feed=[],player=state.player;
 const layer=document.createElement('section');layer.id='sb-device';layer.hidden=true;
 hardware(layer);
 const shell=installShell(layer,state,render,close,()=>launcher(unread,messages));
 layer.addEventListener('focusin',e=>{
  if(e.target instanceof Element&&e.target.closest('textarea,input,[contenteditable]'))state.emit('phone:typing');
 });
 const island=document.createElement('button');island.id='sb-island';island.hidden=true;
 hud.append(layer,island);
 const screen=/** @type {HTMLElement} */(layer.querySelector('.sb-screen'));
 const trigger=()=>/** @type {HTMLButtonElement} */(hud.querySelector('[data-kit="phone"]'));
 let unread=false,timer,likes,app='home',found;
 const clock=layer.querySelector('.sb-title span'),lightbox=/** @type {HTMLButtonElement} */(layer.querySelector('.sb-lightbox'));
 const device=/** @type {HTMLElement} */(layer.querySelector('.sb-phone'));
 const pill=/** @type {HTMLButtonElement} */(layer.querySelector('.sb-speaker'));
 const controls=controlCenter(device,state),attendance=new Map();
 let notice,interval,shuttleAlert;
 const day=()=>Math.floor((Date.now()+28800000)/86400000);
 const readTime=()=>phoneTime(state.scene);
 function status(){
  if(layer.hidden||app==='found')return;
  const rows=messages.rows();
  const alert=notice&&notice.until>performance.now()?notice:null;
  const label=alert?.text?.replace(/ · #\d+$/,'')??'T250 · '+rows[0].eta;
  if(pill.dataset.notice!==String(!!alert))pill.dataset.notice=String(!!alert);
  if(pill.textContent!==label)pill.textContent=label;
  pill.dataset.app=alert?.app??'shuttle';
  if(pill.title!==label){pill.title=label;pill.setAttribute('aria-label',label);}
  const now=readTime();
  if(clock.textContent!==now)clock.textContent=now;
  const widget=screen.querySelector('[data-os-clock]');
  if(widget&&widget.textContent!==now)widget.textContent=now;
  if(app==='home'||app==='shuttle'){
   for(const {line,eta} of rows){
    const node=screen.querySelector('[data-eta="'+line+'"]');
    if(node&&node.textContent!==eta)node.textContent=eta;
   }
  }
 }
 function announce({text,app='delivery'}){notice={text,app,until:performance.now()+7000};status();}
 function alertPhone(text,app,from){
  if(from)state.emit('mobileMessage',{from,text});
  announce({text:from?from+' · 01:23':text,app});
  notice.anomaly=true;
  if(!state.scene.phone){
   island.textContent=text;
   island.hidden=false;clearTimeout(timer);timer=setTimeout(hideIsland,4900);
  }
 }
 function inspect(){
  const {app:borrowed,screen:material}=found;
  screen.innerHTML='<button class="sb-view"></button>';
  const view=screen.querySelector('button');
  view.append(borrowed.canvas);
  function draw(title){
   material.map.needsUpdate=true;
   view.setAttribute('aria-label',borrowed.owner+' · '+borrowed.title+' · '+title);
  }
  draw(borrowed.draw(state.scene.hour));
  view.onclick=e=>{
   const box=view.getBoundingClientRect();
   draw(e.detail?borrowed.press((e.clientX-box.left)*400/box.width,(e.clientY-box.top)*860/box.height):borrowed.press());
  };
 }
 const threads=confessions(screen,feed,state.scene);
 function render(tab,page=-1){
  roomPhone.restore();
  if(tab!=='messages')messages.stopNote();
  gallery.mount(null);
  controls.hide();
  if(tab!==app){
   if(tab==='gallery')gallery.reset();
   if(tab==='messages')messages.reset();
  }
  app=tab;
  device.dataset.tab=tab;state.scene.inspectPhone=tab==='found';
  device.classList.toggle('sb-inspect',tab==='found');pill.hidden=tab==='found';
  clock.textContent=readTime();
  lightbox.hidden=true;
  layer.querySelectorAll('[data-app]').forEach(b=>b.setAttribute('aria-pressed',String(b.getAttribute('data-app')===tab)));
  clearInterval(likes);
  if(tab==='found'){inspect();return;}
  if(tab==='home'){
   screen.innerHTML=launcher(unread,messages);
  }else if(tab==='lock'){screen.innerHTML=lockScreen(state.scene);
  }else if(tab==='search'){screen.innerHTML=searchApps();
  }else if(tab==='delivery'){screen.innerHTML=delivery.view();
  }else if(tab==='settings'){screen.innerHTML=settings(state.scene);
  }else if(tab==='messages'){screen.innerHTML=messages.view();messages.bind(screen);
  }else if(tab==='gallery'){screen.innerHTML=gallery.view();gallery.mount(screen.querySelector('canvas[data-lens]'));
  }else if(tab==='shuttle'){screen.innerHTML=shuttle(messages.rows(),shuttleAlert);
  }else if(tab==='campus'){
   screen.innerHTML=portalView('Campus player',page,player.borrowed,player.outfit==='compliant',attendance.get(day()));
  }else if(tab==='feed'){
   unread=false;trigger().classList.remove('sb-unread');
   threads.open();likes=setInterval(threads.tick,720);
  }else{
   screen.innerHTML=wardrobe(player.outfit,selipar,trainers);
  }
  screen.scrollTop=0;shell.paint();status();
 }
 function hideIsland(){clearTimeout(timer);island.hidden=true;}
 roomPhone.close=close;
 roomPhone.launch=()=>{
  if(!state.scene.walking||!roomPhone.title())return false;
  if(!state.scene.phone)toggle();
  if(!state.scene.phone)return false;
  render('messages');messages.stopNote();roomPhone.mount(screen);
  return true;
 };
 function close(){
  roomPhone.restore();
  if(!state.scene.phone)return;
  messages.stopNote();
  gallery.mount(null);
  lightbox.hidden=true;
  clearInterval(interval);
  controls.hide();shell.hide();state.scene.phone=false;state.scene.inspectPhone=false;clearInterval(likes);
  state.emit('phoneSync');trigger()?.focus({preventScroll:true});
 }
 function toggle(inspecting=false){
  if(state.scene.phone){close();return;}
  if(['WARN','CHASE','DRAG_OUT'].includes(state.scene.phase)){
   state.emit('subtitle',{speaker:'Phone',text:'Get clear of security first.',duration:1});return;
  }
  lock(true);hideIsland();shell.show();state.scene.phone=true;state.emit('phoneSync');
  interval=setInterval(status,1000);
  render(inspecting&&found?'found':unread?'feed':'lock');device.focus({preventScroll:true});
 }
 function receive(item){
  const entry={kind:item.kind,place:item.location,time:readTime(),count:item.count,photo:null,since:performance.now(),liked:false};
  feed.unshift(entry);feed.length=Math.min(feed.length,6);
  if(item.kind==='zone'||(!item.kind&&item.count))state.emit(sandboxEvents.escortPost);
  // Notify on release even when the GPU or JPEG encoder is still busy.
  Promise.resolve(item.photo).then(url=>{
   if(!url||!feed.includes(entry))return;
   entry.photo=url;
   state.emit('witnessPhoto',{photo:url,time:entry.time});
   if(!layer.hidden&&app==='feed'){
    threads.attach(entry);
   }
  });
  announce({text:'New mention',app:'feed'});
  if(state.scene.phone&&app==='feed'){render('feed');return;}
  unread=true;trigger().classList.add('sb-unread');
  island.textContent='Someone mentioned you on Confessions';
  island.hidden=!!state.scene.phone;clearTimeout(timer);timer=setTimeout(hideIsland,3800);
  volume.ping();
 }
 island.onclick=()=>{
  const target=notice?.anomaly?notice.app:null;
  toggle();
  if(target&&state.scene.phone)render(target);
 };
 layer.onclick=e=>{
  if(!(e.target instanceof Element)||shell.handle(e))return;
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.app){render(b.dataset.app);return;}
  if(app==='gallery'){gallery.click(b);return;}
  if(app==='messages'){
   if(b.hasAttribute('data-live-room'))roomPhone.launch();
   else if(roomPhone.active&&b.hasAttribute('data-inbox'))render('messages');
   else if(!roomPhone.active)messages.click(b);
   return;
  }
  if(app==='delivery'){delivery.click(b);return;}
  if(b.dataset.pref||b.dataset.quality){
   const key=b.dataset.pref||'quality',scene=state.scene;
   scene[key]=b.dataset.quality??!scene[key];
   device.classList.toggle('os-still',!!scene.reduceMotion);
   if(key==='festival')state.emit(sandboxEvents.festival,scene.festival);
   savePrefs(scene);state.emit('preference',key);
   if(key==='quality'){
    for(const option of screen.querySelectorAll('[data-quality]'))
     option.setAttribute('aria-pressed',String(option.getAttribute('data-quality')===scene.quality));
   }else b.setAttribute('aria-checked',String(key==='muted'?!scene.muted:scene[key]));
   return;
  }
  if(b===lightbox){lightbox.hidden=true;return;}
  if(b.classList.contains('sb-photo')){
   lightbox.replaceChildren(b.firstChild.cloneNode());lightbox.hidden=false;lightbox.focus();return;
  }
  if(app==='feed'){threads.click(b);return;}
  if(app==='campus'&&b.hasAttribute('data-check-in')){
   if(!attendance.has(day())){
    attendance.set(day(),readTime());
    state.emit('mobileMessage',{from:'TARCApp',text:'Attendance recorded at '+readTime()+' · KL Campus'});
   }
   render('campus',0);return;
  }
  if(b.hasAttribute('data-service')){render('campus',Number(b.dataset.service));return;}
  if(b.dataset.wear){state.emit('wardrobe',b.dataset.wear);render('wear');}

 };
 const hooks=[
  state.on(anomaly.island,text=>alertPhone(text,'gallery')),
  state.on(anomaly.steps,text=>alertPhone(text,'messages','Pedometer')),
  state.on(anomaly.message,text=>alertPhone(text,'messages','Unknown')),
  state.on(anomaly.shuttle,text=>{
   shuttleAlert=text;alertPhone(text,'shuttle','Shuttle');
   state.emit('phoneRefresh','shuttle');
  }),
  state.on(anomaly.reset,()=>{
   if(notice?.anomaly){notice=null;hideIsland();status();}
   shuttleAlert=null;state.emit('phoneRefresh','shuttle');
  }),
  state.on('mobileEvent',announce),state.on('phoneClose',close),state.on('phoneRefresh',tab=>{
  if(layer.hidden||app!==tab||roomPhone.active)return;
  if(app==='gallery'&&gallery.update(screen))return;
  if(app==='messages'&&messages.update(screen))return;
  render(app);
 })];
 const off=state.on('phone',()=>toggle());
 const unbind=state.on('foundDevice',item=>{found=item;if(!item&&app==='found')close();});
 const stopInspect=state.on('inspect',()=>{if(found)toggle(true);});
 return {close,receive,hideIsland,motion:shell.motion,dispose(){close();roomPhone.launch=()=>false;roomPhone.close=()=>{};controls.dispose();shell.finish();hooks.forEach(stop=>stop());off();unbind();stopInspect();clearInterval(likes);hideIsland();island.remove();layer.remove();}};
}
