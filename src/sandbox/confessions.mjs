import {shareCard} from './shareCard.mjs';
const paths={
 home:'M3 10 12 2.8 21 10v10q0 1-1 1h-5v-6a3 3 0 0 0-6 0v6H4q-1 0-1-1Z',
 search:'M18.2 10.4a7.8 7.8 0 1 1-15.6 0 7.8 7.8 0 0 1 15.6 0ZM16 16l5 5',
 heart:'M12 21C7 17.5 2 14 2 8.7 2 3 9 1 12 6.5 15 1 22 3 22 8.7 22 14 17 17.5 12 21Z',
 replies:'M21.5 11.6a9.5 9.5 0 1 0-5 8.4l5 1-1.4-4.5q1.4-2 1.4-4.9Z',
 saved:'M5 5q0-2 2-2h10q2 0 2 2v16l-7-4.5L5 21Z',
 back:'M14 4 6 12l8 8M6 12h15',send:'M12 20V4m-7 7 7-7 7 7',
 repost:'M3 11V9q0-4 4-4h12m-3-3 3 3-3 3M21 13v2q0 4-4 4H5m3 3-3-3 3-3',
 pin:'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0M10 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0'
};
const icon=id=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[id]}"/></svg>`;
const hub='tarumt_confessionhub';
const handle=['kai_kl','tehping','lab_partner','milo_ais'];
const captions=['Bro thought selipar was smart casual 😭','Same slippers, same guard. Part two already lah.',
 'Gate 1 security knows this guy better than his lecturer.'];
const escape=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

const reports={
 spray:['Someone just turned teh ais into a water pistol 😭','Kurang manis, extra pressure','My notes all sticky now lah'],
 hit:['Flying selipar on campus! Who ordered express delivery?','One slipper looking for its pair','That throw got scholarship or not?'],
 spill:['Free teh ais on the floor. Bring your own straw.','Auntie said jangan tumpah!','My shoes sound like bubble wrap'],
 roaches:['The canteen queue got six legs per customer now 😭','They came for the sugar','Cleaner deserves a raise lah'],
 alarm:['Who pressed the alarm five minutes before our quiz?','See you at the assembly point','Still need to take attendance ah?'],
 zone:['Another dress code rescue mission caught on camera.','You can borrow long pants lah','Even the guard knows your timetable']
};
export function incident(item,kids){
 if(Object.hasOwn(reports,item.kind)){
  const [text,...replies]=reports[item.kind];
  return {text,replies};
 }
 const bin=item.kind==='bin',crowd=bin||item.kind==='bumps';
 const text=bin?'Bro really threw someone’s phone into the Gate 1 rubbish bin 😭':
  crowd?'Three students in one sprint. Gate 1 become bowling alley already ah?':captions[Math.min((item.count||1)-1,2)];
 const replies=bin?[kids?'Let’s help find it!':'Report to DSA already','Bro that’s e-waste lah','My group assignment in there 😭']:
  crowd?['You training for SUKMA ah?','My teh ais gone already','Attendance still closes at 8 bro']:
  ['Uncle running faster than T250 😂','The selipar survived ah?','Bro we got presentation in 5 mins','Long pants lah next time!'];
 return {text,replies};
}
export function likes(item,now=performance.now()){
 return (item.base??12+Math.floor(173*(1-Math.exp(-(now-item.since)/75000))))+Number(!!item.liked);
}
function campusPosts(){
 return [
  ['yumyum_regular','Yum Yum','Anyone else queue for lunch at 11:45 and still miss the 12pm lecture?', '8m',42,['I ate my lunch in the queue 😭','Try the other stall lah']],
  ['library_ghost','Main Library','Level 2 aircon so cold I brought a hoodie. Now my friend borrowing it.','23m',86,['Library or Genting?']],
  ['last_bus','Gate 1','The shuttle arrived the moment I gave up and started walking. Every time.','1h',119,['T250 knows when you give up.','Can you start walking now?']]
 ].map(([name,place,text,time,base,replies],n)=>({name,place,text,time,base,replies,id:'a'+n}));
}
import {portrait} from './portraits.mjs';
function avatar(name){
 if(name==='You')return '<span class="cf-face">'+portrait(name,'cf-player')+'</span>';
 if(name===hub)return '<span class="cf-face cf-hub" role="img" aria-label="TARUMT Confession"></span>';
 const n=['yumyum_regular','library_ghost','last_bus',...handle,'You'].indexOf(name);
 const shade=['#f7bb70','#99acc3','#94c8b4','#ed9993','#c6b3e4','#90b6ee','#f5cc9a','#b4c8b3'][n];
 return `<span class="cf-face" aria-hidden="true" style="background:${shade}">
 <svg viewBox="0 0 32 32"><path fill="${n%2?'#394277':'#385353'}" d="M3 34q2-14 13-13t13 13"/>
 <ellipse fill="#ffdbb9" cx="16" cy="15" rx="8" ry="9"/>
 <path fill="#352d2a" d="${n%2?'M6 20Q3 2 16 4q11 0 10 16l-4-10q-5 6-13 4Z':'M7 16Q4 4 15 5q11-4 10 10l-4-5q-3 4-9 2Z'}"/>
 <path stroke="#403333" stroke-width="2" d="M13 16v1m6-1v1"/></svg></span>`;
}
const names={yumyum_regular:'Yum Yum Regular',library_ghost:'Library Ghost',last_bus:'Last Bus Club'};
export function age(item){
 if(item.name)return item.time;
 const minutes=Math.floor((performance.now()-item.since)/60000);
 return minutes>=60?Math.floor(minutes/60)+'h':minutes>0?minutes+'m':'now';
}
function comment([author,line],nested){
 return `<div class="cf-comment${nested?' cf-child':''}">${avatar(author)}<div><b>${author}</b><p>${escape(line)}</p></div></div>`;
}
const tabs=[['home','For you'],['search','Search'],['heart','Liked'],['saved','Saved'],['profile','TARUMT Confession']];
const bar=(tab)=>'<div class="cf-bar">'+tabs.map(([id,title])=>
 `<button data-cf="${id}" aria-label="${title}" aria-pressed="${id===tab||id==='home'&&tab==='mentions'}">${id==='profile'?avatar(hub):icon(id)}</button>`).join('')+'</div>';
