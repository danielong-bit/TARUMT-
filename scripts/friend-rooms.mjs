// One in-memory room directory per campus server. Only an invited socket
// receives a room snapshot. No chat history or persistent player data.
import {createHmac,randomBytes,randomUUID} from 'node:crypto';
import {WebSocket,WebSocketServer} from 'ws';
import {moveRow,movementProtocol} from '../src/friends/moves.mjs';
import {audioProtocol,audioBytes} from '../src/friends/relay.mjs';
import {graph} from '../src/overview/path-data.mjs';

const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const maxRooms=100,maxPlayers=6;
const tickMs=100,softLimit=16*1024,hardLimit=128*1024;
const targets=['gate-1','library','yum-yum'].map(key=>graph.rows[graph.stops[key]]);
const idleMs=15*60_000,roomMs=2*60*60_000;
export const friendsMeta='<meta name="campus-friends" content="enabled">';

function newCode(rooms){
 let code;
 do{code=Array.from(randomBytes(8),b=>alphabet[b&31]).join('');}while(rooms.has(code));
 return code;
}

function allowed(req,publicOrigin){
 const {origin,host}=req.headers;
 if(!origin||origin==='null'||!host||req.headers['sec-fetch-site']==='cross-site')return false;
 // Only the operator can override the external host. Never infer it from
 // X-Forwarded-Host, which a client can supply on an exposed Node port.
 if(publicOrigin)return origin===publicOrigin;
 const tls=req.socket.encrypted||req.headers['x-forwarded-proto']==='https';
 try{return origin===new URL((tls?'https://':'http://')+host).origin;}
 catch{return false;}
}

function send(ws,json){
 if(ws.readyState!==WebSocket.OPEN)return;
 if(ws.bufferedAmount>hardLimit){ws.terminate();return;}
 ws.send(json);
}
function warn(ws,message){
 send(ws,JSON.stringify({type:'error',message}));
}
function reject(ws,message){
 warn(ws,message);
 ws.close(1008);
}

// A token bucket leaves space for a burst of ICE candidates on initial join.
function limit(burst,perSecond){
 let balance=burst,last=Date.now();
 return now=>{
  balance=Math.min(burst,balance+(now-last)*perSecond/1000);
  last=now;
  if(balance<1)return false;
  balance--;
  return true;
 };
}

const singleLine=s=>typeof s==='string'&&!/[\p{Cc}\p{Cs}\u2028\u2029\u202a-\u202e\u2066-\u2069]/u.test(s);
const only=(record,allowed)=>record&&typeof record==='object'&&!Array.isArray(record)&&
 Object.keys(record).every(key=>allowed.includes(key));

function readIceServers(config){
 // Absence lets the opt-in client use its STUN default. Explicit [] means
 // direct-only voice without third-party ICE services.
 if(!config)return;
 // ICE credentials, when configured, are visible to room members. Never log
 // the environment value or echo a parse error that could include secrets.
 try{
  const list=JSON.parse(config);
  if(Array.isArray(list)&&list.length<=8&&list.every(item=>{
   if(!only(item,['urls','username','credential']))return false;
   const urls=Array.isArray(item.urls)?item.urls:[item.urls];
   return urls.length>0&&urls.length<=8&&urls.every(s=>singleLine(s)&&s.length<=512&&/^(?:turn|stun)s?:[^\s@]+$/i.test(s))&&
    [item.username,item.credential].every(s=>s===undefined||singleLine(s)&&s.length<=512);
  }))return list;
 }catch{}
 throw Error('CAMPUS_ICE_SERVERS must be a JSON array of STUN or TURN servers.');
}

function playerIce(servers,secret,player,expires){
 if(!secret||!servers?.length)return servers;
 // coturn's shared-secret REST format. The ephemeral password is scoped to
 // a random player ID and expires one minute after the room times out.
 const username=(Math.ceil(expires/1000)+60)+':'+player.id;
 const credential=createHmac('sha1',secret).update(username).digest('base64');
 return servers.map(({urls})=>[].concat(urls).some(s=>/^turns?:/i.test(s))?
  {urls,username,credential}:{urls});
}

