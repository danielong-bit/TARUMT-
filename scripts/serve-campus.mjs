// Packed game and opt-in friend rooms. Reports
// are write-only over HTTP and never stored under play/ or in the Git tree.
import {createServer} from 'node:http';
import {readFile,readdir,stat,mkdir,writeFile} from 'node:fs/promises';
import {createHash,randomBytes,randomUUID,timingSafeEqual} from 'node:crypto';
import {homedir} from 'node:os';
import {join,resolve} from 'node:path';
import {gzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {attachFriendRooms,friendsMeta} from './friend-rooms.mjs';
import {campusMedia} from './campus-media.mjs';
import {validReport} from '../src/overview/reports.mjs';

const maxBytes=7500000;
const ADMIN_COOKIE='tarumt_admin';
const ADMIN_SESSION_TTL_MS=12*60*60*1000;
const ADMIN_MAX_SESSIONS=200;
const ADMIN_LOGIN_MAX_BYTES=4096;
const ADMIN_RATE_WINDOW_MS=5*60*1000;
const ADMIN_RATE_MAX_FAILS=10;

const ADMIN_STATES=new Set(['New','In progress','Resolved']);
const ADMIN_FAVICON='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#07569d"/><path d="M11 14.5v-2.2a5 5 0 0 1 10 0v2.2M9.5 14.5h13a1.5 1.5 0 0 1 1.5 1.5v7.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 8 23.5V16a1.5 1.5 0 0 1 1.5-1.5Z" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>');

const sha256=value=>createHash('sha256').update(String(value),'utf8').digest();
const isHttps=req=>req.headers['x-forwarded-proto']?.split(',')[0].trim().toLowerCase()==='https';
const isSafeReportId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(id);

function parseCookies(header=''){
 const out=Object.create(null);
 for(const part of header.split(';')){
  const eq=part.indexOf('=');
  if(eq<=0)continue;
  const k=part.slice(0,eq).trim();
  if(!k)continue;
  try{out[k]=decodeURIComponent(part.slice(eq+1).trim());}catch{out[k]=part.slice(eq+1).trim();}
 }
 return out;
}

function sendHtml(req,res,code,html){
 const body=Buffer.from(html,'utf8');
 res.writeHead(code,{'Content-Type':'text/html; charset=utf-8','Content-Length':body.length,'Cache-Control':'no-store'});
 res.end(req.method==='HEAD'?undefined:body);
}

function sendJson(req,res,code,data){
 const body=Buffer.from(JSON.stringify(data),'utf8');
 res.writeHead(code,{'Content-Type':'application/json','Content-Length':body.length,'Cache-Control':'no-store'});
 res.end(req.method==='HEAD'?undefined:body);
}

function adminBaseStyle(){
 return `
  *{box-sizing:border-box}
  body{margin:0;min-height:100svh;display:grid;place-items:center;padding:24px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#0f2035;
   background:radial-gradient(900px 500px at 50% -10%,#dcebfa 0%,transparent 70%),linear-gradient(180deg,#eef5fc 0%,#f9fbfe 100%)}
  .wrap{width:min(100%,348px);display:flex;flex-direction:column;align-items:center}
  .card{width:100%;background:rgba(255,255,255,.88);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);
   border:1px solid rgba(7,86,157,.10);box-shadow:0 18px 46px rgba(10,36,68,.08),0 1px 3px rgba(10,36,68,.04);border-radius:18px;padding:30px 26px 26px}
  .mark{width:40px;height:40px;margin:0 auto 14px;border-radius:12px;display:grid;place-items:center;background:rgba(7,86,157,.08);color:#07569d}
  h1{margin:0 0 20px;text-align:center;font-size:22px;font-weight:700;letter-spacing:-.025em;color:#0c2340}
  .alert{margin:0 0 14px;padding:9px 12px;border-radius:10px;text-align:center;font-size:13px;font-weight:500;background:#fef2f2;color:#b91c1c;border:1px solid #fecaca}
  .field{position:relative;display:flex;align-items:center}
  input{width:100%;height:44px;padding:0 44px 0 14px;font-size:15px;border-radius:11px;border:1px solid rgba(12,35,64,.14);
   background:#fff;color:#0f2035;outline:none;transition:border-color .15s,box-shadow .15s}
  input::placeholder{color:#8a99ab}
  input:focus{border-color:#07569d;box-shadow:0 0 0 3px rgba(7,86,157,.14)}
  .eye{position:absolute;right:6px;width:32px;height:32px;padding:0;border:0;border-radius:8px;display:grid;place-items:center;
   background:transparent;color:#64748b;cursor:pointer}
  .eye:hover{background:#eef5fc;color:#07569d}
  .btn{width:100%;height:44px;margin-top:12px;border:0;border-radius:11px;font-size:14px;font-weight:650;letter-spacing:-.01em;cursor:pointer;
   background:#07569d;color:#fff;transition:background .14s,transform .1s}
  .btn:hover{background:#064a87}
  .btn:active{transform:translateY(1px)}
  .btn.alt{background:#fff;color:#0c2340;border:1px solid rgba(12,35,64,.14);text-decoration:none;display:grid;place-items:center}
  .btn.alt:hover{background:#f1f6fb}
  .back{margin-top:16px;font-size:13px;font-weight:500;color:#5a6e82;text-decoration:none}
  .back:hover{color:#07569d}
  code{display:block;margin:0 0 14px;padding:10px 12px;border-radius:10px;background:#f1f6fb;color:#0c2340;font-size:12px;text-align:center;user-select:all}
 `;
}

