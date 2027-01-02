import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createServer} from 'node:http';
import {createHmac} from 'node:crypto';
import {WebSocket} from 'ws';
import {campusServer} from '../scripts/serve-campus.mjs';
import {attachFriendRooms,friendsMeta} from '../scripts/friend-rooms.mjs';
import {movementProtocol,applyMoves} from '../src/friends/moves.mjs';
import {audioProtocol,audioBytes} from '../src/friends/relay.mjs';
import {graph} from '../src/overview/path-data.mjs';

const page='<html><head></head></html>';
async function setup(t,options){
 const server=options?createServer():campusServer(page);
 if(options)attachFriendRooms(server,options);
 const clients=new Set();
 server.listen(0,'127.0.0.1');
 await once(server,'listening');
 t.after(async()=>{
  for(const ws of clients)ws.terminate();
  await new Promise(resolve=>server.close(resolve));
 });
 const root='http://127.0.0.1:'+server.address().port;
 const url=root.replace('http:','ws:')+'/api/friends';
 async function connect(origin=root,headers={}){
  const ws=new WebSocket(url,{origin,headers}),inbox=[];
  clients.add(ws);
  ws.on('message',(data,binary)=>inbox.push(binary?{type:'audio',data}:JSON.parse(data.toString())));
  await once(ws,'open');
  async function next(type,match=()=>true){
   const signal=AbortSignal.timeout(15_000);
   for(;;){
    const i=inbox.findIndex(msg=>msg.type===type&&match(msg));
    if(i!==-1)return inbox.splice(i,1)[0];
    await once(ws,'message',{signal});
   }
  }
  return {ws,inbox,next,send:data=>ws.send(JSON.stringify(data)),close(){
   ws.close();return once(ws,'close');
  }};
 }
 async function player(name,code,sync){
  const p=await connect();
  p.send({type:code?'join':'create',code,name,sync});
  return Object.assign(p,await p.next('welcome'));
 }
 return {root,connect,player};
}

test('lobby counts connected public players only, without exposing room or member data',async t=>{
 const {root,connect,player}=await setup(t);
 const count=async n=>assert.deepEqual(await (await fetch(root+'/api/friends/online')).json(),{online:n});
 await player('Private');
 await count(0);
 const a=await connect(),b=await connect();
 for(const client of [a,b]){
  client.send({type:'public',name:'Student'});await client.next('welcome');
 }
 await count(2);
 await a.close();await count(1);
 await b.close();await count(0);
});

function at(key,extra={}){
 const [x,z]=graph.rows[graph.stops[key]];
 return {type:'pose',pose:{x,y:0,z,yaw:0,moving:false,era:2026,...extra}};
}

test('packed game advertises rooms only when served and checks same-origin upgrades',async t=>{
 const {root,connect}=await setup(t);
 for(const path of ['/','/play/','/play/index.html']){
  const html=await (await fetch(root+path)).text();
  assert.ok(html.includes(friendsMeta));
  assert.match(html,/campus-inbox/);
 }
 assert.equal(page.includes(friendsMeta),false);
 assert.equal((await fetch(root+'/api/friends')).status,404);
 await assert.rejects(connect('https://elsewhere.example',{'x-forwarded-host':'elsewhere.example'}),/403/);
 await assert.rejects(connect('null'),/403/);
 await assert.rejects(connect(root,{'sec-fetch-site':'cross-site'}),/403/);
 const proxy=await connect(root.replace('http:','https:'),{'x-forwarded-proto':'https'});
 proxy.send({type:'create',name:'Host'});
 assert.ok(!('iceServers' in await proxy.next('welcome')));
});

test('explicit direct-only voice and short-lived per-player coturn credentials',async t=>{
 const direct=await setup(t,{ice:'[]'});
 assert.deepEqual((await direct.player('First')).iceServers,[]);
 const stun={urls:'stun:stun.example'},turn={urls:['turns:relay.example:5349','turn:relay.example:3478']};
 const secret='test-only-server-secret',now=Math.floor(Date.now()/1000);
 const {player}=await setup(t,{ice:JSON.stringify([stun,turn]),turnSecret:secret});
 const a=await player('A'),b=await player('B',a.code);
 for(const p of [a,b]){
  const [first,relay]=p.iceServers;
  assert.deepEqual(first,stun);
  assert.deepEqual(relay.urls,turn.urls);
  const [expires,id]=relay.username.split(':');
  assert.equal(id,p.id);
  assert.ok(Number(expires)>=now+7260&&Number(expires)<=Math.ceil(Date.now()/1000)+7260);
  assert.equal(relay.credential,createHmac('sha1',secret).update(relay.username).digest('base64'));
  assert.ok(!JSON.stringify(p.iceServers).includes(secret));
 }
 assert.notEqual(a.iceServers[1].credential,b.iceServers[1].credential);
});

