import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createServer} from 'node:http';
import {createHmac} from 'node:crypto';
import {WebSocket} from 'ws';
import {campusServer} from '../scripts/serve-campus.mjs';
import {attachFriendRooms,friendsMeta} from '../scripts/friend-rooms.mjs';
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
  ws.on('message',data=>inbox.push(JSON.parse(data.toString())));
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
 async function player(name,code){
  const p=await connect();
  p.send({type:code?'join':'create',code,name});
  return Object.assign(p,await p.next('welcome'));
 }
 return {root,connect,player};
}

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
 await a.next('state',s=>s.players[1].pose===null);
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