function adminLoginHtml(err){
 const notice=err==='rate'
  ?'<div class="alert" role="alert">Too many attempts</div>'
  :err==='1'
   ?'<div class="alert" role="alert">Wrong passcode</div>'
   :'';
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Admin · TAR UMT</title><link rel="icon" type="image/svg+xml" href="${ADMIN_FAVICON}"><style>${adminBaseStyle()}</style></head><body>
  <div class="wrap">
   <main class="card">
    <div class="mark" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg></div>
    <h1>Admin</h1>
    ${notice}
    <form method="post" action="/admin/login" autocomplete="off">
     <div class="field">
      <input id="pw" name="password" type="password" inputmode="numeric" aria-label="Passcode" autocomplete="current-password" required autofocus placeholder="Passcode">
      <button type="button" class="eye" id="pw-toggle" aria-label="Show passcode" aria-pressed="false"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg></button>
     </div>
     <button type="submit" class="btn">Sign in</button>
    </form>
   </main>
   <a class="back" href="/">← Campus</a>
  </div>
  <script>
   const pw=document.getElementById('pw'),btn=document.getElementById('pw-toggle');
   btn.addEventListener('click',()=>{
    const show=pw.type==='password';
    pw.type=show?'text':'password';
    btn.setAttribute('aria-pressed',String(show));
    btn.setAttribute('aria-label',show?'Hide passcode':'Show passcode');
    pw.focus();
   });
  </script>
 </body></html>`;
}

function adminFallbackHtml(){
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Admin · TAR UMT</title><link rel="icon" type="image/svg+xml" href="${ADMIN_FAVICON}"><style>${adminBaseStyle()}</style></head><body>
  <div class="wrap">
   <main class="card">
    <h1>Admin</h1>
    <code>node scripts/build-admin.mjs</code>
    <a class="btn alt" href="/">Open campus</a>
    <form method="post" action="/admin/logout" style="margin:0">
     <button type="submit" class="btn">Sign out</button>
    </form>
   </main>
  </div>
 </body></html>`;
}

async function readReportState(directory,id){
 try{
  const raw=JSON.parse(await readFile(join(directory,id+'.state.json'),'utf8'));
  return ADMIN_STATES.has(raw?.state)?raw.state:'New';
 }catch{return 'New';}
}

async function listReports(directory){
 if(!directory)return {rows:[],cursor:'',unreadable:0};
 let entries;
 try{entries=await readdir(directory);}
 catch(err){if(err.code==='ENOENT')return {rows:[],cursor:'',unreadable:0};throw err;}
 const rows=[];let unreadable=0;
 for(const name of entries){
  if(!name.endsWith('.json')||name.endsWith('.state.json')||name.includes('/')||name.includes('\\')||name.includes('..'))continue;
  const id=name.slice(0,-5);
  if(!isSafeReportId(id))continue;
  const full=join(directory,name);
  try{
   const [info,raw,state]=await Promise.all([stat(full),readFile(full,'utf8'),readReportState(directory,id)]);
   if(!info.isFile())continue;
   const item=JSON.parse(raw);
   rows.push({
    id,
    date:typeof item.date==='number'?item.date:Math.round(info.mtimeMs),
    place:String(item.place||'Campus'),
    preview:String(item.note||'').slice(0,140),
    state
   });
  }catch{unreadable++;}
 }
 rows.sort((a,b)=>b.date-a.date);
 return {rows,cursor:'',unreadable};
}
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
 let student,ownerPage;
 if(directory===null){
  try{student=await readFile(new URL('../src/assets/student-yuri.glb',import.meta.url));}
  catch(error){if(error.code!=='ENOENT')throw error;}
 }
 for(const rel of ['../release/admin.html','../play/admin.html']){
  try{ownerPage=await readFile(new URL(rel,import.meta.url),'utf8');break;}
  catch(error){if(error.code!=='ENOENT')throw error;}
 }
 return campusServer(page,directory,student,ownerPage);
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

