import './phone.css';
import selipar from '../assets/selipar.webp?inline';
import trainers from '../assets/trainers.webp?inline';
import {portalView,launcher} from './campusApps.mjs';
import {phoneTime,settings,lockScreen,shuttle,savePrefs,presets} from './phoneSystem.mjs';
import './phoneOS.css';
import './gallery.css';
const icons={
 heart:'M12 21 3 12C-3 5 7 0 12 6c5-6 15-1 9 6Z',
 close:'M6 6l12 12M6 18 18 6',pin:'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0M10 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 check:'m5 12 4 4L19 6'
};
const icon=key=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[key]+'"/></svg>';
const ambient=[
 ['yumyum_regular','Yum Yum','Anyone else queue for lunch at 11:45 and still miss the 12pm lecture?'],
 ['library_ghost','Main Library','Level 2 aircon so cold I brought a hoodie. Now my friend borrowing it.'],
 ['last_bus','Gate 1','The shuttle arrived the moment I gave up and started walking. Every time.']
];
const captions=['Bro thought selipar was smart casual 😭','Same slippers, same guard. Part two already lah.',
 'Gate 1 security knows this guy better than his lecturer.'];
function heading(handle,location,time){
 return `<header><i>${handle[0].toUpperCase()}</i><div><strong>@${handle}</strong><small>${icon('pin')}${location}</small></div><time>${time}</time></header>`;
}
function post(item,index,kids){
 const bin=item.kind==='bin',crowd=bin||item.kind==='bumps';
 const caption=bin?'Bro really threw someone’s phone into the Gate 1 rubbish bin 😭':
  crowd?'Three students in one sprint. Gate 1 become bowling alley already ah?':captions[Math.min(item.count-1,2)];
 const comments=bin?[kids?'Let’s help find it!':'Report to DSA already','Bro that’s e-waste lah','My group assignment in there 😭']:
  ['You training for SUKMA ah?','My teh ais gone already','Attendance still closes at 8 bro'];
 return `<article>${heading('anonymous_student','Gate 1',item.time)}
 ${item.photo?'<button class="sb-photo" aria-label="Enlarge photo"><img alt="Witness photo of the Gate 1 incident" src="'+item.photo+'"></button>':''}
 <p>${caption}</p>
 <div class="sb-post-actions"><button data-like="${index}" aria-label="Like post" aria-pressed="${item.liked}">${icon('heart')}<span></span></button>
 <button data-comments aria-expanded="true">${crowd?3:4} replies</button></div>
 <div class="sb-comments">${crowd?comments.map((c,i)=>'<p><b>'+['kai_kl','tehping','lab_partner'][i]+'</b> '+c+'</p>').join(''):`<p><b>kai_kl</b> Uncle running faster than T250 😂</p>
 <p><b>tehping</b> The selipar survived ah?</p><p><b>lab_partner</b> Bro we got presentation in 5 mins</p>
 <p><b>milo_ais</b> Long pants lah next time!</p>`}</div></article>`;
}
export function installPhone(state,lock,volume,{messages,delivery,gallery}){
 const hud=document.getElementById('sandbox-hud'),feed=[],player=state.player;
 const layer=document.createElement('section');layer.id='sb-device';layer.hidden=true;
 layer.innerHTML=`<div class="sb-grip"><div class="sb-palm" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="sb-phone" role="dialog" aria-modal="true" aria-label="Campus phone">
 <div class="sb-title"><span></span><button class="sb-speaker" aria-label="Live updates" data-app="shuttle"></button>
 <svg class="sb-signal" aria-hidden="true" viewBox="0 0 50 14">
 <path d="M2 12v-2m4 2V8m4 4V5m4 7V2M47 6v2"/>
 <rect x="23" y="2" width="21" height="10" rx="2"/><path d="M26 5h13v4H26Z" fill="currentColor"/></svg>
 <button aria-label="Close phone" data-close>${icon('close')}</button></div>
 <div class="sb-screen"></div><nav><button data-app="feed">Confessions</button><button data-app="wear">Wardrobe</button></nav>
 <button class="sb-home" aria-label="Put phone away" data-home></button>
 <button class="sb-lightbox" aria-label="Close full photo" hidden></button></div></div>`;
 const island=document.createElement('button');island.id='sb-island';island.hidden=true;
 hud.append(layer,island);
 const screen=layer.querySelector('.sb-screen'),trigger=()=>hud.querySelector('[data-kit="phone"]');
 let unread=false,timer,likes,app='home',found;
 const clock=layer.querySelector('.sb-title span'),lightbox=layer.querySelector('.sb-lightbox');
 const nav=layer.querySelector('nav'),device=layer.querySelector('.sb-phone');
 const pill=layer.querySelector('.sb-speaker');
 let notice,interval,swipeTimer;
 const readTime=()=>phoneTime(state.scene);
 function status(){
  if(layer.hidden||app==='found')return;
  const rows=messages.rows();
  const alert=notice&&notice.until>performance.now()?notice:null;
  const label=alert?.text?.replace(/ · #\d+$/,'')??'T250 · '+rows[0].eta;
  if(pill.textContent!==label)pill.textContent=label;
  pill.dataset.app=alert?.app??'shuttle';
  if(pill.title!==label){pill.title=label;pill.setAttribute('aria-label',label);}
  const now=readTime();
  if(clock.textContent!==now)clock.textContent=now;
  const auto=screen.querySelector('[data-preset=auto] span');
  if(auto&&auto.textContent!==phoneTime({machine:'auto'}))auto.textContent=phoneTime({machine:'auto'});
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
 function choose(id,position=true){
  state.emit('machine',id);
  const row=screen.querySelector('.os-swipe');
  if(!row)return;
  for(const b of screen.querySelectorAll('[data-jump],[data-preset]'))
   b.setAttribute('aria-pressed',String((b.dataset.jump||b.dataset.preset)===id));
  if(position)row.scrollLeft=presets.findIndex(p=>p[0]===id)*row.clientWidth;
  status();
 }
 function bindLock(){
  const row=screen.querySelector('.os-swipe');
  row.scrollLeft=Math.max(0,presets.findIndex(p=>p[0]===state.scene.machine))*row.clientWidth;
  row.onscroll=()=>{
   clearTimeout(swipeTimer);
   swipeTimer=setTimeout(()=>{
    if(!row.isConnected||layer.hidden)return;
    const id=presets[Math.round(row.scrollLeft/row.clientWidth)]?.[0];
    if(id&&id!==state.scene.machine)choose(id,false);
   },110);
  };
 }
 function inspect(){
  const {app:borrowed,screen:material}=found;
  screen.innerHTML='<button class="sb-view"></button>';
  const view=screen.firstChild;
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
 function updateLikes(){
  clock.textContent=readTime();
  screen.querySelectorAll('[data-like]').forEach(b=>{
   const entry=feed[+b.dataset.like];
   const elapsed=(performance.now()-entry.since)/1000;
   b.querySelector('span').textContent=12+Math.floor(173*(1-Math.exp(-elapsed/75)))+Number(entry.liked);
  });
 }
 function render(tab,page=-1){
  clearTimeout(swipeTimer);app=tab;
  device.dataset.tab=tab;state.scene.inspectPhone=tab==='found';nav.hidden=tab!=='feed'&&tab!=='wear';
  device.classList.toggle('sb-inspect',tab==='found');pill.hidden=tab==='found';
  layer.querySelector('.sb-home').setAttribute('aria-label',tab==='home'?'Put phone away':'Home screen');
  clock.textContent=readTime();
  lightbox.hidden=true;
  layer.querySelectorAll('[data-app]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.app===tab)));
  clearInterval(likes);
  if(tab==='found'){inspect();return;}
  if(tab==='home'){
   screen.innerHTML=launcher(clock.textContent,player.outfit,unread,messages);
  }else if(tab==='lock'){screen.innerHTML=lockScreen(state.scene);bindLock();
  }else if(tab==='delivery'){screen.innerHTML=delivery.view();
  }else if(tab==='settings'){screen.innerHTML=settings(state.scene);
  }else if(tab==='messages'){screen.innerHTML=messages.view();
  }else if(tab==='gallery'){screen.innerHTML=gallery.view();
  }else if(tab==='shuttle'){screen.innerHTML=shuttle(messages.rows());
  }else if(tab==='campus'){
   screen.innerHTML=portalView('Campus player',page,player.borrowed,player.outfit==='compliant');
  }else if(tab==='feed'){
   unread=false;trigger().classList.remove('sb-unread');
   screen.innerHTML='<h2 class="sb-hub">Confessions<small>@tarumt_confessionhub</small></h2>'+feed.map((item,i)=>post(item,i,state.scene.kids)).join('')+
    ambient.map(([name,place,text],i)=>'<article>'+heading(name,place,['8 min','23 min','1 hr'][i])+'<p>'+text+'</p></article>').join('');
   updateLikes();likes=setInterval(updateLikes,720);
  }else{
   const looks=[
    ['violator',selipar,'Short pants','Selipar','No student ID'],
    ['compliant',trainers,'Long pants','Trainers','Student ID worn']
   ];
   screen.innerHTML='<h2>Wardrobe</h2><p>Tap an outfit to wear it.</p><div class="sb-outfits">'+
    looks.map(([id,image,title,shoes,note])=>{
     const worn=player.outfit===id;
     return `<button data-wear="${id}" aria-pressed="${worn}">
      <span class="sb-studio"><img src="${image}" alt=""></span>
      <strong>${title}</strong><span>${shoes}</span><small>${note}</small>
      <span class="sb-wear-label">${worn?icon('check')+' Wearing':'Wear outfit'}</span>
     </button>`;
    }).join('')+'</div>';
  }
  screen.scrollTop=0;status();
 }
 function hideIsland(){clearTimeout(timer);island.hidden=true;}
 function close(){
  if(layer.hidden)return;
  lightbox.hidden=true;if(app==='found'){screen.replaceChildren();app='feed';}
  clearInterval(interval);clearTimeout(swipeTimer);
  layer.hidden=true;state.scene.phone=false;state.scene.inspectPhone=false;clearInterval(likes);
  state.emit('phoneSync');trigger()?.focus({preventScroll:true});
 }
 function toggle(inspecting=false){
  if(!layer.hidden){close();return;}
  if(['WARN','CHASE','DRAG_OUT'].includes(state.scene.phase)){
   state.emit('subtitle',{speaker:'Phone',text:'Get clear of security first.',duration:1});return;
  }
  lock();hideIsland();layer.hidden=false;state.scene.phone=true;state.emit('phoneSync');
  device.classList.toggle('os-still',!!state.scene.reduceMotion);
  interval=setInterval(status,1000);
  render(inspecting&&found?'found':unread?'feed':'home');layer.querySelector('[data-close]').focus({preventScroll:true});
 }
 function receive(item){
  const entry={kind:item.kind,time:readTime(),count:item.count,photo:null,since:performance.now(),liked:false};
  feed.unshift(entry);feed.length=Math.min(feed.length,6);
  // Notify on release even when the GPU or JPEG encoder is still busy.
  Promise.resolve(item.photo).then(url=>{
   if(!url||!feed.includes(entry))return;
   entry.photo=url;
   state.emit('witnessPhoto',{photo:url,time:entry.time});
   if(!layer.hidden&&app==='feed'){
    const card=screen.querySelectorAll('article')[feed.indexOf(entry)];
    const img=new Image();img.alt='Witness photo of the Gate 1 incident';img.src=url;
    const expand=document.createElement('button');expand.className='sb-photo';
    expand.setAttribute('aria-label','Enlarge photo');expand.append(img);
    card?.querySelector('header')?.after(expand);
   }
  });
  announce({text:'New mention',app:'feed'});
  if(state.scene.phone&&app==='feed'){render('feed');return;}
  unread=true;trigger().classList.add('sb-unread');
  island.textContent='Someone mentioned you on Confessions';
  island.hidden=!!state.scene.phone;clearTimeout(timer);timer=setTimeout(hideIsland,3800);
  volume.ping();
 }
 island.onclick=()=>toggle();
 layer.onclick=e=>{
  if(e.target===layer||e.target.closest('[data-close]'))return close();
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.app){render(b.dataset.app);return;}
  if(b.hasAttribute('data-home')){if(app==='home')close();else render('home');return;}
  if(app==='gallery'){gallery.click(b);return;}
  if(app==='delivery'){delivery.click(b);return;}
  if(b.dataset.jump||b.dataset.preset){choose(b.dataset.jump||b.dataset.preset);return;}
  if(b.dataset.pref||b.dataset.quality){
   const key=b.dataset.pref||'quality',scene=state.scene;
   scene[key]=b.dataset.quality??!scene[key];
   device.classList.toggle('os-still',!!scene.reduceMotion);
   savePrefs(scene);state.emit('preference',key);
   const top=screen.scrollTop;render('settings');screen.scrollTop=top;
   return;
  }
  if(b===lightbox){lightbox.hidden=true;return;}
  if(b.classList.contains('sb-photo')){
   lightbox.replaceChildren(b.firstChild.cloneNode());lightbox.hidden=false;lightbox.focus();
  }
  if(b.hasAttribute('data-comments')){
   const panel=b.closest('article').querySelector('.sb-comments');
   panel.hidden=!panel.hidden;b.setAttribute('aria-expanded',String(!panel.hidden));
   if(!panel.hidden)panel.scrollIntoView({block:'nearest',behavior:'smooth'});
  }
  if(b.hasAttribute('data-service')){render('campus',Number(b.dataset.service));return;}
  if(b.dataset.wear){state.emit('wardrobe',b.dataset.wear);close();}
  if(b.dataset.like!==undefined){
   const item=feed[+b.dataset.like];item.liked=!item.liked;
   b.setAttribute('aria-pressed',String(item.liked));updateLikes();
  }
 };
 const hooks=[state.on('mobileEvent',announce),state.on('phoneClose',close),state.on('phoneRefresh',tab=>{
  if(!layer.hidden&&app===tab)render(app);
 })];
 const off=state.on('phone',()=>toggle());
 const unbind=state.on('foundDevice',item=>{found=item;if(!item&&app==='found')close();});
 const stopInspect=state.on('inspect',()=>{if(found)toggle(true);});
 return {close,receive,hideIsland,dispose(){close();hooks.forEach(stop=>stop());off();unbind();stopInspect();clearInterval(likes);hideIsland();island.remove();layer.remove();}};
}