test('only operators can configure public origin and ICE servers, malformed credentials stay private',async t=>{
 const origin='https://campus.example',ice=[{urls:['stun:stun.example']},{urls:'turns:turn.example:5349',username:'room',credential:'short-lived'}];
 const {connect}=await setup(t,{origin,ice:JSON.stringify(ice)});
 await assert.rejects(connect(),/403/);
 const a=await connect(origin);
 a.send({type:'create',name:'Test'});
 assert.deepEqual((await a.next('welcome')).iceServers,ice);
 for(const bad of ['not-json:secret','[{"urls":"https://host.example/secret"}]']){
  assert.throws(()=>attachFriendRooms(createServer(),{ice:bad}),e=>e.message.includes('CAMPUS_ICE_SERVERS')&&!e.message.includes('secret'));
 }
});

test('two separate connections share movement, waves and all three stops, including replay',async t=>{
 const {player}=await setup(t);
 const a=await player('  林 小明  ');
 assert.match(a.code,/^[A-HJ-NP-Z2-9]{8}$/);
 a.send(at('gate-1'));
 const solo=await a.next('state',s=>s.arrived.includes(a.id));
 assert.equal(solo.stage,0);
 assert.equal(solo.players[0].name,'林 小明');
 const b=await player('Ana_2',a.code.toLowerCase());
 assert.notEqual(a.id,b.id);
 assert.equal(a.code,b.code);
 b.send(at('gate-1',{era:2126,moving:true,untrusted:'omit'}));
 const waiting=await a.next('state',s=>s.players[1]?.pose);
 assert.equal(waiting.stage,0);
 assert.deepEqual(waiting.arrived,[a.id]);
 assert.equal(waiting.players[1].pose.moving,true);
 assert.ok(!('untrusted' in waiting.players[1].pose));
 b.send({type:'wave',id:a.id});
 for(const p of [a,b])assert.deepEqual(await p.next('wave'),{type:'wave',id:b.id});
 b.send(at('gate-1'));
 for(const p of [a,b])await p.next('state',s=>s.stage===1);
 b.send({type:'restart'});
 b.send(at('library'));
 const halfway=await a.next('state',s=>s.arrived.includes(b.id));
 assert.equal(halfway.stage,1);
 b.send({type:'pose',pose:null});
 await a.next('state',s=>s.stage===1&&s.players[1]?.pose===null);
 a.send(at('library'));
 b.send(at('library'));
 for(const p of [a,b])await p.next('state',s=>s.stage===2);
 a.send(at('yum-yum'));
 b.send(at('yum-yum'));
 for(const p of [a,b])await p.next('state',s=>s.stage===3);
 b.send({type:'restart'});
 for(const p of [a,b])await p.next('state',s=>s.stage===0&&!s.arrived.length);
});

test('a departure cannot complete a checkpoint, slots are reused, and the last exit closes the room',async t=>{
 const {player,connect}=await setup(t);
 const a=await player('Host'),peers=[];
 for(let i=1;i<6;i++)peers.push(await player('Guest-'+i,a.code));
 const full=await a.next('state',s=>s.players.length===6);
 assert.equal(new Set(full.players.map(p=>p.color)).size,6);
 const extra=await connect();
 extra.send({type:'join',code:a.code,name:'Guest-6'});
 assert.match((await extra.next('error')).message,/full/);
 a.send(at('gate-1'));peers[0].send(at('gate-1'));
 await a.next('state',s=>s.arrived.length===2);
 for(const p of peers.slice(1))await p.close();
 const left=await a.next('state',s=>s.players.length===2&&s.arrived.length===2);
 assert.equal(left.stage,0);
 a.send(at('gate-1')); // A periodic heartbeat, not a new arrival.
 a.send({type:'mic',enabled:true});
 assert.equal((await a.next('state',s=>s.players[0].mic)).stage,0);
 const duplicate=await connect();
 duplicate.send({type:'join',code:a.code,name:'host'});
 assert.match((await duplicate.next('error')).message,/taken/);
 const late=await player('Late',a.code);
 assert.equal((await late.next('state')).players.at(-1).color,2);
 await a.close();
 await peers[0].close();
 await late.close();
 const last=await connect();
 last.send({type:'join',code:a.code,name:'Guest'});
 assert.match((await last.next('error')).message,/not found/);
});

