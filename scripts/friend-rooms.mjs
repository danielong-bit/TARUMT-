import {WebSocketServer} from 'ws';
import {roomDirectory} from './room-directory.mjs';
export {friendsMeta} from './room-directory.mjs';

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

export function attachFriendRooms(server,{
 shared=false,origin=process.env.CAMPUS_PUBLIC_ORIGIN,resumeMs=30_000,
 ice=process.env.CAMPUS_ICE_SERVERS,turnSecret=process.env.CAMPUS_TURN_SECRET
}={}){
 const publicOrigin=origin&&new URL(origin).origin;
 if(publicOrigin&&!/^https?:\/\//.test(publicOrigin))throw Error('CAMPUS_PUBLIC_ORIGIN must be an HTTP(S) origin.');
 const directory=roomDirectory({ice,turnSecret,resumeMs});
 const wss=new WebSocketServer({noServer:true,clientTracking:false,maxPayload:20*1024,maxFragments:16,
  maxBufferedChunks:64,closeTimeout:3000,perMessageDeflate:false});

 function upgrade(req,socket,head){
  // A development server also owns Vite's HMR upgrade listener.
  if(req.url!=='/api/friends'){
   if(!shared)socket.destroy();
   return;
  }
  if(!allowed(req,publicOrigin))return socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
  // Leave a little handshake capacity for a phone replacing a stale socket.
  if(directory.full())return socket.end('HTTP/1.1 503 Busy\r\nConnection: close\r\n\r\n');
  wss.handleUpgrade(req,socket,head,directory.connect);
 }
 server.on('upgrade',upgrade);
 const heartbeat=setInterval(directory.sweep,15_000);
 heartbeat.unref();
 function stop(){
  clearInterval(heartbeat);
  server.off("upgrade",upgrade);
  directory.stop();
  wss.close();
 }
 server.once("close",stop);
 stop.lobby=directory.lobby;
 stop.publicCount=directory.stop.publicCount;
 return stop;
}
