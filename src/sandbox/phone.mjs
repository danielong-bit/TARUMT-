import './phone.css';
import {portalView,launcher} from './campusApps.mjs';
import {campusTime} from './studentScreen.mjs';
const icons={
 heart:'M12 21 3 12C-3 5 7 0 12 6c5-6 15-1 9 6Z',
 wardrobe:'M8 3 2 7l3 5 2-1v10h10V11l2 1 3-5-6-4a4 4 0 0 1-8 0Z',
 posts:'M4 3h16v14H9l-5 4zM8 8h8M8 12h5',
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
function post(item,index){
 const bin=item.kind==='bin',crowd=bin||item.kind==='bumps';
 const caption=bin?'Bro really threw someone’s phone into the Gate 1 rubbish bin 😭':
  crowd?'Three students in one sprint. Gate 1 become bowling alley already ah?':captions[Math.min(item.count-1,2)];
 const comments=bin?['Report to DSA already','Bro that’s e-waste lah','My group assignment in there 😭']:
  ['You training for SUKMA ah?','My teh ais gone already','Attendance still closes at 8 bro'];
 return `<article>${heading('anonymous_student','Gate 1',item.time)}
 ${item.photo?'<button class="sb-photo" aria-label="Enlarge photo"><img alt="Witness photo of the Gate 1 incident" src="'+item.photo+'"></button>':''}
 <p>${caption}</p>
 <div class="sb-post-actions"><button data-like="${index}" aria-label="Like post" aria-pressed="${item.liked}">${icon('heart')}<span></span></button>
 <button data-comments aria-expanded="true">${icon('posts')} ${crowd?3:4} replies</button></div>
 <div class="sb-comments">${crowd?comments.map((c,i)=>'<p><b>'+['kai_kl','tehping','lab_partner'][i]+'</b> '+c+'</p>').join(''):`<p><b>kai_kl</b> Uncle running faster than T250 😂</p>
 <p><b>tehping</b> The selipar survived ah?</p><p><b>lab_partner</b> Bro we got presentation in 5 mins</p>
 <p><b>milo_ais</b> Long pants lah next time!</p>`}</div></article>`;
}
export function installPhone(state,lock,volume){
 const hud=document.getElementById('sandbox-hud'),feed=[],player=state.player;
 const layer=document.createElement('section');layer.id='sb-device';layer.hidden=true;
 layer.innerHTML=`<div class="sb-grip"><div class="sb-palm" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="sb-phone" role="dialog" aria-modal="true" aria-label="Campus phone">
 <div class="sb-title"><span></span><div class="sb-speaker" aria-hidden="true"></div>
 <svg class="sb-signal" aria-hidden="true" viewBox="0 0 50 14">
 <path d="M2 12v-2m4 2V8m4 4V5m4 7V2M47 6v2"/>
 <rect x="23" y="2" width="21" height="10" rx="2"/><path d="M26 5h13v4H26Z" fill="currentColor"/></svg>
 <button aria-label="Close phone" data-close>${icon('close')}</button></div>
 <div class="sb-screen"></div><nav><button data-app="feed">${icon('posts')} Confessions</button><button data-app="wear">${icon('wardrobe')} Wardrobe</button></nav>
 <button class="sb-home" aria-label="Put phone away" data-home></button>
 <button class="sb-lightbox" aria-label="Close full photo" hidden></button></div></div>`;
 const island=document.createElement('button');island.id='sb-island';island.hidden=true;
 hud.append(layer,island);
 const screen=layer.querySelector('.sb-screen'),trigger=()=>hud.querySelector('[data-kit="phone"]');
 let unread=false,timer,likes,app='home',found;
 const clock=layer.querySelector('.sb-title span'),lightbox=layer.querySelector('.sb-lightbox');
 const nav=layer.querySelector('nav'),device=layer.querySelector('.sb-phone');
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
  clock.textContent=campusTime(state.scene.hour);
  screen.querySelectorAll('[data-like]').forEach(b=>{
   const entry=feed[+b.dataset.like];
   const elapsed=(performance.now()-entry.since)/1000;
   b.querySelector('span').textContent=12+Math.floor(173*(1-Math.exp(-elapsed/75)))+Number(entry.liked);
  });
 }
 function render(tab,page=-1){
  app=tab;
  device.dataset.tab=tab;state.scene.inspectPhone=tab==='found';nav.hidden=tab!=='feed'&&tab!=='wear';
  device.classList.toggle('sb-inspect',tab==='found');
  layer.querySelector('.sb-home').setAttribute('aria-label',tab==='home'?'Put phone away':'Home screen');
  clock.textContent=campusTime(state.scene.hour);
  lightbox.hidden=true;
  layer.querySelectorAll('[data-app]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.app===tab)));
  clearInterval(likes);
  if(tab==='found'){inspect();return;}
  if(tab==='home'){
   screen.innerHTML=launcher(icon,clock.textContent,player.outfit,unread);
  }else if(tab==='campus'){
   screen.innerHTML=portalView('Campus player',page,player.borrowed,player.outfit==='compliant');
  }else if(tab==='feed'){
   unread=false;trigger().classList.remove('sb-unread');
   screen.innerHTML='<h2><em>TAR UMT</em> Confessions</h2>'+feed.map(post).join('')+
    ambient.map(([name,place,text],i)=>'<article>'+heading(name,place,['8 min','23 min','1 hr'][i])+'<p>'+text+'</p></article>').join('');
   updateLikes();likes=setInterval(updateLikes,720);
  }else{
   screen.innerHTML='<h2>Wardrobe</h2><p>Choose what to wear on campus.</p>'+
    [['violator','Short pants + Selipar','T-shirt · No student ID'],['compliant','Long pants + Trainers','T-shirt · Student ID worn']].map(([id,title,note])=>
     `<button data-wear="${id}" aria-pressed="${player.outfit===id}"><svg class="sb-fit" viewBox="0 0 54 80" aria-hidden="true">
     <path fill="#438fde" d="M17 6 5 12 1 28l9 3 4-8v17h26V23l4 8 9-3-4-16-12-6q-10 13-20 0Z"/>
     ${id==='compliant'?'<path d="m18 8 9 17 9-17"/><rect x="21" y="23" width="12" height="9" fill="white"/><path fill="#344665" d="M14 41h26v28H29l-2-19-2 19H14Z"/>':
     '<path fill="#dbb582" d="M14 41h26v17H29l-2-8-2 8H14Z"/>'}
     <path d="M12 74h11m8 0h11" stroke="${id==='compliant'?'white':'#4cdac4'}" stroke-width="6"/></svg><span>${title}<small>${note}</small></span>${player.outfit===id?icon('check'):''}</button>`).join('');
  }
  screen.scrollTop=0;
 }
 function hideIsland(){clearTimeout(timer);island.hidden=true;}
 function close(){
  if(layer.hidden)return;
  lightbox.hidden=true;if(app==='found'){screen.replaceChildren();app='feed';}
  layer.hidden=true;state.scene.phone=false;state.scene.inspectPhone=false;clearInterval(likes);
  state.emit('phoneSync');trigger()?.focus({preventScroll:true});
 }
 function toggle(inspecting=false){
  if(!layer.hidden){close();return;}
  if(['WARN','CHASE','DRAG_OUT'].includes(state.scene.phase)){
   state.emit('subtitle',{speaker:'Phone',text:'Get clear of security first.',duration:1});return;
  }
  lock();hideIsland();layer.hidden=false;state.scene.phone=true;state.emit('phoneSync');
  render(inspecting&&found?'found':unread?'feed':'home');layer.querySelector('[data-close]').focus({preventScroll:true});
 }
 function receive(item){
  const entry={kind:item.kind,time:campusTime(state.scene.hour),count:item.count,photo:null,since:performance.now(),liked:false};
  feed.unshift(entry);feed.length=Math.min(feed.length,6);
  // Notify on release even when the GPU or JPEG encoder is still busy.
  Promise.resolve(item.photo).then(url=>{
   if(!url||!feed.includes(entry))return;
   entry.photo=url;
   if(!layer.hidden&&app==='feed'){
    const card=screen.querySelectorAll('article')[feed.indexOf(entry)];
    const img=new Image();img.alt='Witness photo of the Gate 1 incident';img.src=url;
    const expand=document.createElement('button');expand.className='sb-photo';
    expand.setAttribute('aria-label','Enlarge photo');expand.append(img);
    card?.querySelector('header')?.after(expand);
   }
  });
  if(state.scene.phone&&app==='feed'){render('feed');return;}
  unread=true;trigger().classList.add('sb-unread');
  island.textContent='Someone mentioned you on Confessions';
  island.hidden=false;clearTimeout(timer);timer=setTimeout(hideIsland,3800);
  volume.ping();
 }
 island.onclick=()=>toggle();
 layer.onclick=e=>{
  if(e.target===layer||e.target.closest('[data-close]'))return close();
  const b=e.target.closest('button');if(!b)return;
  if(b===lightbox){lightbox.hidden=true;return;}
  if(b.classList.contains('sb-photo')){
   lightbox.replaceChildren(b.firstChild.cloneNode());lightbox.hidden=false;lightbox.focus();
  }
  if(b.hasAttribute('data-comments')){
   const panel=b.closest('article').querySelector('.sb-comments');
   panel.hidden=!panel.hidden;b.setAttribute('aria-expanded',String(!panel.hidden));
   if(!panel.hidden)panel.scrollIntoView({block:'nearest',behavior:'smooth'});
  }
  if(b.hasAttribute('data-home')){if(app==='home')close();else render('home');return;}
  if(b.hasAttribute('data-service')){render('campus',Number(b.dataset.service));return;}
  if(b.dataset.app)render(b.dataset.app);
  if(b.dataset.wear){state.emit('wardrobe',b.dataset.wear);close();}
  if(b.dataset.like!==undefined){
   const item=feed[+b.dataset.like];item.liked=!item.liked;
   b.setAttribute('aria-pressed',String(item.liked));updateLikes();
  }
 };
 const off=state.on('phone',()=>toggle());
 const unbind=state.on('foundDevice',item=>{found=item;if(!item&&app==='found')close();});
 const stopInspect=state.on('inspect',()=>{if(found)toggle(true);});
 return {close,receive,hideIsland,dispose(){off();unbind();stopInspect();clearInterval(likes);hideIsland();island.remove();layer.remove();}};
}