test('room chat uses the real sender, never leaks to other rooms and never replays old messages',async t=>{
 const {player}=await setup(t);
 const a=await player('A'),b=await player('B',a.code),stranger=await player('Other');
 a.send({type:'chat',id:b.id,name:'B',color:1,text:'  你好 👋   '});
 const expected={type:'chat',id:a.id,name:'A',color:0,text:'你好 👋'};
 for(const p of [a,b])assert.deepEqual(await p.next('chat'),expected);
 const third=await player('C',a.code);
 b.send({type:'chat',text:'😀'.repeat(280)});
 assert.equal((await third.next('chat')).text,'😀'.repeat(280));
 await stranger.next('state');
 assert.ok(!stranger.inbox.some(e=>e.type==='chat'));
 for(const text of ['\n','control\u0000','😀'.repeat(281),'  ']){
  b.send({type:'chat',text});
  await b.next('error');
 }
 for(let i=0;i<8;i++)a.send({type:'chat',text:'hello'});
 assert.match((await a.next('error')).message,/wait/);
 assert.equal(a.ws.readyState,WebSocket.OPEN);
});

test('only opted-in peers in the same room can exchange voice offers, answers and ICE',async t=>{
 const {player}=await setup(t);
 const a=await player('A'),b=await player('B',a.code),c=await player('C',a.code),d=await player('D');
 const offer={type:'offer',sdp:'v=0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\n'};
 const answer={...offer,type:'answer'};
 const candidate={candidate:'candidate:1 1 udp 100 laptop.local 5000 typ host',sdpMid:'0',sdpMLineIndex:0,usernameFragment:null};
 for(const p of [a,c,d])p.send({type:'mic',enabled:true});
 const state=await a.next('state',s=>s.players.length===3&&s.players[0].mic&&s.players[2].mic);
 assert.equal(state.players[1].listening,false);
 a.send({type:'signal',to:b.id,description:offer});
 a.send({type:'signal',to:d.id,description:offer});
 a.send({type:'wave'});
 await b.next('wave');
 assert.ok(!b.inbox.some(s=>s.type==='signal'));
 b.send({type:'mic',enabled:false,listening:true});
 await a.next('state',s=>s.players[1]?.listening&&!s.players[1].mic);
 a.send({type:'signal',to:b.id,description:offer});
 assert.deepEqual(await b.next('signal'),{type:'signal',from:a.id,description:offer});
 b.send({type:'signal',to:a.id,description:answer});
 assert.deepEqual(await a.next('signal'),{type:'signal',from:b.id,description:answer});
 a.send({type:'signal',to:b.id,candidate});
 assert.deepEqual(await b.next('signal'),{type:'signal',from:a.id,candidate});
 for(const patch of [{from:c.id,description:offer},{description:offer,candidate},{candidate:{...candidate,extra:1}},{candidate:{candidate:'a\nb'}},{description:{...offer,type:'other'}},{description:{...offer,sdp:'s'.repeat(16385)}}]){
  a.send({type:'signal',to:b.id,...patch});
  await a.next('error');
 }
 b.send({type:'mic',enabled:false});
 await a.next('state',s=>!s.players[1]?.listening);
 b.send({type:'signal',to:a.id,candidate});
 b.send({type:'wave'});
 await a.next('wave');
 for(const p of [a,b,c,d])assert.ok(!p.inbox.some(s=>s.type==='signal'));
});

