// Run against your own deployment. Uses one disposable room, no mic, no browser.
// node scripts/qa/friends-https.mjs https://your-campus-host
import {once} from 'node:events';
import {globalAgent} from 'node:https';
import assert from 'node:assert/strict';
import {WebSocket} from 'ws';
import {movementProtocol} from '../../src/friends/moves.mjs';
import {graph} from '../../src/overview/path-data.mjs';

const root=new URL(process.argv[2]);
assert.ok(root.protocol==='https:'&&root.href===root.origin+'/','Expected an HTTPS origin');
const origin=root.origin;
const socketUrl=origin.replace('https:','wss:')+'/api/friends';
const sockets=[];
async function connect(hello){
 const ws=new WebSocket(socketUrl,{origin,agent:globalAgent,handshakeTimeout:25_000,maxPayload:64*1024});
 const inbox=[];
 sockets.push(ws);
 ws.on('message',data=>inbox.push(JSON.parse(data)));
 const send=msg=>ws.send(JSON.stringify(msg));
 async function next(type,match=()=>true){
  const signal=AbortSignal.timeout(20_000);
  for(;;){
   if(inbox.some(m=>m.type==='error'))throw Error('Server rejected a test action');
   const i=inbox.findIndex(m=>m.type===type&&match(m));
   if(i>=0)return inbox.splice(i,1)[0];
   if(ws.readyState!==WebSocket.OPEN)throw Error('Disconnected waiting for '+type);
   await once(ws,'message',{signal});
  }
 }
 await once(ws,'open');
 send({...hello,sync:movementProtocol,reconnect:true});
 return {send,next,ws,...await next('welcome')};
}

async function close(ws,code=1000){
 if(ws.readyState===WebSocket.CLOSED)return;
 const closing=once(ws,'close',{signal:AbortSignal.timeout(10_000)});
 ws.close(code);await closing;
}

try{
 const health=await fetch(origin+'/healthz',{redirect:'error',signal:AbortSignal.timeout(110_000)});
 assert.equal(health.status,200);
 assert.deepEqual(await health.json(),{ok:true});
 const page=await fetch(root,{method:'HEAD',redirect:'error',signal:AbortSignal.timeout(30_000)});
 assert.equal(page.status,200);
 assert.match(page.headers.get('permissions-policy')||'',/microphone=\(self\)/);
 const model=page.headers.get('link')?.match(/^<(\/campus-assets\/student-[\w-]+\.glb)>/i);
 assert.ok(model,'Hosted student model missing from Link header');
 const asset=await fetch(origin+model[1],{method:'HEAD',redirect:'error',signal:AbortSignal.timeout(30_000)});
 assert.equal(asset.status,200);
 assert.match(asset.headers.get('content-type')||'',/model\/gltf-binary/);
 console.log('HTTPS health, game, microphone policy and student model passed');
 const a=await connect({type:'create',name:'Campus QA'});
 let b=await connect({type:'join',code:a.code,name:'Visitor QA'});
 await a.next('state',m=>m.players.length===2);
 const [x,z]=graph.rows[graph.stops['gate-1']];
 const gate={type:'pose',pose:{x,y:0,z,yaw:0,era:2026,moving:false}};
 a.send(gate);
 await b.next('moves',m=>m.arrived.length===1);
 b.send(gate);
 for(const peer of [a,b])await peer.next('state',m=>m.stage===1);
 a.send({type:'chat',text:'Meet at the Library'});
 await b.next('chat',m=>m.id===a.id&&m.text==='Meet at the Library');
 console.log('WSS room, movement, shared checkpoint and chat passed');
 if(!b.ticket)throw Error('This deployment does not offer reconnect tickets');
 const id=b.id;
 await close(b.ws,4000);
 await a.next('state',m=>m.players.some(p=>p.id===id&&p.reconnecting));
 b=await connect({type:'resume',code:a.code,ticket:b.ticket});
 assert.equal(b.id,id);
 const fresh=await b.next('state');
 assert.equal(fresh.stage,1);
 assert.equal(fresh.players.length,2);
 assert.ok(fresh.players.every(p=>!p.mic&&!p.listening));
 b.send({type:'chat',text:'Reconnected'});
 await a.next('chat',m=>m.id===b.id&&m.text==='Reconnected');
 await close(b.ws);
 await a.next('state',m=>m.players.length===1);
 await close(a.ws);
 console.log('Same identity, checkpoint, mic off, return chat and leave passed');
}finally{
 for(const ws of sockets)if(ws.readyState!==WebSocket.CLOSED)ws.terminate();
}