// Map-first players load their cached module directly. Keep the choice
// handshake only for older packed players that still ship a launcher.
function deferCampus(page,assets,prefix='play',protectedAssets=null){
 const mapFirst=page.includes('data-campus-entry="map"');
 if(!mapFirst&&!page.includes('window.campusLaunch=new Promise('))return page;
 if(prefix==='play'&&page.includes('name="tarumt-template"'))return page;
 const marker='<script type="module">',start=page.lastIndexOf(marker);
 if(start<0)return page;
 const end=page.indexOf('</script>',start);
 if(end<0)return page;
 const js=page.slice(start+marker.length,end);
 if(!mapFirst&&!js.includes('window.campusLaunch'))return page;
 const asset=resource(Buffer.from(js),'text/javascript; charset=utf-8','private, max-age=31536000, immutable');
 const path='/campus-assets/'+prefix+'-'+asset.hash+'.mjs';
 assets.set(path,asset);
 if(protectedAssets)protectedAssets.add(path);
 if(mapFirst)return page.slice(0,start)+'<script type="module" src="'+path+'">'+page.slice(end);
 // Both public launch choices use the same immutable module. Let the
 // browser fetch it while the player chooses, without running the game yet.
 const preload=prefix==='play'?`const network=navigator.connection;
if(!network?.saveData&&!/2g|3g/.test(network?.effectiveType)&&!document.hidden){
 const hint=document.createElement("link");
 hint.rel="modulepreload";hint.href=${JSON.stringify(path)};hint.fetchPriority="low";
 document.head.append(hint);
}
`:'';
 return page.slice(0,start)+marker+preload+'await window.campusLaunch;await import('+JSON.stringify(path)+');'+page.slice(end);
}