test('bad nicknames, malformed packets, invalid poses and oversized frames do not enter a room snapshot',async t=>{
 const {player,connect}=await setup(t);
 const a=await player('A');
 for(const name of ['   ','<script>','x'.repeat(17),'---','A\rB']){
  const p=await connect();
  p.send({type:'join',code:a.code,name});
  await p.next('error');
 }
 const invalid=['{',JSON.stringify(at('gate-1',{x:1000})),JSON.stringify(at('library',{yaw:null}))];
 for(const [i,msg] of invalid.entries()){
  const b=await player('Guest-'+i,a.code);
  b.ws.send(msg);
  await b.next('error');
  await once(b.ws,'close');
 }
 const huge=await connect();
 const closed=once(huge.ws,'close');
 huge.ws.send('x'.repeat(22000));
 await closed;
 assert.equal(a.ws.readyState,WebSocket.OPEN);
});

test('shared server keeps report uploads disabled while serving friend rooms',async t=>{
 const packed=page.replace('<head>','<head><meta name="campus-inbox" content="enabled">');
 const host=campusServer(packed,null).listen(0,'127.0.0.1');
 await once(host,'listening');
 t.after(()=>host.close());
 const root='http://127.0.0.1:'+host.address().port;
 const response=await fetch(root);
 const html=await response.text();
 assert.ok(html.includes(friendsMeta));
 assert.doesNotMatch(html,/campus-inbox/);
 assert.match(response.headers.get('permissions-policy'),/microphone=\(self\)/);
 assert.equal((await fetch(root+'/api/corrections',{method:'POST'})).status,404);
});

test('compact and older clients share one room, one precise checkpoint and one roster',async t=>{
 const {player}=await setup(t);
 const a=await player('Dan',undefined,movementProtocol),b=await player('阿明',a.code);
 const initial=await a.next('state',s=>s.players.length===2);
 const pos=at('gate-1',{yaw:Math.PI,moving:true});
 a.send(pos);
 const packet=await a.next('moves');
 assert.equal(packet.moves.length,1);
 assert.equal(packet.moves[0][0],0);
 const next=applyMoves(initial,packet);
 assert.deepEqual(next.arrived,[a.id]);
 assert.equal(next.players[1],initial.players[1]);
 assert.equal(initial.players[0].pose,null);
 const {pose}=next.players[0];
 for(const key of ['x','y','z'])assert.ok(Math.abs(pose[key]-pos.pose[key])<=.0005);
 assert.ok(Math.abs(pose.yaw-pos.pose.yaw)<.000051);
 assert.equal(pose.moving,true);
 const legacy=await b.next('state',s=>s.arrived.includes(a.id));
 assert.deepEqual(legacy.players[0].pose,pos.pose);
 assert.ok(!b.inbox.some(m=>m.type==='moves'));
 assert.ok(Buffer.byteLength(JSON.stringify(packet))<Buffer.byteLength(JSON.stringify(legacy))/2);
 assert.ok(!JSON.stringify(packet).includes('Dan'));
 // Positions are rounded only on the wire. Just outside the six-metre
 // boundary must not complete the stage.
 const gate=at('gate-1');
 b.send(at('gate-1',{x:gate.pose.x+6.00001}));
 const outside=applyMoves(next,await a.next('moves'));
 assert.equal(outside.stage,0);
 assert.deepEqual(outside.arrived,[a.id]);
 b.send(gate);
 const passed=await a.next('state',s=>s.stage===1);
 assert.equal(passed.players.length,2);
 await b.next('state',s=>s.stage===1);
 b.send({type:'pose',pose:null});
 const away=applyMoves(passed,await a.next('moves'));
 assert.equal(away.players[1].pose,null);
 assert.deepEqual(away.arrived,[]);
});

test('an immediate slot change discards queued movement from the departing player',async t=>{
 const {player}=await setup(t);
 const a=await player('A',undefined,movementProtocol),b=await player('B',a.code,movementProtocol);
 await a.next('state',s=>s.players.length===2);
 b.send(at('library'));
 await b.close();
 await a.next('state',s=>s.players.length===1&&s.players[0].id===a.id);
 const c=await player('C',a.code,movementProtocol);
 const fresh=await a.next('state',s=>s.players.some(p=>p.id===c.id));
 assert.equal(fresh.players[1].color,1);
 assert.equal(fresh.players[1].pose,null);
 a.send(at('gate-1'));
 const update=await a.next('moves',m=>m.moves.some(row=>row[0]===0));
 assert.deepEqual(update.moves.map(row=>row[0]),[0]);
 assert.equal(applyMoves(fresh,update).players[1].pose,null);
});

