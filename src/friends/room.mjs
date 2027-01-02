import {movementProtocol,applyMoves} from './moves.mjs';
import {audioProtocol} from './relay.mjs';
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
 let ws,user,voice,state,lastSent=0,lastReceived=0,pingAt=0,prev=null,pose=null;
 let ended=false,ready=false,deadline,retry,until=0,attempt=0;
 const disconnected=hello.type==='public'?'Disconnected. Join the public campus again.':'Disconnected. Rejoin using your room code.';
 function send(data){
  if(!ready||ws?.readyState!==WebSocket.OPEN)return false;
  ws.send(JSON.stringify(data));return true;
 }
 function sendAudio(frame){
  if(ready&&ws?.readyState===WebSocket.OPEN&&ws.bufferedAmount<4096)ws.send(frame);
 }
 function publish(next){
  pose=next;
  if(!ready)return;
  const now=performance.now();
  if(!!prev===!!next){
   if(now-lastSent<96)return;
   if(!next||prev.x===next.x&&prev.y===next.y&&prev.z===next.z&&prev.yaw===next.yaw&&
      prev.moving===next.moving&&prev.era===next.era)return;
  }
  if(send({type:'pose',pose})){prev=pose;lastSent=now;}
 }
 function detach(code){
  clearTimeout(deadline);clearTimeout(retry);
  ready=false;
  const old=ws;ws=null;
  voice?.dispose();voice=null;
  if(old&&old.readyState<WebSocket.CLOSING)old.close(code);
 }
 function end(message=''){
  if(ended)return;
  ended=true;clearInterval(heartbeat);
  window.removeEventListener('online',online);window.removeEventListener('offline',offline);
  detach(1000);user=null;state=null;
  events.end(message);
 }

 // A phone may lose Wi-Fi with its TCP socket still open. A resume ticket
 // lives only in this tab and is sent only in the first same-origin frame.
 // Never replay chat, wave or mic actions on another connection.
 function lost(){
  if(ended)return;
  if(!user?.ticket)return end(user?disconnected:'Could not connect to the campus server.');
  detach(4000);
  if(!until){
   until=Date.now()+30_000;
   events.reconnecting();
  }
  const remaining=until-Date.now();
  if(remaining<=0)return end(disconnected);
  retry=setTimeout(connect,Math.min(remaining,500*2**Math.min(3,attempt++)));
 }
 function online(){
  if(until&&!ws){clearTimeout(retry);connect();}
 }
 function offline(){
  if(ready&&user.ticket)lost();
 }
 function connect(){
  if(ended)return;
  const timeout=until?Math.min(6500,until-Date.now()):12000;
  if(timeout<=0)return end(disconnected);
  if(until&&navigator.onLine===false)return lost();
  let socket,reason='';
  try{socket=ws=new WebSocket(url);}
  catch{queueMicrotask(lost);return;}
  socket.binaryType='arraybuffer';
  deadline=setTimeout(()=>user?lost():end('No response. Check the campus server and try again.'),timeout);
  socket.onopen=()=>{
   if(socket!==ws)return;
   const entry=user?{type:'resume',code:user.code,campus:user.campus,ticket:user.ticket}:{...hello,reconnect:true};
   socket.send(JSON.stringify({...entry,sync:movementProtocol,audio:audioProtocol}));
  };
  socket.onmessage=({data})=>{
   if(socket!==ws)return;
   lastReceived=performance.now();pingAt=0;
   if(data instanceof ArrayBuffer){voice?.audio(new Uint8Array(data));return;}
   const msg=JSON.parse(data);
   if(msg.type==='error'){
    if(!ready)reason=msg.message;
    events.notice(msg.message);
   }else if(msg.type==='welcome'){
    clearTimeout(deadline);
    const resumed=!!user;
    if(resumed&&(msg.id!==user.id||msg.code!==user.code||msg.campus!==user.campus))return end(disconnected);
    user=msg;ready=true;state=null;prev=null;lastSent=0;until=0;attempt=0;
    voice=roomVoice({id:user.id,publicRoom:!!msg.campus,iceServers:msg.iceServers,send,changed:events.voice,notice:events.notice,
     sendAudio:msg.audio===audioProtocol?sendAudio:undefined});
    events.welcome({id:user.id,code:user.code,campus:msg.campus,muted:msg.muted},voice,resumed);
    publish(pose);
   }else if(msg.type==='state'){
    state=msg;
    voice.sync(state.players);
    events.state(state);
   }else if(msg.type==='moves'&&state){
    state=applyMoves(state,msg);
    events.state(state,true);
   }else if(msg.type==='signal')voice.signal(msg);
   else if(msg.type==='wave'||msg.type==='chat')events.message(msg);
  };
  socket.onclose=({code})=>{
   if(socket!==ws)return;
   if(code===1012)return end('Campus server restarting. Create a new room when it returns.');
   if(code===4001)return end('Your room connection was replaced.');
   if(!reason&&[1006,4000].includes(code))return lost();
   end(reason||(user?disconnected:'Could not connect to the campus server.'));
  };
 }
 const heartbeat=setInterval(()=>{
  if(!ready)return;
  const now=performance.now();
  if(pingAt&&now-pingAt>9500)return lost();
  if(user.ticket){
   if(!pingAt&&now-Math.min(lastSent,lastReceived)>9000&&send({type:'ping'})){
    pingAt=now;lastSent=now;
   }
  }else if(now-lastSent>9000&&send({type:'pose',pose}))lastSent=now;
 },5000);
 window.addEventListener('online',online);window.addEventListener('offline',offline);
 connect();
 return {publish,send,end};
}
