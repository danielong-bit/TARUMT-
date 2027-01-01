import './phone.css';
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
function heading(handle,location){
 return `<header><i>${handle[0].toUpperCase()}</i><div><strong>@${handle}</strong><small>${icon('pin')}${location}</small></div></header>`;
}
function post(item,index){
 const bin=item.kind==='bin',crowd=bin||item.kind==='bumps';
 const caption=bin?'Bro really threw someone’s phone into the Gate 1 rubbish bin 😭':
  crowd?'Three students in one sprint. Gate 1 become bowling alley already ah?':captions[Math.min(item.count-1,2)];
 const comments=bin?['Report to DSA already','Bro that’s e-waste lah','My group assignment in there 😭']:
  ['You training for SUKMA ah?','My teh ais gone already','Attendance still closes at 8 bro'];
 return `<article>${heading('anonymous_student','Gate 1')}
 ${item.photo?'<img alt="Witness photo of the Gate 1 incident" src="'+item.photo+'">':''}
 <p>${caption}</p>
 <button data-like="${index}" aria-label="Like post" aria-pressed="${item.liked}">${icon('heart')}<span></span></button>
 <div class="sb-comments">${crowd?comments.map((c,i)=>'<p><b>'+['kai_kl','tehping','lab_partner'][i]+'</b> '+c+'</p>').join(''):`<p><b>kai_kl</b> Uncle running faster than T250 😂</p>
 <p><b>tehping</b> The selipar survived ah?</p><p><b>lab_partner</b> Bro we got presentation in 5 mins</p>
 <p><b>milo_ais</b> Long pants lah next time!</p>`}</div></article>`;
}
export function installPhone(state,lock,volume){
 const hud=document.getElementById('sandbox-hud'),feed=[],player=state.player;
 const layer=document.createElement('section');layer.id='sb-device';layer.hidden=true;
 layer.innerHTML=`<div class="sb-phone" role="dialog" aria-modal="true" aria-label="Campus phone">
 <div class="sb-title"><span>08:03</span><div class="sb-speaker" aria-hidden="true"></div>
 <svg class="sb-signal" aria-hidden="true" viewBox="0 0 50 14">
 <path d="M2 12v-2m4 2V8m4 4V5m4 7V2M47 6v2"/>
 <rect x="23" y="2" width="21" height="10" rx="2"/><path d="M26 5h13v4H26Z" fill="currentColor"/></svg>
 <button aria-label="Close phone" data-close>${icon('close')}</button></div>
 <nav><button data-app="feed">${icon('posts')} Confessions</button><button data-app="wear">${icon('wardrobe')} Wardrobe</button></nav>
 <div class="sb-screen"></div></div>`;
 const island=document.createElement('button');island.id='sb-island';island.hidden=true;
 hud.append(layer,island);
 const screen=layer.querySelector('.sb-screen'),trigger=()=>hud.querySelector('[data-kit="phone"]');
 let unread=false,timer,likes,app='feed';
 function updateLikes(){
  screen.querySelectorAll('[data-like]').forEach(b=>{
   const entry=feed[+b.dataset.like];
   const elapsed=(performance.now()-entry.since)/1000;
   b.querySelector('span').textContent=12+Math.floor(173*(1-Math.exp(-elapsed/75)))+Number(entry.liked);
  });
 }
 function render(tab){
  app=tab;
  layer.querySelectorAll('[data-app]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.app===tab)));
  clearInterval(likes);
  if(tab==='feed'){
   unread=false;trigger().classList.remove('sb-unread');
   screen.innerHTML='<h2>TAR UMT Confessions</h2>'+feed.map(post).join('')+
    ambient.map(([name,place,text])=>'<article>'+heading(name,place)+'<p>'+text+'</p></article>').join('');
   updateLikes();likes=setInterval(updateLikes,720);
  }else{
   screen.innerHTML='<h2>Wardrobe</h2><p>Choose what to wear on campus.</p>'+
    [['violator','Short pants + Selipar','T-shirt · No student ID'],['compliant','Long pants + Trainers','T-shirt · Student ID worn']].map(([id,title,note])=>
     `<button data-wear="${id}" aria-pressed="${player.outfit===id}">${icon('wardrobe')}<span>${title}<small>${note}</small></span>${player.outfit===id?icon('check'):''}</button>`).join('');
  }
  screen.scrollTop=0;
 }
 function hideIsland(){clearTimeout(timer);island.hidden=true;}
 function close(){
  if(layer.hidden)return;
  layer.hidden=true;state.scene.phone=false;clearInterval(likes);
  state.emit('phoneSync');trigger()?.focus({preventScroll:true});
 }
 function toggle(){
  if(!layer.hidden){close();return;}
  if(['WARN','CHASE','DRAG_OUT'].includes(state.scene.phase)){
   state.emit('subtitle',{speaker:'Phone',text:'Get clear of security first.',duration:1});return;
  }
  lock();hideIsland();layer.hidden=false;state.scene.phone=true;state.emit('phoneSync');
  render(unread?'feed':app);layer.querySelector('[data-close]').focus({preventScroll:true});
 }
 function receive(item){
  const entry={kind:item.kind,count:item.count,photo:null,since:performance.now(),liked:false};
  feed.unshift(entry);feed.length=Math.min(feed.length,6);
  // Notify on release even when the GPU or JPEG encoder is still busy.
  Promise.resolve(item.photo).then(url=>{
   if(!url||!feed.includes(entry))return;
   entry.photo=url;
   if(!layer.hidden&&app==='feed'){
    const card=screen.querySelectorAll('article')[feed.indexOf(entry)];
    const img=new Image();img.alt='Witness photo of the Gate 1 incident';img.src=url;
    card?.querySelector('header')?.after(img);
   }
  });
  if(state.scene.phone&&app==='feed'){render('feed');return;}
  unread=true;trigger().classList.add('sb-unread');
  island.textContent='Someone mentioned you on Confessions';
  island.hidden=false;clearTimeout(timer);timer=setTimeout(hideIsland,3800);
  volume.ping();
 }
 island.onclick=toggle;
 layer.onclick=e=>{
  if(e.target===layer||e.target.closest('[data-close]'))return close();
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.app)render(b.dataset.app);
  if(b.dataset.wear){state.emit('wardrobe',b.dataset.wear);close();}
  if(b.dataset.like!==undefined){
   const item=feed[+b.dataset.like];item.liked=!item.liked;
   b.setAttribute('aria-pressed',String(item.liked));updateLikes();
  }
 };
 const off=state.on('phone',toggle);
 return {close,receive,hideIsland,dispose(){off();clearInterval(likes);hideIsland();island.remove();layer.remove();}};
}
