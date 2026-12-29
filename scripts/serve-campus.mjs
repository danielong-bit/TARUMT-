// Packed game and opt-in friend rooms. Reports
// are write-only over HTTP and never stored under play/ or in the Git tree.
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash,randomUUID} from 'node:crypto';
import {homedir} from 'node:os';
import {join,resolve} from 'node:path';
import {gzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {attachFriendRooms,friendsMeta} from './friend-rooms.mjs';
import {validReport} from '../src/overview/reports.mjs';

const maxBytes=7500000;
// Choose once per request between two pre-computed representations.
// An explicit gzip;q=0 takes precedence over a wildcard.
function encoding(header=''){
 const values=new Map();
 for(const item of header.toLowerCase().split(',')){
  const [name,param]=item.trim().split(/\s*;\s*/);
  if(!['gzip','identity','*'].includes(name))continue;
  const q=param===undefined?1:Number(param.replace(/^q=/,''));
  values.set(name,q>=0&&q<=1?q:0);
 }
 const gzip=values.get('gzip')??values.get('*')??0;
 const identity=values.get('identity')??(values.get('*')===0?0:1);
 if(gzip&&(gzip>=identity||!values.has('identity')))return 'gzip';
 return identity?'identity':null;
}

// The shared host can cache the student model across unrelated HTML builds.
// Only substitute the exact compiled source bytes. Old releases, local owner
// exports and the downloadable game always work with the embedded model.
export async function releaseServer(directory){
 const page=await readFile(new URL('../play/index.html',import.meta.url),'utf8');
 let student;
 if(directory===null){
  try{student=await readFile(new URL('../src/assets/student-yuri.glb',import.meta.url));}
  catch(error){if(error.code!=='ENOENT')throw error;}
 }
 return campusServer(page,directory,student);
}

function resource(bytes,type,cache){
 // A weak validator can cover both gzip and identity representations.
 const hash=createHash('sha256').update(bytes).digest('base64url');
 return {bytes,type,cache,hash,tag:'"'+hash+'"',zipped:gzipSync(bytes,{level:4})};
}

// Only split the packed build's named map previews and ambient clips.
// The shared host serves the original bytes by content hash. No file path
// supplied by a visitor is ever resolved on disk.
function splitMedia(page,assets){
 const media=/"(?:([a-z0-9-]{1,64}\|)data:image\/webp|data:audio\/mpeg);base64,([A-Za-z0-9+/]+={0,2})"/g;
 return page.replace(media,(original,key,data)=>{
  // Friends uses this small banner immediately, even before a walk starts.
  if(key==='gate-1|')return original;
  const bytes=Buffer.from(data,'base64');
  if(!bytes.length||bytes.toString('base64')!==data)return original;
  const asset=resource(bytes,key?'image/webp':'audio/mpeg','private, max-age=31536000, immutable');
  const url='/campus-assets/'+(key?'preview-':'sound-')+asset.hash+(key?'.webp':'.mp3');
  assets.set(url,asset);
  return JSON.stringify((key||'')+url);
 });
}

function respond(req,res,asset){
 res.setHeader('Vary','Accept-Encoding');
 const chosen=encoding(req.headers['accept-encoding']);
 if(!chosen)return res.writeHead(406).end();
 res.setHeader('Cache-Control',asset.cache);
 res.setHeader('ETag','W/'+asset.tag);
 const validators=req.headers['if-none-match'];
 if(validators?.split(',').some(v=>v.trim()==='*'||v.trim().replace(/^W\//,'')===asset.tag)){
  return res.writeHead(304).end();
 }
 const gzip=chosen==='gzip',body=gzip?asset.zipped:asset.bytes;
 res.setHeader('Content-Type',asset.type);
 if(gzip)res.setHeader('Content-Encoding','gzip');
 res.setHeader('Content-Length',body.length);
 res.end(req.method==='HEAD'?undefined:body);
}

// Hosted games use the same packed source as the offline file. Only our
// launcher opts in. Old releases and edited owner drafts stay self-contained.
function deferCampus(page,assets){
 if(!page.includes('window.campusLaunch=new Promise(')||page.includes('name="tarumt-template"'))return page;
 const marker='<script type="module">',start=page.lastIndexOf(marker);
 if(start<0)return page;
 const end=page.indexOf('</script>',start);
 if(end<0)return page;
 const js=page.slice(start+marker.length,end);
 if(!js.includes('window.campusLaunch'))return page;
 const asset=resource(Buffer.from(js),'text/javascript; charset=utf-8','private, max-age=31536000, immutable');
 const path='/campus-assets/play-'+asset.hash+'.mjs';
 assets.set(path,asset);
 return page.slice(0,start)+marker+'await window.campusLaunch;await import('+JSON.stringify(path)+');'+page.slice(end);
}

export function campusServer(page,directory,student){
 // Some checked-in releases already advertise the owner's upload endpoint.
 // Strip that marker as well as disabling the route on a shared server.
 const inbox=directory===null?'':'<meta name="campus-inbox" content="enabled">';
 page=page.replace(/<meta name="campus-inbox"[^>]*>/g,'');
 const assets=new Map();
 let modelPath;
 if(directory===null&&student?.length){
  const embedded='"data:model/gltf-binary;base64,'+student.toString('base64')+'"';
  const index=page.indexOf(embedded);
  if(index!==-1){
   const model=resource(student,'model/gltf-binary','private, max-age=31536000, immutable');
   modelPath='/campus-assets/student-'+model.hash+'.glb';
   assets.set(modelPath,model);
   page=page.slice(0,index)+'"'+modelPath+'"'+page.slice(index+embedded.length);
   // The packed module includes the whole campus. Let it transfer first,
   // then overlap the student download with scene construction.
   const end=page.lastIndexOf('</body>');
   const preload='<link rel="preload" href="'+modelPath+'" as="fetch" crossorigin>';
   if(end!==-1){
    // Don't download a 4 MB avatar just to show the entry buttons.
    const hint=page.includes('window.campusLaunch=new Promise(')
     ?'<script>window.campusLaunch.then(()=>{const l=document.createElement("link");l.rel="preload";l.as="fetch";l.crossOrigin="anonymous";l.href="'+modelPath+'";document.head.append(l);});</script>'
     :preload;
    page=page.slice(0,end)+hint+page.slice(end);
   }
  }
 }
 if(directory===null)page=splitMedia(page,assets);
 page=deferCampus(page,assets);
 const html=resource(Buffer.from(page.replace('<head>','<head>'+friendsMeta+inbox)),
  'text/html; charset=utf-8','private, no-cache');
 const server=createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Permissions-Policy','microphone=(self), camera=()');
  res.setHeader('Referrer-Policy','same-origin');
  const path=req.url.split('?')[0];
  const read=req.method==='GET'||req.method==='HEAD';
  if(read&&path==='/healthz'){
   res.setHeader('Content-Type','application/json');
   return res.end('{"ok":true}');
  }
  if(read&&assets.has(path))return respond(req,res,assets.get(path));
  if(read&&['/','/index.html','/play/','/play/index.html'].includes(path)){
   if(modelPath)res.setHeader('Link','<'+modelPath+'>; rel=related; type="model/gltf-binary"');
   return respond(req,res,html);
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
 const stopRooms=attachFriendRooms(server);
 // Upgraded sockets aren't closed by http.Server.close().
 server.shutdown=callback=>{
  stopRooms();
  server.close(callback);
 };
 return server;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const {values}=parseArgs({options:{'no-inbox':{type:'boolean'},inbox:{type:'string'},host:{type:'string',default:process.env.HOST||'127.0.0.1'},port:{type:'string',default:process.env.PORT||'3000'}}});
 const directory=values['no-inbox']?null:resolve(values.inbox||process.env.CAMPUS_INBOX||join(homedir(),'.tarumt','corrections'));
 const server=(await releaseServer(directory)).listen(Number(values.port),values.host,()=>{
  console.log('TAR UMT · http://'+values.host+':'+values.port+(directory?' · Inbox '+directory:' · Local reports only'));
 });
 function stop(){
  server.shutdown();
  setTimeout(()=>server.closeAllConnections(),5000).unref();
 }
 process.once('SIGTERM',stop);
 process.once('SIGINT',stop);
}