export function campusServer(page,directory,student,ownerPage=null){
 const media=campusMedia();
 // Refresh recording availability on server restart, even for an older packed page.
 const voiceIndex=encodeURIComponent(JSON.stringify({files:media.index.voices,map:media.index.voiceMap}));
 page=page.replace('<head>','<head><meta name="campus-voices" content="'+voiceIndex+'">');
 // Some checked-in releases already advertise the owner's upload endpoint.
 // Strip that marker as well as disabling the route on a shared server.
 const inbox=directory===null?'':'<meta name="campus-inbox" content="enabled">';
 page=page.replace(/<meta name="campus-inbox"[^>]*>/g,'');
 const assets=new Map(),protectedAssets=new Set();
 let modelPath;
 const embeddedStudent=student?.length?'"data:model/gltf-binary;base64,'+student.toString('base64')+'"':null;
 function extractStudent(src){
  if(!embeddedStudent)return src;
  const index=src.indexOf(embeddedStudent);
  if(index===-1)return src;
  if(!modelPath){
   const model=resource(student,'model/gltf-binary','private, max-age=31536000, immutable');
   modelPath='/campus-assets/student-'+model.hash+'.glb';
   assets.set(modelPath,model);
  }
  src=src.slice(0,index)+'"'+modelPath+'"'+src.slice(index+embeddedStudent.length);
  const end=src.lastIndexOf('</body>');
  if(end!==-1){
   const hint=src.includes('window.campusLaunch=new Promise(')
    ?'<script>window.campusLaunch.then(()=>{const l=document.createElement("link");l.rel="preload";l.as="fetch";l.crossOrigin="anonymous";l.href="'+modelPath+'";document.head.append(l);});</script>'
    :'<link rel="preload" href="'+modelPath+'" as="fetch" crossorigin>';
   src=src.slice(0,end)+hint+src.slice(end);
  }
  return src;
 }
 if(directory===null)page=extractStudent(page);
 if(directory===null)page=splitMedia(page,assets);
 page=deferCampus(page,assets);
 const html=resource(Buffer.from(page.replace('<head>','<head>'+friendsMeta+inbox)),
  'text/html; charset=utf-8','private, no-cache');
 let adminHtml=null;
 if(typeof ownerPage==='string'&&ownerPage.length){
  let owner=ownerPage.replace(/<meta name="campus-inbox"[^>]*>/g,'');
  if(directory===null)owner=extractStudent(owner);
  owner=splitMedia(owner,assets);
  owner=deferCampus(owner,assets,'admin',protectedAssets);
  adminHtml=owner.replace('<head>','<head>'+friendsMeta+'<meta name="campus-inbox" content="enabled">');
 }
 const adminEnvPassword=process.env.ADMIN_PASSWORD;
 const adminHash=sha256(adminEnvPassword||'369222');
 const adminSessions=new Map();
 const loginFails=new Map();
 const validAdminSession=req=>{
  const token=parseCookies(req.headers.cookie)[ADMIN_COOKIE];
  if(!token)return null;
  const expires=adminSessions.get(token);
  if(!expires)return null;
  if(expires<=Date.now()){adminSessions.delete(token);return null;}
  return token;
 };
 const isRateLimited=ip=>{
  const now=Date.now(),entry=loginFails.get(ip);
  if(!entry)return false;
  if(entry.resetAt<=now){loginFails.delete(ip);return false;}
  return entry.count>=ADMIN_RATE_MAX_FAILS;
 };
 const recordLoginFail=ip=>{
  const now=Date.now(),entry=loginFails.get(ip);
  if(!entry||entry.resetAt<=now)loginFails.set(ip,{count:1,resetAt:now+ADMIN_RATE_WINDOW_MS});
  else entry.count++;
  if(loginFails.size>1000)for(const [k,v] of loginFails)if(v.resetAt<=now)loginFails.delete(k);
 };
 const createAdminSession=()=>{
  const now=Date.now();
  for(const [k,exp] of adminSessions)if(exp<=now)adminSessions.delete(k);
  while(adminSessions.size>=ADMIN_MAX_SESSIONS){
   const oldest=adminSessions.keys().next().value;
   if(oldest===undefined)break;
   adminSessions.delete(oldest);
  }
  const token=randomBytes(32).toString('base64url');
  adminSessions.set(token,now+ADMIN_SESSION_TTL_MS);
  return token;
 };
 const adminCookieHeader=(req,token,maxAge)=>`${ADMIN_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${isHttps(req)?'; Secure':''}`;
 const server=createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Permissions-Policy','microphone=(self), camera=()');
  res.setHeader('Referrer-Policy','same-origin');
  const qIndex=req.url.indexOf('?');
  const path=qIndex<0?req.url:req.url.slice(0,qIndex);
  const query=qIndex<0?null:new URLSearchParams(req.url.slice(qIndex+1));
  const read=req.method==='GET'||req.method==='HEAD';
  if(read&&/^\/(?:play\/)?map-previews\/gate-1\.webp$/.test(path)){
   const data=await readFile(new URL('../public/map-previews/gate-1.webp',import.meta.url));
   res.writeHead(200,{'Content-Type':'image/webp','Content-Length':data.length});
   res.end(req.method==='HEAD'?undefined:data);return;
  }
  if(read&&/^\/(?:play\/)?(?:models\/characters|audio\/voices)\//.test(path)&&await media.serve(path,req,res))return;
  if(read&&path==='/api/friends/online'){
   res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});
   return res.end(JSON.stringify(req.url.endsWith('?rooms=1')?stopRooms.lobby():{online:stopRooms.publicCount()}));
  }
  if(read&&path==='/healthz'){
   res.setHeader('Content-Type','application/json');
   return res.end('{"ok":true}');
  }
  if(read&&path==='/admin/'){
   return res.writeHead(308,{Location:'/admin','Cache-Control':'no-store'}).end();
  }
  if(read&&path==='/admin'){
   if(!validAdminSession(req)){
    return sendHtml(req,res,200,adminLoginHtml(query?.get('err')));
   }
   if(adminHtml)return sendHtml(req,res,200,adminHtml);
   return sendHtml(req,res,200,adminFallbackHtml());
  }
  if(path==='/admin/login'&&req.method==='POST'){
   const contentType=(req.headers['content-type']||'').split(';')[0].trim().toLowerCase();
   const accept=(req.headers['accept']||'').toLowerCase();
   const wantsJson=contentType==='application/json'||accept.includes('application/json');
   if(req.headers['sec-fetch-site']==='cross-site'){
    return res.writeHead(403,{'Content-Type':'application/json'}).end('{"ok":false,"error":"Forbidden"}');
   }
   const ip=req.socket?.remoteAddress||'unknown';
   if(isRateLimited(ip)){
    if(wantsJson)return res.writeHead(429,{'Content-Type':'application/json'}).end('{"ok":false,"error":"Too many attempts"}');
    return res.writeHead(303,{Location:'/admin?err=rate','Cache-Control':'no-store'}).end();
   }
   if(Number(req.headers['content-length'])>ADMIN_LOGIN_MAX_BYTES){
    return res.writeHead(413,{'Content-Type':'application/json'}).end('{"ok":false,"error":"Payload too large"}');
   }
   let password='';
   try{
    const chunks=[];let bytes=0;
    for await(const chunk of req){
     bytes+=chunk.length;
     if(bytes>ADMIN_LOGIN_MAX_BYTES)return res.writeHead(413,{'Content-Type':'application/json'}).end('{"ok":false,"error":"Payload too large"}');
     chunks.push(chunk);
    }
    const raw=Buffer.concat(chunks).toString('utf8');
    if(contentType==='application/json'){
     const parsed=JSON.parse(raw);
     password=typeof parsed?.password==='string'?parsed.password:'';
    }else{
     password=new URLSearchParams(raw).get('password')??'';
    }
   }catch{
    return res.writeHead(400,{'Content-Type':'application/json'}).end('{"ok":false,"error":"Invalid request"}');
   }
   const valid=password.length>0&&timingSafeEqual(sha256(password),adminHash);
   if(!valid){
    recordLoginFail(ip);
    if(wantsJson)return res.writeHead(401,{'Content-Type':'application/json'}).end('{"ok":false,"error":"Incorrect passcode"}');
    return res.writeHead(303,{Location:'/admin?err=1','Cache-Control':'no-store'}).end();
   }
   loginFails.delete(ip);
   const token=createAdminSession();
   res.setHeader('Set-Cookie',adminCookieHeader(req,token,ADMIN_SESSION_TTL_MS/1000));
   if(wantsJson)return res.writeHead(200,{'Content-Type':'application/json'}).end('{"ok":true}');
   return res.writeHead(303,{Location:'/admin','Cache-Control':'no-store'}).end();
  }
  if((path==='/admin/logout'||path==='/signout-with-chatgpt')&&(req.method==='POST'||req.method==='GET')){
   const token=parseCookies(req.headers.cookie)[ADMIN_COOKIE];
   if(token)adminSessions.delete(token);
   res.setHeader('Set-Cookie',adminCookieHeader(req,'',0));
   return res.writeHead(303,{Location:'/','Cache-Control':'no-store'}).end();
  }
  if(read&&path==='/admin/reports'){
   if(!validAdminSession(req))return sendJson(req,res,401,{ok:false,error:'Unauthorized'});
   const data=await listReports(directory);
   return sendJson(req,res,200,{ok:true,inboxEnabled:directory!==null,reports:data.rows});
  }
  if(read&&assets.has(path)){
   if(protectedAssets.has(path)&&!validAdminSession(req))return sendJson(req,res,401,{ok:false,error:'Unauthorized'});
   return respond(req,res,assets.get(path));
  }
  if(read&&['/','/index.html','/play/','/play/index.html'].includes(path)){
   if(modelPath)res.setHeader('Link','<'+modelPath+'>; rel=related; type="model/gltf-binary"');
   return respond(req,res,html);
  }
  if(path==='/api/corrections'&&validAdminSession(req)){
   if(read){
    const id=query?.get('id');
    if(id){
     if(!isSafeReportId(id)||directory===null)return sendJson(req,res,404,{error:'Not found'});
     try{
      const [raw,state]=await Promise.all([readFile(join(directory,id+'.json'),'utf8'),readReportState(directory,id)]);
      return sendJson(req,res,200,{item:JSON.parse(raw),state});
     }catch{return sendJson(req,res,404,{error:'Not found'});}
    }
    return sendJson(req,res,200,await listReports(directory));
   }
   if(req.method==='PATCH'){
    if(req.headers['sec-fetch-site']==='cross-site')return sendJson(req,res,403,{error:'Forbidden'});
    const id=query?.get('id');
    if(!isSafeReportId(id)||directory===null)return sendJson(req,res,directory===null?503:404,{error:'Unavailable'});
    try{
     await stat(join(directory,id+'.json'));
     const chunks=[];let bytes=0;
     for await(const chunk of req){
      bytes+=chunk.length;
      if(bytes>1024)return sendJson(req,res,413,{error:'Payload too large'});
      chunks.push(chunk);
     }
     const parsed=JSON.parse(Buffer.concat(chunks).toString('utf8'));
     if(!ADMIN_STATES.has(parsed?.state))return sendJson(req,res,400,{error:'Invalid status'});
     await writeFile(join(directory,id+'.state.json'),JSON.stringify({state:parsed.state}),{mode:0o600});
     return sendJson(req,res,200,{state:parsed.state});
    }catch(err){return sendJson(req,res,err?.code==='ENOENT'?404:400,{error:'Could not update status'});}
   }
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
