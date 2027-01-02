import {WebSocket} from 'ws';
import {audioProtocol,audioBytes} from '../src/friends/relay.mjs';
import assert from 'node:assert/strict';
const origin=process.argv[2]||'http://127.0.0.1:8794';
const url=origin.replace(/^http/,'ws')+'/api/friends';
const peers=[];
const count=async()=> (await (await fetch(origin+'/api/friends/online')).json()).online;
const sleep=n=>new Promise(r=>setTimeout(r,n));
async function join(type,name,code){
 const ws=new WebSocket(url,{origin});
 peers.push(ws);
 const log=[];
 ws.on('error',err=>console.error(err.message));
 ws.on('message',(data,binary)=>log.push(binary?data:JSON.parse(data)));
 const send=data=>ws.send(JSON.stringify(data));
 ws.on('open',()=>send({type,name,code,audio:audioProtocol}));
 async function wait(fn){
  for(let i=0;i<100;i++){if(log.some(fn))return log.find(fn);await sleep(50);}
  throw Error('Timeout '+JSON.stringify(log.map(m=>m.type)));
 }
 const welcome=await wait(m=>m.type==='welcome');
 return {send,wait,log,welcome,ws};
}
try{
 const baseline=await count();
 if(!baseline){
 const a=await join('public','Guest'),b=await join('public','Guest');
 assert.equal(a.welcome.campus,b.welcome.campus);
 assert.equal(await count(),2);
 await a.wait(m=>m.players?.length===2);
 console.log('public matching + count OK');
 }
 const c=await join('create','One'),d=await join('join','Two',c.welcome.code);
 c.send({type:'chat',text:'hello'});
 await d.wait(m=>m.text==='hello');
 d.send({type:'pose',pose:{x:1,y:2,z:3,yaw:0,moving:true,era:2026}});
 await c.wait(m=>m.players?.some(p=>p.pose?.x===1));
 assert.equal(await count(),baseline||2);
 c.send({type:'mic',enabled:true,listening:true,relay:true});
 d.send({type:'mic',enabled:false,listening:true,relay:true});
 await c.wait(m=>m.players?.length===2&&m.players.every(p=>p.relay));
 c.ws.send(new Uint8Array(audioBytes).fill(21));
 await d.wait(m=>m.length===audioBytes&&m[0]===0&&m[1]===21);
 console.log('synthetic voice relay OK');
 console.log('private room, chat, movement and count isolation OK');
}finally{for(const ws of peers)ws.close(1000);}