test('rapid voice leave and rejoin are ordered even inside one movement tick',async t=>{
 const {player}=await setup(t);
 const a=await player('A',undefined,movementProtocol),b=await player('B',a.code,movementProtocol);
 await a.next('state',s=>s.players.length===2);
 b.send({type:'mic',enabled:false,listening:true});
 await a.next('state',s=>s.players[1]?.listening);
 b.send({type:'mic',enabled:false,listening:false});
 b.send({type:'mic',enabled:true,listening:true});
 for(const active of [false,true]){
  const state=await a.next('state',s=>s.players.length===2);
  assert.equal(state.players[1].listening,active);
  assert.equal(state.players[1].mic,active);
 }
});

test('an overloaded connection resumes at the last stop even without new motion',async t=>{
 const {player}=await setup(t);
 const a=await player('A',undefined,movementProtocol),b=await player('B',a.code,movementProtocol);
 await a.next('state',s=>s.players.length===2);
 await b.next('state',s=>s.players.length===2);
 // Simulate congestion only on the server side of A. B should still get
 // a normal motion update. WebSocket.send itself is never mocked.
 const buffered=Object.getOwnPropertyDescriptor(WebSocket.prototype,'bufferedAmount');
 let congested=true;
 t.mock.getter(WebSocket.prototype,'bufferedAmount',function(){
  if(congested&&this._socket?.remotePort===a.ws._socket.localPort)return 20*1024;
  return buffered.get.call(this);
 });
 b.send(at('library'));
 await b.next('moves');
 congested=false;
 const catchup=await a.next('state',s=>s.players[1]?.pose!=null);
 assert.deepEqual(catchup.players[1].pose,at('library').pose);
 assert.ok(!a.inbox.some(m=>m.type==='moves'));
});

async function phone(connect,name,code){
 const c=await connect();
 c.send({type:code?'join':'create',name,code,sync:movementProtocol,reconnect:true,audio:audioProtocol});
 return Object.assign(c,await c.next('welcome'));
}
async function resume(connect,{code,ticket}){
 const c=await connect();
 c.send({type:'resume',code,ticket,sync:movementProtocol});
 return Object.assign(c,await c.next('welcome'));
}

test('a full party holds the disconnected slot, mutes it and resumes the same walk without replay',async t=>{
 const {connect,player}=await setup(t);
 const a=await phone(connect,'Ali'),b=await phone(connect,'小明',a.code);
 assert.ok(a.ticket&&b.ticket&&a.ticket!==b.ticket);
 const rest=await Promise.all(['C','D','E','F'].map(name=>player(name,a.code)));
 const full=await a.next('state',s=>s.players.length===6);
 assert.ok(!JSON.stringify(full).includes(b.ticket));
 for(const p of [a,b,...rest])p.send(at('gate-1'));
 await a.next('state',s=>s.stage===1);
 b.send({type:'mic',enabled:true});
 await a.next('state',s=>s.players[1]?.mic);
 b.ws.terminate();
 const waiting=await a.next('state',s=>s.players[1]?.reconnecting);
 assert.equal(waiting.players.length,6);
 assert.deepEqual(waiting.players[1],{id:b.id,name:'小明',color:1,mic:false,listening:false,pose:null,reconnecting:true});
 const extra=await connect();
 extra.send({type:'join',code:a.code,name:'Other'});
 assert.match((await extra.next('error')).message,/full/);
 for(const p of [a,...rest])p.send(at('library'));
 await a.next('moves',m=>m.arrived.length===5);
 a.send({type:'chat',text:'Only for those connected'});
 await a.next('chat');
 const back=await resume(connect,b);
 assert.equal(back.id,b.id);
 const state=await back.next('state');
 assert.equal(state.stage,1);
 assert.equal(state.players.length,6);
 assert.equal(state.players[1].color,1);
 assert.equal(state.players[1].mic,false);
 assert.equal(state.players[1].listening,false);
 assert.ok(!state.players[1].reconnecting);
 assert.ok(!back.inbox.some(m=>m.type==='chat'));
 back.send(at('library'));
 await a.next('state',s=>s.stage===2);
 back.send({type:'chat',text:'Back!'});
 assert.equal((await a.next('chat')).id,b.id);
});

