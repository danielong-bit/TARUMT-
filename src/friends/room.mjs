import {movementProtocol,applyMoves} from './moves.mjs';
import {roomVoice} from './voice.mjs';

export const stops=[
 {key:'gate-1',name:'Gate 1'},
 {key:'library',name:'Library'},
 {key:'yum-yum',name:'Yum Yum'}
];
export const colors=['#126abc','#a43770','#047466','#a74e11','#6945ad','#a93336'];

export function inviteCode(hash){
 const code=new URLSearchParams(hash.replace(/^#/,'')).get('room')?.toUpperCase()||'';
 return /^[A-HJ-NP-Z2-9]{8}$/.test(code)?code:'';
}

// The public static export remains a fully local single-player game.
// A compatible campus server advertises this same-origin socket in <head>.
export function connectRoom(hello,events){
 const url=new URL('/api/friends',location.href);
 url.protocol=location.protocol==='https:'?'wss:':'ws:';
 const ws=new WebSocket(url);
 let user,voice,state,lastSent=0,prev=null,pose=null,ended=false,reason='';
 const send=data=>{
  if(!ended&&ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(data));
 };
 function publish(next){
  pose=next;
  if(!user||ended)return;
  const now=performance.now();
  if(!!prev===!!next){
   if(now-lastSent<96)return;
   if(!next||prev.x===next.x&&prev.y===next.y&&prev.z===next.z&&prev.yaw===next.yaw&&
      prev.moving===next.moving&&prev.era===next.era)return;
  }
  send({type:'pose',pose});prev=pose;lastSent=now;
 }
 const heartbeat=setInterval(()=>{if(user&&performance.now()-lastSent>9000){send({type:'pose',pose});lastSent=performance.now();}},10000);
 const deadline=setTimeout(()=>end('No response. Check the campus server and try again.'),12000);
 function end(message=''){
  if(ended)return;
  ended=true;clearInterval(heartbeat);clearTimeout(deadline);
  voice?.dispose();ws.close();
  events.end(message);
 }
 ws.onopen=()=>send({...hello,sync:movementProtocol});
 ws.onmessage=({data})=>{
  if(ended)return;
  const msg=JSON.parse(data);
  if(msg.type==='error'){
   if(!user)reason=msg.message;
   events.notice(msg.message);
  }else if(msg.type==='welcome'){
   clearTimeout(deadline);
   user=msg;
   voice=roomVoice({id:user.id,iceServers:msg.iceServers,send,changed:events.voice,notice:events.notice});
   events.welcome(user,voice);
   publish(pose);
  }else if(msg.type==='state'){
   state=msg;
   voice.sync(state.players);
   events.state(state);
  }else if(msg.type==='moves'&&state){
   state=applyMoves(state,msg);
   events.state(state);
  }else if(msg.type==='signal')voice.signal(msg);
  else if(msg.type==='wave'||msg.type==='chat')events.message(msg);
 };
 ws.onclose=event=>{
  if(event.code===1012)return end('Campus server restarting. Create a new room when it returns.');
  end(reason||(user?'Disconnected. Rejoin using your room code.':'Could not connect to the campus server.'));
 };
 return {publish,send,end};
}
