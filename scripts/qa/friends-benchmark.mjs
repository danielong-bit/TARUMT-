// A bounded, loopback-only comparison. Count actual HTTP bodies and WebSocket
// application payloads, excluding transport headers, retries and voice media.
import {once} from 'node:events';
import {get} from 'node:http';
import {setTimeout as delay} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {WebSocket} from 'ws';
import {releaseServer} from '../serve-campus.mjs';
import {movementProtocol,applyMoves} from '../../src/friends/moves.mjs';

// Use the configured 100-room limit only when explicitly requested.
const roomCount=process.argv.includes('--capacity')?100:10,partySize=6,steps=24;
const sync=process.argv.includes('--legacy')?undefined:movementProtocol;
// The benchmark only ever starts its own localhost server.
delete process.env.CAMPUS_PUBLIC_ORIGIN;
delete process.env.CAMPUS_TURN_SECRET;
process.env.CAMPUS_ICE_SERVERS='[]';
const server=(await releaseServer(null)).listen(0,'127.0.0.1');
await once(server,'listening');
const origin='http://127.0.0.1:'+server.address().port;
const clients=[];

function download(path,tag){
 return new Promise((resolve,reject)=>{
  const headers={'Accept-Encoding':'gzip'};
  if(tag)headers['If-None-Match']=tag;
  get(origin+path,{headers},response=>{
   let bytes=0;
   response.on('data',chunk=>{bytes+=chunk.length;});
   response.on('end',()=>resolve({status:response.statusCode,bytes,tag:response.headers.etag,link:response.headers.link}));
   response.on('error',reject);
  }).on('error',reject);
 });
}
async function until(ready){
 const start=performance.now();
 while(!ready()){
  if(performance.now()-start>10000)throw Error('Room data did not converge');
  await delay(2);
 }
}

async function join(group,n,code){
 const ws=new WebSocket(origin.replace('http:','ws:')+'/api/friends',{origin});
 const client={ws,group,n,bytes:0,frames:0};
 clients.push(client);
 ws.on('message',buf=>{
  const msg=JSON.parse(buf);
  if(msg.type==='welcome'){client.code=msg.code;return;}
  if(msg.type==='error')throw Error(msg.message);
  if(msg.type==='state')client.state=msg;
  else if(msg.type==='moves')client.state=applyMoves(client.state,msg);
  else return;
  client.bytes+=buf.length;client.frames++;
 });
 await once(ws,'open');
 ws.send(JSON.stringify({type:code?'join':'create',code,name:'Student '+n,sync}));
 await until(()=>client.code);
 return client;
}
async function room(group){
 const host=await join(group,0);
 await Promise.all(Array.from({length:partySize-1},(_,i)=>join(group,i+1,host.code)));
}
// Give each room a distinct path so cross-room updates fail the check.
const xAt=(group,n,tick)=>100+group*4+n*.25+tick*.125;
async function step(tick,movers){
 for(const {ws,n,group} of clients){
  if(n>=movers)continue;
  ws.send(JSON.stringify({type:'pose',pose:{x:xAt(group,n,tick),y:1.7823456,z:140.91234567-n,
   yaw:Math.sin(tick+n),moving:true,era:2026}}));
 }
 await until(()=>clients.every(c=>c.ws.readyState===WebSocket.OPEN&&c.state.players.length===partySize&&c.state.players.every(p=>{
  const n=Number(p.name.split(' ')[1]);
  return p.pose?.x===xAt(c.group,n,n<movers?tick:0);
 })));
}
async function sample(movers){
 for(const c of clients)c.bytes=c.frames=0;
 const elapsed=[];
 for(let tick=1;tick<=steps;tick++){
  const start=performance.now();
  await step(tick,movers);
  const ms=performance.now()-start;
  elapsed.push(ms);
  await delay(Math.max(0,125-ms));
 }
 elapsed.sort((a,b)=>a-b);
 return {moversPerRoom:movers,frames:clients.reduce((a,c)=>a+c.frames,0),
  bytes:clients.reduce((a,c)=>a+c.bytes,0),p95AllClientsMs:Math.round(elapsed[Math.ceil(.95*steps)-1])};
}

try{
 const first=await download('/'),repeat=await download('/',first.tag);
 const path=first.link?.match(/^<(\/campus-assets\/student-[A-Za-z0-9_-]+\.glb)>/)?.[1];
 const model=path?await download(path):null;
 const cached=path?await download(path,model.tag):null;
 assert.equal(first.status,200);
 assert.equal(repeat.status,304);
 if(model){assert.equal(model.status,200);assert.equal(cached.status,304);}
 const start=performance.now();
 await Promise.all(Array.from({length:roomCount},(_,i)=>room(i)));
 await until(()=>clients.every(c=>c.state?.players.length===partySize));
 const roomsReadyMs=Math.round(performance.now()-start);
 await step(0,partySize);
 const one=await sample(1),all=await sample(partySize);
 console.log(JSON.stringify({roomCount,clients:clients.length,steps,firstBody:first.bytes+(model?.bytes??0),
  pageBody:first.bytes,modelBody:model?.bytes??0,repeatBody:repeat.bytes+(cached?.bytes??0),repeatStatus:repeat.status,roomsReadyMs,samples:[one,all]},null,2));
}finally{
 server.shutdown();
 for(const c of clients)c.ws.terminate();
}
