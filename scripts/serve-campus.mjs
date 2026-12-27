// Packed game and opt-in friend rooms. Reports
// are write-only over HTTP and never stored under play/ or in the Git tree.
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {homedir} from 'node:os';
import {join,resolve} from 'node:path';
import {gzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {attachFriendRooms,friendsMeta} from './friend-rooms.mjs';
import {validReport} from '../src/overview/reports.mjs';

const maxBytes=7500000;
export function campusServer(page,directory){
 // Some checked-in releases already advertise the owner's upload endpoint.
 // Strip that marker as well as disabling the route on a shared server.
 const inbox=directory===null?'':'<meta name="campus-inbox" content="enabled">';
 page=page.replace(/<meta name="campus-inbox"[^>]*>/g,'');
 const html=Buffer.from(page.replace('<head>','<head>'+friendsMeta+inbox));
 const zipped=gzipSync(html,{level:4});
 const server=createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Permissions-Policy','microphone=(self), camera=()');
  res.setHeader('Referrer-Policy','same-origin');
  const path=req.url.split('?')[0];
  if(['GET','HEAD'].includes(req.method)&&['/','/index.html','/play/','/play/index.html'].includes(path)){
   const gzip=/\bgzip\b/.test(req.headers['accept-encoding']);
   const body=gzip?zipped:html;
   res.setHeader('Content-Type','text/html; charset=utf-8');
   if(gzip)res.setHeader('Content-Encoding','gzip');
   res.setHeader('Vary','Accept-Encoding');
   res.setHeader('Content-Length',body.length);
   return res.end(req.method==='HEAD'?undefined:body);
  }
  const reply=(code,received=false)=>res.writeHead(code,{'Content-Type':'application/json'}).end(JSON.stringify({received}));
  if(directory===null||path!=='/api/corrections'||req.method!=='POST')return reply(404);
  if(req.headers['sec-fetch-site']==='cross-site')return reply(403);
  if(req.headers['content-type']?.split(';')[0]!=='application/json')return reply(415);
  if(Number(req.headers['content-length'])>maxBytes)return reply(413);
  let report;
  try{
   const chunks=[];let bytes=0;
   for await(const chunk of req){
    bytes+=chunk.length;
    if(bytes>maxBytes)return reply(413);
    chunks.push(chunk);
   }
   report=JSON.parse(Buffer.concat(chunks).toString('utf8'));
   if(!validReport(report))return reply(400);
  }catch{return reply(400);}
  try{
   await mkdir(directory,{recursive:true,mode:0o700});
   await writeFile(join(directory,randomUUID()+'.json'),JSON.stringify(report),{flag:'wx',mode:0o600});
   return reply(201,true);
  }catch{return reply(500);}
 });
 attachFriendRooms(server);
 return server;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const {values}=parseArgs({options:{'no-inbox':{type:'boolean'},inbox:{type:'string'},host:{type:'string',default:process.env.HOST||'127.0.0.1'},port:{type:'string',default:process.env.PORT||'3000'}}});
 const directory=values['no-inbox']?null:resolve(values.inbox||process.env.CAMPUS_INBOX||join(homedir(),'.tarumt','corrections'));
 const page=await readFile(new URL('../play/index.html',import.meta.url),'utf8');
 campusServer(page,directory).listen(Number(values.port),values.host,()=>{
  console.log('TAR UMT · http://'+values.host+':'+values.port+(directory?' · Inbox '+directory:' · Local reports only'));
 });
}
