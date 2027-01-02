const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const titles=new Map([['Auntie','Yum Yum Auntie'],['Shuttle','Campus Shuttle']]);
const title=who=>escape(titles.get(who)??who);
const arrow='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M15 4 7 12l8 8"/></svg>';
const replies=['Thanks Auntie!','Jangan tumpah','Where got!'];
const answers={
 Auntie:['Welcome, come again ah!','Steady lah, double bag for you!','Auntie saw you at Gate 1 lah 😂'],
 Shuttle:['See you at Gate 1!','Hold on to your drink!','Meet at the Gate 1 bus stop.'],
 Student:['Auntie? I’m your classmate lah 😂','Okay okay, holding it with both hands.','Got lah, check Confessions 👀']
};
import {portrait} from './portraits.mjs';
function avatar(who){
 if(who==='Mei'||who==='Dan')return portrait(who,'im-avatar');
 const art=who==='Shuttle'?`<rect x="10" y="8" width="28" height="30" rx="6" fill="white"/>
 <path d="M14 16h20v11H14zM19 11h10v2H19zM14 37h5v4h-5zm15 0h5v4h-5z" fill="#246bc3"/>
 <circle cx="17" cy="32" r="2" fill="#246bc3"/><circle cx="31" cy="32" r="2" fill="#246bc3"/>`:
 `<path fill="#362727" d="M7 35Q2 5 24 6T41 35Z"/>
 <path fill="${who==='Auntie'?'#d43a26':'#316381'}" d="M5 50q2-15 19-15t19 15Z"/>
 <ellipse cx="24" cy="24" rx="13" ry="14" fill="#ffd0a3"/>
 <path fill="#352525" d="M10 22Q10 7 24 7q15 0 14 15Q31 21 27 14q-4 7-17 8"/>
 <path stroke="#2c2223" fill="none" stroke-width="2" stroke-linecap="round" d="M19 25v1m10-1v1m-8 5q3 3 6 0"/>
 ${who==='Auntie'?'<path fill="#e94e33" d="M8 18Q9 4 24 4t16 14l-31-1Z"/><path fill="#fff" d="M9 15h30v3H9z"/><path stroke="#462c23" fill="none" stroke-width="1.4" d="M14 24h9v2q-4 6-9 0Zm11 0h9v2q-4 6-9 0Zm-2 1h2"/>':''}`;
 const color=who==='Auntie'?'#ffce80':who==='Shuttle'?'#3989eb':who==='Mei'?'#e7c4ef':'#9cddcd';
 return `<svg class="im-avatar" aria-hidden="true" viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="${color}"/>${art}</svg>`;
}

export function conversations(state,items,display,clock){
 const drafts=new Map();
 let contact='Auntie',welcome;
 const contactOf=m=>m.from==='You'?m.to||'Auntie':m.from;
 const lines=()=>items.filter(m=>contactOf(m)===contact);
 function list(){
  const names=new Set([...items.map(contactOf),'Auntie','Shuttle','Jun']);
  return `<section class="im-list"><h2>Messages</h2>${Array.from(names,who=>{
   const row=items.find(m=>contactOf(m)===who);
   const count=items.filter(m=>contactOf(m)===who&&m.unread).length;
   return `<button data-thread="${escape(who)}">${avatar(who)}
    <span><strong>${title(who)}</strong><time>${row?.time??''}</time>
     <span>${row?escape(display(row.text)):'Teh ais today?'}</span>${count?'<b>'+count+'</b>':''}</span></button>`;
  }).join('')}</section>`;
 }
 function bubbles(){
  const log=lines().reverse();
  if(contact==='Auntie'&&!log.length)welcome??={from:'Auntie',text:'Hungry ah? Order from Yum Yum, I send straight to you!',time:clock()};
  if(contact==='Auntie'&&welcome&&log.length<36)log.unshift(welcome);
  return log.map(m=>{
   m.unread=false;
   return `<div class="im-line${m.from==='You'?' im-out':''}"><div>${escape(display(m.text))}<time>${m.time}</time></div></div>`;
  }).join('');
 }
 function view(){
  if(!contact)return list();
  return `<section class="im-chat">
   <div class="im-heading"><button data-inbox>${arrow}Messages</button>
    ${avatar(contact)}<div><strong>${title(contact)}</strong><span>Online</span></div></div>
   <div class="im-log" role="log">${bubbles()}</div>
   <div class="im-chips">${replies.map((t,i)=>`<button data-quick="${i}">${t}</button>`).join('')}</div>
   <form class="im-compose"><input data-find aria-label="Message" placeholder="Message" maxlength="240" autocomplete="off"
    value="${escape(drafts.get(contact)||'')}"><button aria-label="Send message"><svg viewBox="0 0 24 24"><path d="M12 20V4m-7 7 7-7 7 7"/></svg></button></form>
  </section>`;
 }
 function send(text,choice){
  if(!contact||!text.trim())return;
  const who=contact;
  state.emit('mobileMessage',{from:'You',to:who,text:text.trim().slice(0,240)});
  if(choice!==undefined&&!['Unknown','Pedometer','TARCApp'].includes(who)){
   const answer=(titles.has(who)?answers[who]:answers.Student)[choice];
   if(answer)state.emit('mobileMessage',{from:who,text:answer});
  }
 }
 function bind(screen){
  const form=screen.querySelector('.im-compose');
  if(!form)return;
  const input=form.querySelector('input'),log=screen.querySelector('.im-log');
  log.scrollTop=log.scrollHeight;
  input.oninput=e=>{e.stopPropagation();drafts.set(contact,input.value);};
  form.onsubmit=e=>{
   e.preventDefault();
   const text=input.value;input.value='';drafts.delete(contact);
   send(text);
  };
 }
 function update(screen){
  // The editor stays mounted, including its caret, when a scheduled alert arrives.
  const log=screen.querySelector('.im-log');
  if(!log)return false;
  const latest=items[0];
  if(latest&&contactOf(latest)===contact){
   const end=latest.from==='You'||log.scrollHeight-log.scrollTop-log.clientHeight<40;
   log.innerHTML=bubbles();
   if(end)log.scrollTop=log.scrollHeight;
  }
  return true;
 }
 function click(button){
  const b=button.dataset;
  if(b.quick!==undefined){send(replies[b.quick],+b.quick);return;}
  if(b.inbox===undefined&&!b.thread)return;
  contact=b.thread||null;
  const screen=button.closest('.sb-screen');
  screen.innerHTML=view();bind(screen);
 }
 return {view,bind,update,click,reset(){contact=items.find(m=>m.unread&&['Unknown','Pedometer'].includes(m.from))?.from||'Auntie';}};
}
