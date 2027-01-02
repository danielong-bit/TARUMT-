import {notices} from './notices.mjs';
import { DurableObject } from 'cloudflare:workers';
import { roomDirectory } from '../scripts/room-directory.mjs';

// Adapt Worker events to the same bounded wire protocol as the Node host.
function transport(socket){
 const events=new Map();
 let closed=false;
 const finish=code=>{
  if(closed)return;
  closed=true;
  events.get('close')?.(code);
  try{socket.close(code===1006?1011:code);}catch{}
 };
 const peer={
  get readyState(){return closed?3:socket.readyState;},
  get bufferedAmount(){return socket.bufferedAmount??0;},
  on(event,callback){events.set(event,callback);},
  send(data){try{socket.send(data);}catch{queueMicrotask(()=>finish(1006));}},
  close(code=1000){socket.close(code);},
  terminate(){finish(1006);}
 };
 socket.addEventListener('close',event=>finish(event.code));
 socket.addEventListener('error',()=>finish(1006));
 socket.addEventListener('message',({data})=>{
  if(closed)return;
  const binary=typeof data!=='string';
  if((binary?data.byteLength:new TextEncoder().encode(data).length)>20480)return finish(1009);
  events.get('message')(binary?new Uint8Array(data):data,binary);
 });
 return peer;
}

// One matchmaking pool per site. The first message chooses public, private
// or resume. Membership, invites, chat and voice are intentionally ephemeral.
export class CampusRooms extends DurableObject {
 directory=roomDirectory();
 timer=null;
 fetch(request){
  if(new URL(request.url).pathname==='/api/notices')return notices(request,this.ctx.storage);
  if(new URL(request.url).pathname==='/api/friends/online'){
   return Response.json(new URL(request.url).searchParams.has('rooms')?this.directory.lobby():{online:this.directory.stop.publicCount()},{headers:{'Cache-Control':'no-store'}});
  }
  if(request.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response(null,{status:426});
  if(this.directory.full())return new Response('Busy',{status:503});
  const [client,server]=Object.values(new WebSocketPair());
  server.accept();
  this.directory.connect(transport(server));
  this.timer??=setInterval(()=>{
   this.directory.sweep();
   if(this.directory.empty()){clearInterval(this.timer);this.timer=null;}
  },15000);
  return new Response(null,{status:101,webSocket:client});
 }
}
export default {fetch(){return new Response(null,{status:404});}};