test('resume keeps the ticket private and rejects a nickname, a public ID, a foreign ticket and a ticket after leave',async t=>{
 const {connect,player}=await setup(t);
 const a=await phone(connect,'Phone');
 const b=await player('Other',a.code),stranger=await phone(connect,'Someone');
 assert.equal(b.ticket,undefined);
 const secret=a.ticket;
 const known=await b.next('state',s=>s.players.length===2);
 assert.ok(!JSON.stringify(known).includes(secret));
 a.ws.close(4000);
 await b.next('state',s=>s.players.some(p=>p.reconnecting));
 const fake=await connect();
 fake.send({type:'join',code:a.code,name:'phone'});
 assert.match((await fake.next('error')).message,/taken/);
 for(const ticket of [undefined,null,{},a.id,stranger.ticket]){
  const c=await connect();
  c.send({type:'resume',code:a.code,ticket,name:'Phone'});
  assert.match((await c.next('error')).message,/restore/);
 }
 const back=await resume(connect,a);
 await back.close();
 await b.next('state',s=>s.players.length===1);
 const late=await connect();
 late.send({type:'resume',code:a.code,ticket:secret});
 assert.match((await late.next('error')).message,/restore/);
});

test('a phone can replace a live socket, keeping its identity and chat cooldown without duplicate players',async t=>{
 const {connect,player}=await setup(t);
 const a=await phone(connect,'Phone'),b=await player('Friend',a.code);
 for(let i=0;i<5;i++)a.send({type:'chat',text:'Message '+i});
 await b.next('chat',m=>m.text==='Message 4');
 const oldClosed=once(a.ws,'close');
 const fresh=await resume(connect,a);
 assert.equal((await oldClosed)[0],4001);
 assert.equal(fresh.id,a.id);
 const state=await fresh.next('state');
 assert.deepEqual(state.players.map(p=>p.id),[a.id,b.id]);
 fresh.send({type:'chat',text:'Too soon'});
 assert.match((await fresh.next('error')).message,/wait/);
 fresh.send({type:'ping'});await fresh.next('pong');
 fresh.send(at('gate-1'));
 await b.next('state',s=>s.players[0]?.pose!=null);
});

test('after a short interruption the last player can return, then the empty reservation expires',async t=>{
 const {connect}=await setup(t,{resumeMs:300});
 const a=await phone(connect,'Phone');
 a.ws.terminate();await once(a.ws,'close');
 const restored=await resume(connect,a);
 assert.equal(restored.id,a.id);
 restored.ws.terminate();await once(restored.ws,'close');
 await new Promise(resolve=>setTimeout(resolve,500));
 const late=await connect();
 late.send({type:'resume',code:a.code,ticket:a.ticket});
 assert.match((await late.next('error')).message,/restore/);
 const other=await connect();
 other.send({type:'join',code:a.code,name:'Next'});
 assert.match((await other.next('error')).message,/not found/);
});

const serverMic={type:'mic',listening:true,enabled:true,relay:true};
const heard=(p,slot)=>p.next('state',s=>s.players[slot]?.relay);

test('server audio needs two opt-ins, stamps the sender and stays separate from WebRTC and other rooms',async t=>{
 const {connect,player}=await setup(t);
 const a=await phone(connect,'A'),b=await phone(connect,'B',a.code);
 const direct=await player('D',a.code),quiet=await phone(connect,'Q',a.code),other=await phone(connect,'C');
 assert.equal(a.audio,audioProtocol);assert.equal(direct.audio,undefined);
 direct.send(serverMic);
 assert.match((await direct.next('error')).message,/voice settings/);
 direct.send({type:'mic',enabled:true});
 await a.next('state',s=>s.players[2]?.mic);
 a.send(serverMic);b.send({...serverMic,enabled:false});other.send(serverMic);
 await a.next('state',s=>s.players[0]?.relay&&s.players[1]?.relay);
 await heard(other,0);
 const frame=Buffer.alloc(audioBytes,93);frame[0]=5;
 a.ws.send(frame);
 const packet=(await b.next('audio')).data;
 assert.equal(packet[0],0);
 assert.deepEqual(packet.subarray(1),frame.subarray(1));
 const description={type:'offer',sdp:'v=0\r\n'};
 a.send({type:'signal',to:direct.id,description});
 direct.send({type:'signal',to:a.id,description});
 direct.send({type:'wave'});
 for(const p of [a,b,direct,quiet])await p.next('wave');
 other.send({type:'wave'});await other.next('wave');
 for(const p of [a,b,direct,quiet,other])assert.ok(!p.inbox.some(m=>m.type==='audio'||m.type==='signal'));
 b.send({type:'mic',enabled:false});
 await a.next('state',s=>s.players[0]?.relay&&s.players[1]&&!s.players[1].listening&&s.players[2]?.mic);
 a.ws.send(frame);
 a.send({type:'chat',text:'after leaving'});
 await b.next('chat');
 assert.ok(!b.inbox.some(m=>m.type==='audio'));
});

