import {roomPhone} from '../friends/phone-chat.mjs';
import {roomGrid} from './lobby.mjs';
import {icon} from '../overview/icons.mjs';
import {colors,connectRoom,inviteCode,stops} from './room.mjs';
import {friendAvatars} from './avatars.mjs';
import {mountPanel} from './panel.mjs';
import './friends.css';
import './phone-chat.css';

const el=id=>document.getElementById('fr-'+id);
const input=id=>/** @type {HTMLInputElement} */(el(id));
const control=id=>/** @type {HTMLButtonElement} */(el(id));
const enabled=()=>!!document.querySelector('meta[name="campus-friends"][content="enabled"]');
const show=(id,on)=>{const node=el(id);if(node.hidden===!!on)node.hidden=!on;};
const text=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
const caption=(id,value)=>text(el(id).querySelector('span'),value);
const empty=()=>({players:[],stage:0,arrived:[]});

export function installFriends({T,scene,camera,getModel,image,release,travel,onStage,requestFrame}){
 const {dialog,hud,mute}=mountPanel(image);
 let user=null,room=null,voice=null,avatars=null,me=null,state=empty(),lastStage=0;
 let joining=false,chat=false,unread=0,toastTimer,sharing=false,lastVoice='',lastList='',reconnecting=false;
 let spawn=false,muted=new Set();
 const grid=roomGrid(dialog,(e,id)=>join(e,true,id));
 const mapButton=()=>document.getElementById('oa-friends');
 function notice(message=''){
  if(dialog.open){
   text(el('alert'),message);show('alert',!!message);
   if(message)el('alert').scrollIntoView({block:'nearest'});
  }else if(message){
   text(el('toast'),message);show('toast',true);
   clearTimeout(toastTimer);toastTimer=setTimeout(()=>show('toast',false),4000);
  }
 }
 function mode(join,code=''){
  joining=join;show('invite-field',join);input('code').required=join;
  if(code)input('code').value=code;
  show('public',!join);show('lobby',!join);
  input('name').placeholder=join?'Your nickname':'Optional for public campus';
  el('connect').classList.toggle('fr-main',join);
  caption('connect',join?'Join room':'Create private room');
  caption('switch',join?'Create a new room':'Join with a code');
 }
 const unreadLabel=()=>unread?', '+unread+' unread message'+(unread===1?'':'s'):'';
 let online=null,loading=false,stopped=false;
 const present=()=>state.players.filter(p=>!p.reconnecting).length;
 async function countPublic(){
  if(stopped||loading||!enabled()||user||document.hidden)return;
  loading=true;
  try{
   const response=await fetch('/api/friends/online?rooms=1',{cache:'no-store',signal:AbortSignal.timeout(5000)});
   const data=response.ok?await response.json():null;
   grid.update(data);
   online=Number.isSafeInteger(data?.online)&&data.online>=0?data.online:null;
  }catch{online=null;grid.update(null);}
  finally{loading=false;}
  if(!stopped&&!user)mapLabel();
 }
 let ticks=0;
 const poll=enabled()?setInterval(()=>{if(dialog.open||++ticks%5===0)countPublic();},3000):null;
 document.addEventListener('visibilitychange',countPublic);
 if(enabled()){setTimeout(countPublic,0);mode(false);}
 function mapLabel(){
  const b=mapButton();if(!b)return;
  b.classList.toggle('connected',!!user);b.classList.toggle('new-message',!!unread);
  const label=reconnecting?'Retrying':user?(user.campus?'Public':'Private'):'Multiplayer';
  const number=user?present()+'/6':online===null?'':String(online);
  text(b.querySelector('span'),label);
  text(b.querySelector('output'),number);
  const info=user?label+' room · '+number:online===null?label:label+' · '+number+' online';
  b.setAttribute('aria-label',info+unreadLabel());b.title=info;
  const walk=document.querySelector('#oa-join-room span');
  if(walk)text(walk,info);
  if(!room)caption('public','Quick join');
 }
 function updateUnread(){
  caption('chat',unread?'Chat ('+unread+')':'Chat');
  for(const id of ['messages','chat'])el(id).classList.toggle('new-message',unread>0);
  el('messages').setAttribute('aria-label','Room chat'+unreadLabel());
  mapLabel();
 }
 roomPhone.title=()=>user?(user.campus?'Room '+user.campus:'Private room')+' · '+present()+'/6':'';
 roomPhone.read=readVisibleChat;
 const readingChat=()=>(roomPhone.active||dialog.open&&chat)&&!document.hidden;
 function readVisibleChat(){
  if(!readingChat())return;
  unread=0;el('log').scrollTop=el('log').scrollHeight;
  updateUnread();
 }
 function tab(wantChat){
  chat=wantChat;
  show('roster',!chat);show('chat-view',chat);
  el('party').setAttribute('aria-pressed',String(!chat));el('chat').setAttribute('aria-pressed',String(chat));
  if(chat){readVisibleChat();el('text').focus({preventScroll:true});}
  else updateUnread();
  dialog.scrollTop=0;
 }
 function open(wantChat=false){
  if(roomPhone.active||wantChat&&user&&!dialog.open&&roomPhone.launch?.())return;
  if(!user){text(el('title'),'Play mode');countPublic();mapLabel();}
  release();
  show('alert',false);show('toast',false);
  show('offline',!enabled());show('entry',enabled()&&!user);show('room',!!user);
  if(!dialog.open)dialog.showModal();
  fitDialog();
  if(user){tab(wantChat);render();}
  else if(enabled())(joining?el('name'):el('public')).focus({preventScroll:true});
 }
 function clearViewportFit(){
  dialog.style.removeProperty('max-height');dialog.style.removeProperty('top');dialog.style.removeProperty('bottom');
 }
 function fitDialog(){
  const view=window.visualViewport;
  if(!view||!dialog.open||view.scale!==1)return;
  dialog.style.maxHeight=Math.max(120,view.height-24)+'px';
  dialog.style.top=view.offsetTop+'px';
  dialog.style.bottom=Math.max(0,innerHeight-view.height-view.offsetTop)+'px';
  if(dialog.contains(document.activeElement)&&document.activeElement.tagName==='INPUT'){
   document.activeElement.scrollIntoView({block:'nearest'});
  }
 }
 function voiceState({on,speaking=false,listening,pending=false,blocked=false,connected=0,total=0,failed=false,viaServer=false,canRelay=false,joined=false}){
  const active=!!on&&!pending&&speaking;
  const label=pending?'Cancel mic':active?'Speaking · Mute':on?'Mic on · Mute':'Turn mic on';
  for(const b of [el('talk'),el('mic'),mute])b.classList.toggle('speaking',active);
  el('talk').title=label;el('talk').setAttribute('aria-label',label);
  text(mute.querySelector('span'),active?'Speaking · Mute':'Mic on · Mute');
  const key=[on,listening,pending,blocked,connected,total,failed,viaServer,canRelay,joined].join('/');
  if(lastVoice===key){caption('mic',label);return;}
  lastVoice=key;
  mute.hidden=!on;
  el('mic').innerHTML=icon(on?'mic':'muted')+'<span>'+label+'</span>';
  el('talk').innerHTML=icon(on?'mic':'muted');
  for(const id of ['mic','talk'])el(id).setAttribute('aria-pressed',String(on));
  caption('listen',listening?'Leave voice':'Listen');
  const publicRoom=!!user?.campus;
  show('voice-row',!publicRoom||viaServer);
  show('play-audio',blocked);
  show('backup',!!canRelay);
  const offer=/** @type {HTMLDetailsElement} */(el('backup'));
  if(!canRelay)offer.open=false;
  else offer.open=!!(failed||joined||roomPhone.active&&publicRoom);
  text(offer.querySelector('summary'),joined?'Server voice active':publicRoom?'Voice chat · Mic off':'Use server voice');
  text(el('voice-info'),!window.isSecureContext?'Voice needs HTTPS or localhost.':
   publicRoom&&!viaServer?(canRelay?'':'Voice unavailable here.'):
   !listening?'Optional direct voice (shares IP with room).':
   (pending?'Waiting for microphone…':on?'Mic on':'Listening · Mic off')+
   (viaServer?' · Server audio':'')+
   (connected?' · '+connected+' connected':'')+
   (failed?' · Direct call failed. '+(canRelay?'Try server audio.':'Rejoin or use chat.'):
    !total?(viaServer?' · Waiting for others to switch':' · Waiting for friends in voice'):connected<total?' · Connecting…':''));
  if(failed&&!dialog.open)notice(canRelay?'Direct call failed. Open Friends for server audio.':'Voice failed. Rejoin or use chat.');
 }
 function peerStatus(peer){
  if(peer.reconnecting)return 'Reconnecting…';
  if(muted.has(peer.id))return 'Muted';
  if(!peer.pose)return 'In menu';
  if(peer.pose.era!==2026)return '2126';
  if(state.arrived.includes(peer.id))return 'At '+stops[state.stage]?.name;
  if(me&&user.id!==peer.id)return Math.round(Math.hypot(peer.pose.x-me.x,peer.pose.z-me.z))+' m away';
  return peer.pose.moving?'Walking':'On campus';
 }
 function roster(){
  const lines=state.players.map(peer=>({peer,status:peerStatus(peer)}));
  const key=lines.map(({peer:p,status})=>[p.id,status,p.mic,p.listening,p.relay].join('/')).join('|');
  if(lastList===key)return;
  lastList=key;
  const list=el('people');list.replaceChildren();
  for(const {peer,status} of lines){
   const row=document.createElement('li');
   const token=document.createElement('b');token.style.background=colors[peer.color];
   token.textContent=Array.from(peer.name)[0].toUpperCase();
   const name=document.createElement('strong');name.textContent=peer.name+(peer.id===user.id?' (you)':'');
   const meta=document.createElement('span');
   meta.textContent=user.campus?(muted.has(peer.id)?'Muted':peer.mic?'Mic on':status):
    (peer.relay?(peer.mic?'Server mic · ':'Server audio · '):peer.mic?'Mic on · ':peer.listening?'Listening · ':'')+status;
   row.append(token,name,meta);
   if(user.campus&&user.id!==peer.id){
    const button=document.createElement('button'),off=muted.has(peer.id);
    button.type='button';button.className='fr-silence';
    button.textContent=off?'Unmute':'Mute';
    button.setAttribute('aria-label',button.textContent+' '+peer.name);
    button.setAttribute('aria-pressed',String(off));
    button.onclick=()=>{
     if(!room?.send({type:'mute',id:peer.id,enabled:!off}))return;
     if(off)muted.delete(peer.id);else muted.add(peer.id);
     lastList='';roster();
    };
    row.append(button);
   }
   list.append(row);
  }
 }
 function render(){
  roomPhone.refresh();
  if(!user)return;
  const {stage,arrived,players}=state,goal=stops[stage],total=present();
  mapLabel();
  const action=!goal?'Walk complete':me?.era===2126?'Return to 2026':goal.name+' · '+arrived.length+'/'+Math.max(2,total);
  caption('open',reconnecting?'Reconnecting…':user.campus?'Room '+user.campus+' · '+total+'/6':'Private · '+total+'/6');
  el('open').title=user.campus?'Room and directions':action;
  if(!dialog.open)return;
  show('code-line',!user.campus);show('progress',!user.campus);
  text(el('number'),user.code||'');
  control('walk').disabled=!total||reconnecting;
  text(el('count'),total+' / 6 players');
  if(user.campus){
   show('goal',false);show('next',false);
   caption('walk','Meet at Gate 1');show('follow',false);
   roster();return;
  }
  show('goal',true);show('next',true);
  text(el('goal'),goal?'Meet at '+goal.name:'Walk complete!');
  text(el('next'),!goal?'All three stops reached. Play again or keep exploring.':
   players.some(p=>p.reconnecting)?'Waiting for a friend to reconnect.':
   total<2?'Invite a friend to start (all meet at each stop in 2026).':
   (arrived.includes(user.id)?'You’re here. ':'')+arrived.length+' of '+total+' here · Within 6 m in 2026.');
  el('progress').querySelectorAll('div').forEach((node,i)=>{
   node.className=i===stage?'current':i<stage?'passed':'';
   text(node.firstChild,i<stage?'✓':String(i+1));
  });
  caption('walk',!goal?'Play again':stage?'Walk from '+stops[stage-1].name:'Meet at Gate 1');
  show('follow',!!goal&&stage>0);
  roster();
 }
 function message(msg){
  if(muted.has(msg.id))return;
  const p=state.players.find(p=>p.id===msg.id);
  if(msg.type==='wave'){
   avatars?.wave(msg.id);notice(msg.id===user.id?'You waved to the room':(p?.name||'A friend')+' waved hello!');
   return;
  }
  const log=el('log'),own=msg.id===user.id;
  const nearBottom=log.scrollHeight-log.scrollTop-log.clientHeight<48;
  const row=document.createElement('div');row.className=own?'mine':'';
  const name=document.createElement('b'),body=document.createElement('span');
  name.textContent=own?'You':msg.name;name.style.color=colors[msg.color];
  body.textContent=msg.text;row.append(name,body);log.append(row);
  if(log.children.length>80)log.firstChild.remove();
  if(readingChat()){if(own||nearBottom)log.scrollTop=log.scrollHeight;}
  else if(!own){
   unread=Math.min(99,unread+1);
   updateUnread();
   if(!dialog.open)notice(msg.name+' · '+msg.text);
  }
 }
 function stateChanged(next,moves=false){
  const prev=state;
  state=next;
  if(moves&&avatars){
   avatars.move(next.players);
   if(dialog.open&&!chat)roster();
   if(user?.campus||prev.arrived.join()===next.arrived.join())return;
  }
  for(const id of muted)if(!next.players.some(p=>p.id===id))muted.delete(id);
  if(!avatars&&getModel())avatars=friendAvatars({T,scene,camera,model:getModel()});
  avatars?.sync(next.players.filter(p=>p.id!==user.id));
  if(lastStage!==next.stage){
   if(next.stage>lastStage){
    onStage(next.stage);
    notice(next.stage===3?'Together at Yum Yum · Walk complete!':'Checkpoint reached! Next · '+stops[next.stage].name);
   }else notice('New walk · Meet at Gate 1');
   lastStage=next.stage;
  }
  render();requestFrame();
  if(spawn){
   spawn=false;dialog.close();
   if(!me)travel(0,false);
   notice('Public campus '+user.campus+' · '+present()+'/6');
  }
 }
 function network(waiting){
  reconnecting=waiting;
  for(const id of ['mic','listen','play-audio','greet','say-hi','send','talk','follow','walk'])control(id).disabled=waiting;
  if(waiting){
   voice=null;lastVoice='';mute.hidden=true;
   voiceState({on:false,listening:false});
   text(el('voice-info'),'Reconnecting (up to 30s). Mic off.');
   avatars?.clear();show('near',false);render();
  }
 }
 function reset(reason){
  if(roomPhone.active)roomPhone.close();
  network(false);
  if(user&&reason)mode(!user.campus,user.code);
  muted.clear();spawn=false;
  user=null;room=null;voice=null;state=empty();lastStage=0;lastVoice='';lastList='';
  voiceState({on:false,listening:false});
  avatars?.clear();avatars=null;hud.hidden=true;mute.hidden=true;show('near',false);show('toast',false);
  el('log').replaceChildren();input('text').value='';el('number').textContent='';
  grid.busy(false);control('connect').disabled=false;control('public').disabled=false;control('switch').disabled=false;show('share-tip',false);
  caption('public','Join public campus');countPublic();
  unread=0;tab(false);requestFrame();
  if(reason){open();notice(reason);}
  else dialog.close();
 }
 function extractCode(raw){
  const trimmed=raw.trim();
  const hashIdx=trimmed.indexOf('#');
  const fromLink=hashIdx>=0?inviteCode(trimmed.slice(hashIdx)):'';
  return fromLink||trimmed.replace(/[\s-]+/g,'').toUpperCase();
 }
 function join(event,publicRoom=false,campus=undefined){
  event.preventDefault();if(room)return;
  const name=input('name').value.trim(),code=extractCode(input('code').value);
  if(!name&&!publicRoom)return notice('Enter a nickname to play.');
  if(joining&&!inviteCode('#room='+encodeURIComponent(code)))return notice('Enter the 8-character room code.');
  notice();grid.busy(true);control('connect').disabled=true;control('public').disabled=true;control('switch').disabled=true;caption(publicRoom?'public':'connect','Connecting…');
  try{
   const avatar=input('avatar').value;
   room=connectRoom({avatar,type:publicRoom?'public':joining?'join':'create',name,code,campus},{
    reconnecting:()=>network(true),
    welcome(hello,audio,resumed){
     network(false);
     user=hello;muted=new Set(user.muted);spawn=!!user.campus&&!resumed;
     voice=audio;voiceState(audio.model());
     text(el('title'),user.campus?'Public campus '+user.campus:'Your room');
     if(resumed)notice('Reconnected. Mic off.');
     else if(dialog.open)open();
     if(inviteCode(location.hash)||location.hash==='#public')history.replaceState(null,'',location.pathname+location.search);
    },
    state:stateChanged,voice:voiceState,message,notice,
    end(reason){
     text(el('title'),'Multiplayer');
     caption('connect',joining?'Join room':'Create private room');
     reset(reason);
    }
   });
  }catch{reset('Could not open a friend room.');}
 }
 async function copy(){
  if(!user||sharing)return;
  const link=new URL(location.pathname,location.origin);
  link.hash='room='+user.code;sharing=true;
  const local=['localhost','127.0.0.1','[::1]'].includes(link.hostname);
  const tip=el('share-tip');
  try{
   await navigator.clipboard.writeText(local?user.code:link.href);
   tip.textContent=local?'Code copied (use LAN address on another device).':'Invite link copied.';
  }catch{
   tip.textContent=local?'Share this code on the same campus server.':link.href;
  }finally{sharing=false;}
  if(user)show('share-tip',true);
 }
 function walk(auto){
  if(!user)return;
  if(state.stage===3){room.send({type:'restart'});return;}
  dialog.close();travel(state.stage,auto);
 }
 function invite(){
  const code=inviteCode(location.hash);
  if((code||location.hash==='#public')&&!user&&enabled()){mode(!!code,code);open();}
 }
 const sendWave=()=>{room?.send({type:'wave'});};
 window.visualViewport?.addEventListener('resize',fitDialog);
 window.visualViewport?.addEventListener('scroll',fitDialog);
 document.addEventListener('visibilitychange',readVisibleChat);
 dialog.addEventListener('keydown',e=>e.stopPropagation());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 dialog.addEventListener('close',()=>{clearViewportFit();if(room&&!user)room.end();});
 el('code').addEventListener('paste',e=>{
  const pasted=e.clipboardData?.getData('text');
  const parsed=pasted?extractCode(pasted):'';
  if(parsed&&parsed.length===8){e.preventDefault();input('code').value=parsed;}
 });
 el('close').onclick=el('solo').onclick=()=>dialog.close();
 el('single').onclick=()=>dialog.close();
 el('multi').setAttribute('aria-pressed','true');
 el('multi').onclick=()=>{mode(false);el('name').focus();};
 el('switch').onclick=()=>{mode(!joining);notice();(joining?el('code'):el('name')).focus();};
 el('entry').onsubmit=join;
 el('public').onclick=event=>join(event,true);
 el('party').onclick=()=>tab(false);el('chat').onclick=()=>{if(roomPhone.launch?.())dialog.close();else tab(true);};
 el('open').onclick=()=>open();el('messages').onclick=()=>open(true);
 el('copy').onclick=copy;
 el('walk').onclick=()=>walk(false);el('follow').onclick=()=>walk(true);
 el('say-hi').onclick=el('greet').onclick=sendWave;
 el('leave').onclick=()=>{room?.end();mode(false);input('code').value='';};
 el('listen').onclick=()=>{notice();if(voice?.model().listening)voice.leave();else voice?.listen();};
 mute.onclick=el('mic').onclick=el('talk').onclick=()=>{
  notice();
  if(user?.campus&&!voice?.model().viaServer)return open(true);
  voice?.toggleMic();
 };
 el('play-audio').onclick=()=>voice?.play();
 el('relay').onclick=()=>{notice();voice?.useServer();};
 el('compose').onsubmit=e=>{
  e.preventDefault();const value=input('text').value.trim();
  if(!value||!user)return;
  if(!room.send({type:'chat',text:value}))return;
  input('text').value='';el('text').focus();
 };
 const onDocClick=e=>{if(e.target.closest?.('#oa-friends'))open();};
 document.addEventListener('click',onDocClick);
 window.addEventListener('hashchange',invite);
 if(inviteCode(location.hash)||location.hash==='#public'){
  const loader=/** @type {HTMLDialogElement} */(document.getElementById('loading-view'));
  if(loader.open)loader.addEventListener('close',invite,{once:true});else invite();
 }
 return {
  get active(){return !!user;},get modal(){return dialog.open;},
  get slot(){return state.players.find(p=>p.id===user?.id)?.color;},
  open,
  frame(pose,dt){
   me=pose;
   if(!user)return;
   hud.hidden=!pose;room.publish(pose);
   if(reconnecting)return;
   if(!avatars&&getModel())stateChanged(state);
   const near=avatars?.render(pose,dt)||[];
   show('near',near.length>0);
   if(near.length)text(el('near'),'With '+near.join(', '));
  },
  away(){me=null;hud.hidden=true;room?.publish(null);avatars?.render(null,0);},
  dispose(){
   stopped=true;clearInterval(poll);clearTimeout(toastTimer);
   document.removeEventListener('visibilitychange',countPublic);
   window.visualViewport?.removeEventListener('resize',fitDialog);
   window.visualViewport?.removeEventListener('scroll',fitDialog);
   document.removeEventListener('visibilitychange',readVisibleChat);
   document.removeEventListener('click',onDocClick);
   window.removeEventListener('hashchange',invite);
   roomPhone.restore();roomPhone.title=()=>"";roomPhone.read=()=>{};room?.end();dialog.remove();hud.remove();mute.remove();
  }
 };
}