// Only relay the two browser .toJSON() shapes. The socket supplies the sender
// identity. Direct WebRTC media never passes through this signaling endpoint.
function signalOf(msg,from){
 if(typeof msg.to!=='string'||msg.to===from)return;
 if(only(msg,['type','to','description'])){
  const d=msg.description;
  if(only(d,['type','sdp'])&&['offer','answer'].includes(d.type)&&
   typeof d.sdp==='string'&&d.sdp.length>0&&d.sdp.length<=16384&&!d.sdp.includes('\0')){
   return {type:'signal',from,description:d};
  }
 }else if(only(msg,['type','to','candidate'])){
  const c=msg.candidate;
  if(only(c,['candidate','sdpMid','sdpMLineIndex','usernameFragment'])&&
   singleLine(c.candidate)&&c.candidate.length<=2048&&
   [c.sdpMid,c.usernameFragment].every(s=>s==null||singleLine(s)&&s.length<=256)&&
   (c.sdpMLineIndex==null||Number.isInteger(c.sdpMLineIndex)&&c.sdpMLineIndex>=0&&c.sdpMLineIndex<=65535)){
   return {type:'signal',from,candidate:c};
  }
 }
}

function poseOf(raw){
 if(raw===null)return null;
 if(!raw||typeof raw!=='object')return;
 const {x,y,z,yaw,moving,era}=raw;
 if(![x,y,z,yaw].every(Number.isFinite)||Math.abs(x)>512||Math.abs(z)>512||Math.abs(y)>256||
    typeof moving!=='boolean'||(era!==2026&&era!==2126))return;
 // Do not relay any additional properties supplied by a client.
 return {x,y,z,yaw:yaw%(2*Math.PI),moving,era};
}
function unchanged(a,b){
 return a===b||a&&b&&a.x===b.x&&a.y===b.y&&a.z===b.z&&a.yaw===b.yaw&&a.moving===b.moving&&a.era===b.era;
}