test('listen-only, direct and malformed audio are never accepted as server voice',async t=>{
 const {connect}=await setup(t);
 const a=await phone(connect,'A');
 a.send(serverMic);await heard(a,0);
 for(const [i,settings] of [null,{...serverMic,enabled:false},{type:'mic',enabled:true},serverMic].entries()){
  const b=await phone(connect,'B'+i,a.code);
  if(settings)b.send(settings);
  b.ws.send(Buffer.alloc(audioBytes+(i===3?1:0)));
  assert.match((await b.next('error')).message,/audio packet/);
 }
 assert.ok(!a.inbox.some(m=>m.type==='audio'));
});

test('server audio needs fresh consent after a network change',async t=>{
 const {connect}=await setup(t);
 const a=await phone(connect,'A'),b=await phone(connect,'B',a.code);
 a.send(serverMic);b.send(serverMic);
 await a.next('state',s=>s.players[0]?.relay&&s.players[1]?.relay);
 b.ws.close(4000);
 const offline=await a.next('state',s=>s.players[1]?.reconnecting);
 assert.equal(offline.players[1].relay,undefined);
 const back=await resume(connect,b);
 const fresh=(await back.next('state')).players[1];
 assert.ok(!fresh.mic&&!fresh.listening&&!fresh.relay);
 a.ws.send(Buffer.alloc(audioBytes));
 a.send({type:'wave'});await back.next('wave');
 assert.ok(!back.inbox.some(m=>m.type==='audio'));
});

test('an audio burst drops late speech without evicting the mobile player or losing text',async t=>{
 const {connect}=await setup(t);
 const a=await phone(connect,'A'),b=await phone(connect,'B',a.code);
 a.send(serverMic);b.send({...serverMic,enabled:false});
 await a.next('state',s=>s.players[0]?.relay&&s.players[1]?.relay);
 for(let i=0;i<28;i++)a.ws.send(Buffer.alloc(audioBytes,83));
 a.send({type:'chat',text:'Still here'});
 await b.next('chat',m=>m.text==='Still here');
 const packets=b.inbox.filter(m=>m.type==='audio').length;
 assert.ok(packets>0&&packets<28);
 assert.equal(a.ws.readyState,WebSocket.OPEN);
});

async function enterPublic(connect,name=''){
 const c=await connect();
 c.send({type:'public',name,sync:movementProtocol,reconnect:true,audio:audioProtocol});
 return Object.assign(c,await c.next('welcome'));
}

test('one tap pairs guests at the public campus, fills six slots and keeps private parties separate',async t=>{
 const {connect,player}=await setup(t,{ice:JSON.stringify([{urls:'turn:relay.example.org'}])});
 const friends=await player('Friends');
 const a=await enterPublic(connect),b=await enterPublic(connect);
 assert.equal(a.code,undefined);
 assert.equal(a.iceServers,undefined);
 assert.equal(a.campus,1);
 assert.equal(b.campus,a.campus);
 const initial=await a.next('state',m=>m.players.length===2);
 assert.deepEqual(initial.players.map(p=>p.name),['Guest','Guest 2']);
 assert.ok(initial.players.every(p=>!p.listening&&!p.mic));
 const group=await Promise.all(['Ann','ann','林小明','Eve'].map(name=>enterPublic(connect,name)));
 const full=await a.next('state',m=>m.players.length===6);
 assert.equal(new Set(full.players.map(p=>p.name.toLowerCase())).size,6);
 const seventh=await enterPublic(connect,'New');
 assert.notEqual(seventh.campus,a.campus);
 assert.equal((await seventh.next('state')).players.length,1);
 for(const c of [a,b,...group])c.send(at('gate-1'));
 await a.next('moves');
 a.send({type:'chat',text:'Gate'});
 await b.next('chat');
 for(const p of [friends,seventh]){
  p.send({type:'wave'});await p.next('wave');
  assert.ok(!p.inbox.some(m=>m.type==='chat'||m.type==='moves'||m.stage>0||m.players?.length>1));
 }
 await b.close();
 await a.next('state',m=>m.players.length===5&&!m.players.some(p=>p.id===b.id));
 assert.equal((await enterPublic(connect,'Fresh')).campus,a.campus);
});

