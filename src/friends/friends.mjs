import {icon} from '../overview/icons.mjs';
import {colors,connectRoom,inviteCode,stops} from './room.mjs';
import {friendAvatars} from './avatars.mjs';
import {mountPanel} from './panel.mjs';
import './friends.css';

const el=id=>document.getElementById('fr-'+id);
const enabled=()=>!!document.querySelector('meta[name="campus-friends"][content="enabled"]');
const show=(id,on)=>{el(id).hidden=!on;};
function text(node,value){if(node.textContent!==value)node.textContent=value;}
function caption(id,value){text(el(id).querySelector('span'),value);}
const empty=()=>({players:[],stage:0,arrived:[]});

export function installFriends({T,scene,camera,getModel,reduce,image,release,travel,onStage,requestFrame}){
 const {dialog,hud,mute}=mountPanel(image);
 let user=null,room=null,voice=null,avatars=null,me=null,state=empty(),lastStage=0;
 let joining=false,chat=false,unread=0,toastTimer,sharing=false,lastVoice='',lastList='',reconnecting=false;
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
  joining=join;show('invite-field',join);el('code').required=join;
  if(code)el('code').value=code;
  caption('connect',join?'Join room':'Create room');
  caption('switch',join?'Create a new room':'Join with a code');
 }
 function mapLabel(){
  const b=mapButton();if(!b)return;
  b.classList.toggle('connected',!!user);b.classList.toggle('new-message',!!unread);
  text(b.querySelector('span'),reconnecting?'Retrying':user?'Room · '+Math.max(state.players.length,1):'Friends');
  b.setAttribute('aria-label',user?'Open friend room':'Play with friends');
 }
 function tab(wantChat){
  chat=wantChat;
  show('roster',!chat);show('chat-view',chat);
  el('party').setAttribute('aria-pressed',String(!chat));el('chat').setAttribute('aria-pressed',String(chat));
  if(chat){
   unread=0;el('log').scrollTop=el('log').scrollHeight;
   el('text').focus({preventScroll:true});
  }
  caption('chat',unread?'Chat ('+unread+')':'Chat');
  el('messages').classList.toggle('new-message',unread>0);
  mapLabel();
  dialog.scrollTop=0;
 }
 function open(wantChat=false){
  release();
  show('alert',false);show('toast',false);
  show('offline',!enabled());show('entry',enabled()&&!user);show('room',!!user);
  if(!dialog.open)dialog.showModal();
  fitDialog();
  if(user){tab(wantChat);render();}
  else if(enabled())el('name').focus({preventScroll:true});
 }
 // Mobile keyboards shrink the visual viewport on iOS and Android.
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
 function voiceState({on,listening,pending,blocked,connected,total,failed,viaServer,canRelay,joined}){
  const key=[on,listening,pending,blocked,connected,total,failed,viaServer,canRelay,joined].join('/');
  if(lastVoice===key)return;
  lastVoice=key;
  mute.hidden=!on;
  const label=pending?'Cancel mic':on?'Mic on · Mute':'Turn mic on';
  el('mic').innerHTML=icon(on?'mic':'muted')+'<span>'+label+'</span>';
  el('talk').innerHTML=icon(on?'mic':'muted');
  el('talk').title=label;el('talk').setAttribute('aria-label',label);
  for(const id of ['mic','talk'])el(id).setAttribute('aria-pressed',String(on));
  caption('listen',listening?'Leave voice':'Listen');
  show('play-audio',blocked);
  show('backup',!!canRelay);
  const offer=el('backup');
  if(!canRelay)offer.open=false;
  else if(failed||joined)offer.open=true;
  text(offer.querySelector('summary'),joined?'Friends are using server audio':'Server audio');
  text(el('voice-info'),!window.isSecureContext?'Voice needs HTTPS or localhost. Text chat works here.':
   !listening?'Voice is optional. A direct audio connection can share your IP with room members.':
   (pending?'Waiting for microphone access':on?'Mic on':'Listening · Mic off')+
   (viaServer?' · Server audio':'')+
   (connected?' · '+connected+' connected':'')+
   (failed?' · Direct call failed. '+(canRelay?'Try server audio.':'Rejoin voice or use chat.'):
    !total?(viaServer?' · Waiting for friends to switch':' · Waiting for friends to join voice'):connected<total?' · Connecting…':''));
  if(failed&&!dialog.open)notice(canRelay?'Direct call failed. Open Friends for server audio.':'Voice connection failed. Rejoin voice or use chat.');
 }
 function peerStatus(peer){
  if(peer.reconnecting)return 'Reconnecting…';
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
   meta.textContent=(peer.relay?(peer.mic?'Server mic · ':'Server audio · '):peer.mic?'Mic on · ':peer.listening?'Listening · ':'')+status;
   row.append(token,name,meta);list.append(row);
  }
 }
 function render(){
  if(!user)return;
  const {stage,players,arrived}=state,goal=stops[stage],total=players.length;
  mapLabel();
  const action=!goal?'Walk complete':me?.era===2126?'Return to 2026':goal.name+' · '+arrived.length+'/'+Math.max(2,total);
  caption('open',reconnecting?'Reconnecting…':action);
  if(!dialog.open)return;
  text(el('number'),user.code);
  el('walk').disabled=!total||reconnecting;
  text(el('count'),'IN THIS ROOM · '+total+'/6');
  text(el('goal'),goal?'Meet at '+goal.name:'Walk complete!');
  text(el('next'),!goal?'You reached all three stops together. Play again or keep exploring.':
   players.some(p=>p.reconnecting)?'Waiting for a friend to reconnect. Stay at the stop.':
   total<2?'Invite a friend to start the walk. Everyone needs to reach each stop together in 2026.':
   (arrived.includes(user.id)?'You’re here. Wait for your friends. ':'')+arrived.length+' of '+total+' here · Stay within 6 m of the stop in 2026.');
  el('progress').querySelectorAll('div').forEach((node,i)=>{
   node.className=i===stage?'current':i<stage?'passed':'';
   text(node.firstChild,i<stage?'✓':String(i+1));
  });
  caption('walk',!goal?'Play again':stage?'Walk from '+stops[stage-1].name:'Meet at Gate 1');
  show('follow',!!goal&&stage>0);
  roster();
 }
 function message(msg){
  const p=state.players.find(p=>p.id===msg.id);
  if(msg.type==='wave'){
   avatars?.wave(msg.id);notice(msg.id===user.id?'You waved to the room':(p?.name||'A friend')+' waved hello!');
   return;
  }
  const log=el('log'),own=msg.id===user.id;
  const row=document.createElement('div');row.className=own?'mine':'';
  const name=document.createElement('b'),body=document.createElement('span');
  name.textContent=own?'You':msg.name;name.style.color=colors[msg.color];
  body.textContent=msg.text;row.append(name,body);log.append(row);
  if(log.children.length>80)log.firstChild.remove();
  if(dialog.open&&chat)log.scrollTop=log.scrollHeight;
  else if(!own){
   unread=Math.min(99,unread+1);
   el('messages').classList.add('new-message');caption('chat','Chat ('+unread+')');mapLabel();
   if(!dialog.open)notice(msg.name+' · '+msg.text);
  }
 }
 function stateChanged(next){
  state=next;
  if(!avatars&&getModel())avatars=friendAvatars({T,scene,camera,model:getModel(),reduce});
  avatars?.sync(next.players.filter(p=>p.id!==user.id));
  if(lastStage!==next.stage){
   if(next.stage>lastStage){
    onStage(next.stage);
    notice(next.stage===3?'Together at Yum Yum · Walk complete!':'Checkpoint reached! Next · '+stops[next.stage].name);
   }else notice('New walk · Meet at Gate 1');
   lastStage=next.stage;
  }
  render();requestFrame();
 }
 function network(waiting){
  reconnecting=waiting;
  for(const id of ['mic','listen','play-audio','greet','say-hi','send','talk','follow','walk'])el(id).disabled=waiting;
  if(waiting){
   voice=null;lastVoice='';mute.hidden=true;
   voiceState({on:false,listening:false});
   text(el('voice-info'),'Reconnecting for up to 30 seconds. Mic off. Unsent text stays here.');
   avatars?.clear();show('near',false);render();
  }
 }
 function reset(reason){
  network(false);
  if(user&&reason)mode(true,user.code);
  user=null;room=null;voice=null;state=empty();lastStage=0;lastVoice='';lastList='';
  avatars?.clear();avatars=null;hud.hidden=true;mute.hidden=true;show('near',false);show('toast',false);
  el('log').replaceChildren();el('text').value='';el('number').textContent='';
  el('connect').disabled=false;el('switch').disabled=false;show('share-tip',false);
  unread=0;tab(false);requestFrame();
  if(reason){open();notice(reason);}
  else dialog.close();
 }
 function join(event){
  event.preventDefault();if(room)return;
  const name=el('name').value.trim(),code=el('code').value.trim().toUpperCase();
  if(!name)return notice('Enter a nickname to play.');
  if(joining&&!inviteCode('#room='+encodeURIComponent(code)))return notice('Enter the 8-character room code.');
  notice();el('connect').disabled=true;el('switch').disabled=true;caption('connect','Connecting…');
  try{
   room=connectRoom({type:joining?'join':'create',name,code},{
    reconnecting:()=>network(true),
    welcome(hello,audio,resumed){
     network(false);
     user=hello;voice=audio;voiceState(audio.model());
     text(el('title'),'Your room');
     if(resumed)notice('Reconnected. Mic off.');
     else if(dialog.open)open();
     if(inviteCode(location.hash))history.replaceState(null,'',location.pathname+location.search);
    },
    state:stateChanged,voice:voiceState,message,notice,
    end(reason){
     text(el('title'),'Walk with friends');
     caption('connect',joining?'Join room':'Create room');
     reset(reason);
    }
   });
  }catch{reset('This server could not open a friend room.');}
 }
 async function copy(){
  if(!user||sharing)return;
  const link=new URL(location.pathname,location.origin);
  link.hash='room='+user.code;sharing=true;
  const local=['localhost','127.0.0.1','[::1]'].includes(link.hostname);
  const tip=el('share-tip');
  try{
   await navigator.clipboard.writeText(local?user.code:link.href);
   tip.textContent=local?'Code copied. On another phone use the server’s network address, not localhost.':'Invite copied. Share privately with friends.';
  }catch{
   tip.textContent=local?'Share the code with friends on the same campus server.':link.href;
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
  if(code&&!user&&enabled()){mode(true,code);open();}
 }
 function sendWave(){room?.send({type:'wave'});}
 window.visualViewport?.addEventListener('resize',fitDialog);
 window.visualViewport?.addEventListener('scroll',fitDialog);
 dialog.addEventListener('keydown',e=>e.stopPropagation());
 dialog.addEventListener('close',()=>{if(room&&!user)room.end();});
 el('close').onclick=el('solo').onclick=()=>dialog.close();
 el('switch').onclick=()=>{mode(!joining);notice();(joining?el('code'):el('name')).focus();};
 el('entry').onsubmit=join;
 el('party').onclick=()=>tab(false);el('chat').onclick=()=>tab(true);
 el('open').onclick=()=>open();el('messages').onclick=()=>open(true);
 el('copy').onclick=copy;
 el('walk').onclick=()=>walk(false);el('follow').onclick=()=>walk(true);
 el('say-hi').onclick=el('greet').onclick=sendWave;
 el('leave').onclick=()=>{room?.end();mode(false);el('code').value='';};
 el('listen').onclick=()=>{notice();if(voice?.model().listening)voice.leave();else voice?.listen();};
 mute.onclick=el('mic').onclick=el('talk').onclick=()=>{notice();voice?.toggleMic();};
 el('play-audio').onclick=()=>voice?.play();
 el('relay').onclick=()=>{notice();voice?.useServer();};
 el('compose').onsubmit=e=>{
  e.preventDefault();const value=el('text').value.trim();
  if(!value||!user)return;
  if(!room.send({type:'chat',text:value}))return;
  el('text').value='';el('text').focus();
 };
 document.addEventListener('click',e=>{if(e.target.closest?.('#oa-friends'))open();});
 window.addEventListener('hashchange',invite);
 if(inviteCode(location.hash)){
  const loader=document.getElementById('loading-view');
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
   window.visualViewport?.removeEventListener('resize',fitDialog);
   window.visualViewport?.removeEventListener('scroll',fitDialog);
   room?.end();dialog.remove();hud.remove();mute.remove();
  }
 };
}