function photo(url){
 return url?`<button class="sb-photo" aria-label="Enlarge photo"><img alt="Campus witness photo" src="${escape(url)}"></button>
 <button data-share aria-live="polite">Save / Share</button>`:'';
}
export function confessions(screen,feed,scene){
 const campus=campusPosts();
 let tab='home',thread,offset=0,query='';
 const all=()=>[...feed,...campus];
 const key=item=>item.id??feed.indexOf(item);
 const content=item=>item.name?item:incident(item,scene.kids);
 function post(item){
  const name=item.name||hub,id=key(item),{text,replies}=content(item);
  const comments=[...(item.local||[]).map(r=>['You',r]),...replies.map((r,i)=>[handle[i],r])];
  return `<article data-post="${id}">
   <div class="cf-author">${avatar(name)}
    <div><strong>${names[name]||'TAR UMT Confessions'}</strong>
     <div class="cf-by">@${name} · <time>${age(item)}</time></div></div>
   </div>
   <div class="cf-meta"><span>${icon('pin')}${escape(item.place||'Gate 1')}</span>${item.name?'':'@anonymous_student'}</div>
   <p class="cf-copy">${text}</p>
   <div class="cf-image">${photo(item.photo)}</div>
   <div class="cf-actions">
    <button data-like="${id}" aria-label="Like post" aria-pressed="${!!item.liked}">${icon('heart')}<span>${likes(item)}</span></button>
    <button data-comments aria-label="View replies">${icon('replies')}${comments.length}</button>
    <button data-repost aria-label="Repost to game profile" aria-pressed="${!!item.reposted}">${icon('repost')}<span>${item.reposted?'Reposted':''}</span></button>
    <button data-save aria-label="Save post" aria-pressed="${!!item.saved}">${icon('saved')}</button>
   </div>
   <section class="sb-comments">
    ${thread?'<b>Replies</b>':''}
    ${(thread?comments:comments.slice(0,2)).map((c,i)=>comment(c,i>0&&c[0]!== 'You'&&comments[i-1][0]!=='You'&&i%2===1)).join('')}
    ${thread?'':`<button data-comments class="cf-preview">View ${comments.length} ${comments.length===1?'reply':'replies'}</button>`}
   </section>
  </article>`;
 }
 function paint(){
  const top=tab==='home'||tab==='mentions';
  if(thread&&!all().includes(thread))thread=null;
  const heading=thread?'Thread':tabs.find(([id])=>tab===id)?.[1];
  const list=thread?[thread]:all().filter(item=>tab==='heart'?item.liked:tab==='saved'?item.saved:
   tab==='profile'?(!item.name||item.reposted):tab==='mentions'?!item.name:true);
  const title=thread?`<button data-cf="back" aria-label="Back to feed">${icon('back')}</button>Thread`:
   top?avatar(hub)+'Confessions':heading;
  const sub=thread?'':top?`<div class="cf-tabs">${['home','mentions'].map((t,i)=>
   `<button data-cf="${t}" aria-pressed="${tab===t}">${i?'Mentioned You <span class="cf-badge">'+feed.length+'</span>':'For You'}</button>`).join('')}</div>`:
   tab==='search'?`<input data-find type="search" placeholder="Search posts or places" aria-label="Search posts" value="${escape(query)}">`:'';
  const profile=tab==='profile'&&!thread?`<div class="cf-account">${avatar(hub)}<b>@${hub}</b>Anonymous stories from KL Campus</div>`:'';
  const empty={heart:'Posts you like will appear here.',saved:'Tap the bookmark on a post to save it.',search:'No matching posts.'};
  screen.innerHTML=`<div class="cf-head">${title}</div>${sub}<div class="cf-scroll">
   ${profile}${list.map(post).join('')}<p class="cf-empty" ${list.length?'hidden':''}>${empty[tab]||'No mentions yet. Try Gate 1 in selipar.'}</p></div>
   ${thread?`<form class="cf-reply"><input data-find placeholder="Reply in game…" aria-label="Reply in game" maxlength="200" required><button aria-label="Send reply">${icon('send')}</button></form>`:bar(tab)}`;
  // The launcher also handles search input on the phone layer.
  screen.querySelector('input')?.addEventListener('input',e=>e.stopPropagation());
  if(thread){
   const form=screen.querySelector('form');
   form.onsubmit=e=>{
    e.preventDefault();
    const text=form.elements[0].value.trim();
    if(!text)return;
    (thread.local??=[]).unshift(text);thread.local.length=Math.min(20,thread.local.length);
    paint();showComments();
   };
  }else if(tab==='search'){
   const input=screen.querySelector('input');
   input.oninput=()=>{
    query=input.value;
    let visible=0;
    screen.querySelectorAll('article').forEach(a=>{
     a.hidden=!a.textContent.toLowerCase().includes(query.trim().toLowerCase());
     if(!a.hidden)visible++;
    });
    screen.querySelector('.cf-empty').hidden=!!visible;
   };
   input.oninput();
  }
 }
 function showComments(){
  const scroll=screen.querySelector('.cf-scroll'),comments=screen.querySelector('.sb-comments');
  scroll.scrollTop=comments.getBoundingClientRect().top-scroll.getBoundingClientRect().top+scroll.scrollTop-45;
 }
 function click(b){
  const next=b.dataset.cf;
  if(next){
   thread=null;
   if(next!=='back'){tab=next;offset=0;query='';}
   paint();screen.querySelector('.cf-scroll').scrollTop=offset;
   return;
  }
  const id=b.closest('article')?.dataset.post,item=all().find(i=>String(key(i))===id);
  if(!item)return;
  if(b.hasAttribute('data-share')&&item.photo){
   shareCard(b,{...content(item),src:item.photo,place:item.place,likes:likes(item)});
   return;
  }
  if(b.hasAttribute('data-comments')){
   if(!thread){offset=screen.querySelector('.cf-scroll').scrollTop;thread=item;paint();}
   showComments();return;
  }
  if(b.hasAttribute('data-repost')){
   item.reposted=!item.reposted;
   b.setAttribute('aria-pressed',String(item.reposted));
   b.querySelector('span').textContent=item.reposted?'Reposted':'';
   if(!thread&&tab==='profile'&&item.name&&!item.reposted)paint();
   return;
  }
  const field=b.hasAttribute('data-save')?'saved':b.hasAttribute('data-like')?'liked':null;
  if(!field)return;
  item[field]=!item[field];b.setAttribute('aria-pressed',String(item[field]));
  if(!thread&&(field==='saved'&&tab==='saved'||field==='liked'&&tab==='heart'))paint();
  else tick();
 }
 function tick(){
  all().forEach(item=>{
   const i=key(item);
   const t=screen.querySelector('[data-post="'+i+'"] time');
   if(t&&t.textContent!==age(item))t.textContent=age(item);
   const n=screen.querySelector('[data-like="'+i+'"] span'),value=String(likes(item));
   if(n&&n.textContent!==value)n.textContent=value;
  });
 }
 function attach(item){
  const slot=screen.querySelector('[data-post="'+feed.indexOf(item)+'"] .cf-image');
  if(slot)slot.innerHTML=photo(item.photo);
 }
 return {open(){tab='home';thread=null;offset=0;paint();},click,tick,attach};
}