test('public rooms require server voice and retain personal mute after reconnect',async t=>{
 const {connect}=await setup(t);
 const a=await enterPublic(connect,'A'),b=await enterPublic(connect,'B'),c=await enterPublic(connect,'C');
 b.send({type:'mic',enabled:true});
 assert.match((await b.next('error')).message,/server audio/);
 b.send({type:'signal',to:a.id,description:{type:'offer',sdp:'v=0'}});
 assert.match((await b.next('error')).message,/disabled/);
 a.send(serverMic);b.send(serverMic);c.send({...serverMic,enabled:false});
 await a.next('state',s=>s.players.length===3&&s.players.every(p=>p.relay));
 a.send({type:'mute',enabled:true,id:b.id});a.send({type:'ping'});await a.next('pong');
 b.send({type:'chat',text:'hello'});b.ws.send(Buffer.alloc(audioBytes,45));b.send({type:'wave'});
 for(const type of ['chat','audio','wave'])await c.next(type);
 c.send({type:'chat',text:'other'});await a.next('chat',m=>m.id===c.id);
 assert.ok(!a.inbox.some(m=>m.type==='chat'||m.type==='audio'||m.type==='wave'||m.type==='signal'));
 a.ws.close(4000);await b.next('state',m=>m.players[0].reconnecting);
 const back=await connect();
 back.send({type:'resume',campus:a.campus,ticket:a.ticket,audio:audioProtocol});
 const welcome=await back.next('welcome');
 assert.equal(welcome.campus,a.campus);
 assert.equal(welcome.id,a.id);
 assert.deepEqual(welcome.muted,[b.id]);
 assert.ok(!(await back.next('state')).players[0].listening);
 back.send({type:'mute',id:b.id,enabled:false});back.send({type:'ping'});await back.next('pong');
 b.send({type:'chat',text:'unmuted'});
 assert.equal((await back.next('chat')).text,'unmuted');
});

test('numbered lobby shows empty and occupied slots, rejects full rooms and hides private names',async t=>{
 const {root,connect,player}=await setup(t);
 const lobby=async()=> (await fetch(root+'/api/friends/online?rooms=1')).json();
 const empty=await lobby();
 assert.equal(empty.rooms.length,8);
 assert.ok(empty.rooms.every(r=>!r.full&&r.count===0));
 await player('Hidden');
 const enter=async campus=>{
  const p=await connect();p.send({type:'public',campus});return p;
 };
 const guests=[];
 for(let i=0;i<6;i++){
  const guest=await enter(7);guests.push(guest);
  assert.equal((await guest.next('welcome')).campus,7);
  const data=await lobby();
  assert.deepEqual(data.rooms[6],{id:7,count:i+1,full:i===5});
  assert.equal(data.online,i+1);
  assert.ok(!JSON.stringify(data).includes('Hidden'));
 }
 for(const bad of [7,0,-1,1.5,101,'1']){
  const guest=await enter(bad);
  assert.match((await guest.next('error')).message,/unavailable/);
 }
 await guests[0].close();
 assert.deepEqual((await lobby()).rooms[6],{id:7,count:5,full:false});
});

test('room members see avatar choices and invalid choices fall back to Auto',async t=>{
 const {connect}=await setup(t);
 const host=await connect();
 host.send({type:'create',name:'Host',avatar:'female'});
 const {code}=await host.next('welcome');
 for(const avatar of ['male','yuri','other']){
  const guest=await connect();
  guest.send({type:'join',code,name:avatar,avatar});
  await guest.next('welcome');
 }
 const {players}=await host.next('state',s=>s.players.length===4);
 assert.deepEqual(players.map(p=>p.avatar),['female','male','yuri',undefined]);
});