function atStop({pose},stage){
 if(!targets[stage]||pose?.era!==2026)return false;
 const [x,z]=targets[stage];
 return Math.hypot(x-pose.x,z-pose.z)<=6;
}
function broadcast(room,message){
 const json=JSON.stringify(message);
 for(const {ws,muted} of room.members)if(ws&&!muted.has(message.id))send(ws,json);
}
export function attachFriendRooms(server,{
 shared=false,origin=process.env.CAMPUS_PUBLIC_ORIGIN,resumeMs=30_000,
 ice=process.env.CAMPUS_ICE_SERVERS,turnSecret=process.env.CAMPUS_TURN_SECRET
}={}){
 const publicOrigin=origin&&new URL(origin).origin;
 if(publicOrigin&&!/^https?:\/\//.test(publicOrigin))throw Error('CAMPUS_PUBLIC_ORIGIN must be an HTTP(S) origin.');
 const servers=readIceServers(ice);
 const rooms=new Map(),clients=new Map();
 let draining=false;
 const wss=new WebSocketServer({noServer:true,clientTracking:false,maxPayload:20*1024,maxFragments:16,
  maxBufferedChunks:64,closeTimeout:3000,perMessageDeflate:false});

 // Merge a burst into one update. After idle time, don't add a whole
 // extra tick of latency. Only moving rooms own timers.
 function queueMoves(room,player){
  if(player)room.moves.add(player);
  if(room.timer)return;
  const wait=Math.max(12,room.lastTick+tickMs-performance.now());
  room.timer=setTimeout(()=>flush(room,false),wait);
 }

 function flush(room,full=true){
  clearTimeout(room.timer);room.timer=null;
  room.lastTick=performance.now();
  const players=Array.from(room.members,m=>m.player),stage=room.stage;
  const here=room.campus?[]:players.filter(p=>atStop(p,stage));
  let snapshot,delta,retry=false;
  for(const {ws} of room.members){
   if(ws?.readyState!==WebSocket.OPEN)continue;
   const client=clients.get(ws);
   if(!full&&ws.bufferedAmount>softLimit){
    // Don't build a queue of stale positions on a slow mobile link.
    // Restore a complete baseline once the socket drains, even if the
    // last moving player has stopped by then.
    client.behind??=room.lastTick;
    if(ws.bufferedAmount>hardLimit||room.lastTick-client.behind>5000)ws.terminate();
    else retry=true;
    continue;
   }
   if(!full&&!room.moves.size&&client.behind==null)continue;
   if(full||!client.compact||client.behind!=null){
    snapshot??=JSON.stringify({type:'state',players,stage,arrived:here.map(p=>p.id)});
    send(ws,snapshot);
    client.behind=null;
   }else{
    delta??=JSON.stringify({type:'moves',moves:Array.from(room.moves,moveRow),arrived:here.map(p=>p.color)});
    send(ws,delta);
   }
  }
  room.moves.clear();
  if(retry)queueMoves(room);
 }

 function remove(room,member){
  clearTimeout(member.timer);
  room.members.delete(member);
  for(const other of room.members)other.muted.delete(member.player.id);
  if(room.members.size)flush(room);
  else{clearTimeout(room.timer);rooms.delete(room.code);}
 }

 // Keep credentials, transports and limits off the public player object.
 // Only a client that opted in can reclaim its own slot after a network loss.
 function newMember(player,reconnect){
  return {player,muted:new Set(),ticket:reconnect?randomBytes(24).toString('base64url'):undefined,
   chat:limit(5,1),voice:limit(10,3),audio:limit(10,21),sdp:limit(12,2),ice:limit(75,10),lastWave:0};
 }

 function makeRoom(time,campus){
  if(rooms.size>=maxRooms)return;
  const code=campus?'public-'+campus:newCode(rooms);
  const room={code,campus,members:new Set(),moves:new Set(),lastTick:0,stage:0,expires:time+roomMs};
  rooms.set(code,room);
  return room;
 }

 function publicCampus(time){
  // Prioritise places where someone is online. Reserved mobile slots still
  // count toward the six-player limit. Private rooms never enter the pool.
  let best,online=-1;
  for(const r of rooms.values()){
   if(!r.campus||r.expires<=time||r.members.size>=maxPlayers)continue;
   const active=[...r.members].filter(m=>m.ws).length;
   if(active>online){best=r;online=active;}
  }
  if(best)return best;
  let n=1;
  while(rooms.has('public-'+n))n++;
  return makeRoom(time,n);
 }

 function connect(ws){
  const now=Date.now();
  let room,member,player;
  const allowUpdate=limit(100,40);
  const client={alive:true,last:now,expires:now+10_000};
  // The heartbeat interval is longer than the first-message deadline.
  const deadline=setTimeout(()=>reject(ws,'Session expired. Please reconnect.'),10_000);
  deadline.unref();
  clients.set(ws,client);
  ws.on('error',()=>ws.terminate());
  ws.on('pong',()=>{client.alive=true;});
  ws.on('close',code=>{
   clearTimeout(deadline);clients.delete(ws);
   if(draining||member?.ws!==ws)return;
   // Code 4000 is a browser reporting a lost network. A deliberate leave,
   // an expired room, policy rejection or a server restart has no grace.
   const wait=Math.min(resumeMs,room.expires-Date.now());
   if(!member.ticket||wait<=0||(code!==1006&&code!==4000))return remove(room,member);
   member.ws=null;
   member.until=Date.now()+wait;
   delete player.relay;
   Object.assign(player,{pose:null,mic:false,listening:false,reconnecting:true});
   member.timer=setTimeout(()=>remove(room,member),wait);
   member.timer.unref();
   flush(room);
  });

  function welcome(msg){
   clearTimeout(deadline);
   client.compact=msg.sync===movementProtocol;
   client.audio=msg.audio===audioProtocol?audioProtocol:undefined;
   client.expires=room.expires;
   member.ws=ws;
   const entry=room.campus?{campus:room.campus,muted:[...member.muted]}:
    {code:room.code,iceServers:playerIce(servers,turnSecret,player,room.expires)};
   send(ws,JSON.stringify({type:'welcome',id:player.id,...entry,ticket:member.ticket,audio:client.audio}));
   flush(room);
  }

  function resume(msg,time){
   const found=rooms.get(Number.isInteger(msg.campus)?'public-'+msg.campus:msg.code);
   const slot=typeof msg.ticket==='string'&&found&&[...found.members].find(m=>m.ticket===msg.ticket);
   if(!slot||time>=found.expires||(!slot.ws&&time>=slot.until)){
    return reject(ws,msg.campus?'Rejoin the public campus.':'Could not restore your place. Rejoin using the room code.');
   }
   // Wi-Fi can still look connected to the server after a phone has moved
   // to mobile data. Replace the old transport without creating a second avatar.
   room=found;member=slot;player=member.player;
   clearTimeout(member.timer);
   const old=member.ws;
   delete player.reconnecting;
   delete player.relay;
   Object.assign(player,{pose:null,mic:false,listening:false});
   welcome(msg);
   old?.close(4001,'Connection replaced');
  }

  function enter(msg,time){
   if(msg.type==='resume')return resume(msg,time);
   let name=typeof msg.name==='string'?msg.name.trim().normalize('NFC'):'';
   if(msg.type==='public'&&!name)name='Guest';
   if(!/^[\p{L}\p{N}\p{M} _-]{1,16}$/u.test(name)||!/[\p{L}\p{N}]/u.test(name)){
    return reject(ws,'Use 1–16 letters or numbers. Spaces, underscores and hyphens are OK.');
   }
   if(msg.type==='public'||msg.type==='create'){
    room=msg.type==='public'?publicCampus(time):makeRoom(time);
    if(!room)return reject(ws,'All rooms are busy. Please try later.');
    if(room.campus){
     const names=new Set(Array.from(room.members,m=>m.player.name.toLowerCase()));
     const base=Array.from(name).slice(0,14).join('').trim();
     let suffix=2;
     while(names.has(name.toLowerCase()))name=base+' '+suffix++;
    }
   }else if(msg.type==='join'){
    const code=typeof msg.code==='string'?msg.code.trim().toUpperCase():'';
    const found=rooms.get(code);
    if(!found||found.campus||found.expires<=time)return reject(ws,'Room not found. Check the code or ask for a new invitation.');
    if(found.members.size>=maxPlayers)return reject(ws,'Room full. Up to 6 friends can play together.');
    if([...found.members].some(m=>m.player.name.toLowerCase()===name.toLowerCase())){
     return reject(ws,'That nickname is taken in this room. Pick another.');
    }
    room=found;
   }else return reject(ws,'Create or join a room first.');
   const used=new Set(Array.from(room.members,m=>m.player.color));
   let color=0;
   while(used.has(color))color++;
   player={id:randomUUID(),name,color,pose:null,mic:false,listening:false};
   member=newMember(player,msg.reconnect===true);
   room.members.add(member);
   welcome(msg);
  }

  ws.on('message',(data,binary)=>{
   if(ws.readyState!==WebSocket.OPEN||(member&&member.ws!==ws))return;
   const time=Date.now();
   client.last=time;
   if(time>=client.expires)return reject(ws,'Session expired. Please reconnect.');
   if(binary){
    // Never buffer a recording or send audio to a direct WebRTC listener.
    // Both ends must have explicitly joined server audio in this room.
    if(!player?.relay||!player.mic||data.length!==audioBytes)return reject(ws,'Unexpected audio packet.');
    // A mobile transport may deliver a short backlog all at once. Drop
    // excess speech, charging sustained overruns to the existing flood limit.
    if(!member.audio(time)){
     if(!allowUpdate(time))return reject(ws,'Too many audio packets. Please rejoin.');
     return;
    }
    data[0]=player.color;
    for(const {ws:peer,player:p,muted} of room.members){
     if(peer!==ws&&peer?.readyState===WebSocket.OPEN&&p.listening&&p.relay&&!muted.has(player.id)&&peer.bufferedAmount<4096)peer.send(data);
    }
    return;
   }
   if(!allowUpdate(time))return reject(ws,'Too many updates. Please rejoin.');
   let msg;
   try{msg=JSON.parse(data.toString());}catch{return reject(ws,'Invalid message.');}
   if(!msg||typeof msg.type!=='string')return reject(ws,'Invalid message.');
   if(data.length>4096&&msg.type!=='signal')return reject(ws,'Message too large.');
   if(!room)return enter(msg,time);
   switch(msg.type){
    case 'ping':
     send(ws,'{"type":"pong"}');
     break;
    case 'mute':
     if(room.campus&&typeof msg.enabled==='boolean'&&msg.id!==player.id&&[...room.members].some(m=>m.player.id===msg.id)){
      if(msg.enabled)member.muted.add(msg.id);
      else member.muted.delete(msg.id);
     }
     break;
    case 'pose':{
     const pose=poseOf(msg.pose);
     if(pose===undefined)return reject(ws,'Invalid player position.');
     // Heartbeats repeat the last pose. A departure followed by a heartbeat
     // must not clear a checkpoint for the remaining players.
     if(unchanged(player.pose,pose))break;
     player.pose=pose;
     if(!room.campus&&room.members.size>=2&&atStop(player,room.stage)&&[...room.members].every(m=>atStop(m.player,room.stage))){
      room.stage++;flush(room);
     }else queueMoves(room,player);
     break;
    }
    case 'wave':
     if(time-member.lastWave>=1000){member.lastWave=time;broadcast(room,{type:'wave',id:player.id});}
     break;
    case 'chat':{
     if(!member.chat(time))return warn(ws,'Please wait a moment before sending another message.');
     if(!singleLine(msg.text))return warn(ws,'Use a single line for your message.');
     const text=msg.text.trim();
     if(!text||Array.from(text).length>280)return warn(ws,'Enter a message of up to 280 characters.');
     const {id,name,color}=player;
     broadcast(room,{type:'chat',id,name,color,text});
     break;
    }
    case 'mic':{
     const {enabled,listening=enabled,relay=false}=msg;
     if(room.campus&&listening&&!relay)return warn(ws,'Public campuses only support server audio.');
     if(typeof enabled!=='boolean'||typeof listening!=='boolean'||enabled&&!listening||
      typeof relay!=='boolean'||relay&&(!listening||!client.audio)){
      return warn(ws,'Invalid voice settings.');
     }
     if(player.mic===enabled&&player.listening===listening&&!!player.relay===relay)break;
     if(listening&&!member.voice(time))return reject(ws,'Too many voice changes. Please rejoin.');
     // A quick leave/rejoin must tear down old WebRTC peers on both ends.
     // Never coalesce consent transitions into the movement tick.
     player.mic=enabled;
     player.listening=listening;
     if(relay)player.relay=true;else delete player.relay;
     flush(room);
     break;
    }
    case 'signal':{
     if(room.campus)return warn(ws,'Direct calls are disabled on public campuses.');
     const signal=signalOf(msg,player.id);
     if(!signal)return warn(ws,'Invalid voice signal.');
     const permitted=signal.description?member.sdp:member.ice;
     if(!permitted(time))return warn(ws,'Too many voice updates.');
     // Late ICE after leaving voice or a stale peer ID can be silently dropped.
     if(player.listening&&!player.relay)for(const {ws:peer,player:p} of room.members){
      if(peer&&p.id===msg.to&&p.listening&&!p.relay)send(peer,JSON.stringify(signal));
     }
     break;
    }
    case 'restart':
     if(room.stage===targets.length){room.stage=0;flush(room);}
     break;
    default:reject(ws,'Unknown room action.');
   }
  });
 }

 function upgrade(req,socket,head){
  // A development server also owns Vite's HMR upgrade listener.
  if(req.url!=='/api/friends'){
   if(!shared)socket.destroy();
   return;
  }
  if(!allowed(req,publicOrigin))return socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
  // Leave a little handshake capacity for a phone replacing a stale socket.
  if(clients.size>=maxRooms*maxPlayers+12)return socket.end('HTTP/1.1 503 Busy\r\nConnection: close\r\n\r\n');
  wss.handleUpgrade(req,socket,head,connect);
 }
 server.on('upgrade',upgrade);
 const heartbeat=setInterval(()=>{
  const now=Date.now();
  for(const [ws,c] of clients){
   if(ws.readyState!==WebSocket.OPEN)continue;
   if(!c.alive){ws.terminate();continue;}
   if(now>=c.expires||now-c.last>idleMs){reject(ws,'Session expired. Please reconnect.');continue;}
   c.alive=false;
   ws.ping();
  }
 },15_000);
 heartbeat.unref();
 function stop(){
  if(draining)return;
  draining=true;
  clearInterval(heartbeat);
  server.off('upgrade',upgrade);
  for(const room of rooms.values()){
   clearTimeout(room.timer);
   for(const m of room.members)clearTimeout(m.timer);
  }
  rooms.clear();
  for(const ws of clients.keys())ws.close(1012,'Server restarting');
  wss.close();
 }
 server.once('close',stop);
 // Count live public connections only. Reserved reconnect slots aren't people online.
 stop.publicCount=()=>{
  let count=0;
  for(const room of rooms.values())if(room.campus){
   for(const m of room.members)if(m.ws?.readyState===WebSocket.OPEN)count++;
  }
  return count;
 };
 return stop;
}
