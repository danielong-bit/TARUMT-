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
import {validReport} from '../src/overview/reports.mjs';

const maxBytes=7500000;
const ADMIN_COOKIE='tarumt_admin';
const ADMIN_SESSION_TTL_MS=12*60*60*1000;
const ADMIN_MAX_SESSIONS=200;
const ADMIN_LOGIN_MAX_BYTES=4096;
const ADMIN_RATE_WINDOW_MS=5*60*1000;
const ADMIN_RATE_MAX_FAILS=10;

const sha256=value=>createHash('sha256').update(String(value),'utf8').digest();
const escHtml=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const isHttps=req=>req.headers['x-forwarded-proto']?.split(',')[0].trim().toLowerCase()==='https';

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

function adminBaseStyle(){
 return `
  :root{--navy:#0c2340;--blue:#1b5e9e;--sky:#e8f2fc;--red:#b91c1c;--ink:#102238;--muted:#52667a;--line:rgba(12,35,64,.12)}
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);
   background:radial-gradient(960px 540px at 15% 10%,#d7ebff 0%,transparent 65%),radial-gradient(840px 520px at 88% 90%,#e2eefb 0%,transparent 65%),linear-gradient(155deg,#f4f8fc 0%,#e5eff9 52%,#eef4fa 100%)}
  .card{width:min(100%,430px);background:rgba(255,255,255,.84);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
   border:1px solid rgba(255,255,255,.92);box-shadow:0 22px 54px rgba(12,35,64,.12),0 2px 10px rgba(12,35,64,.05);border-radius:20px;padding:30px 28px}
  .card.wide{width:min(100%,680px)}
  .badge{display:inline-flex;align-items:center;gap:8px;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--blue);
   background:var(--sky);border:1px solid rgba(27,94,158,.18);padding:5px 11px;border-radius:999px;margin-bottom:14px}
  .dot{width:7px;height:7px;border-radius:50%;background:var(--red)}
  h1{margin:0 0 6px;font-size:24px;font-weight:750;letter-spacing:-.02em;color:var(--navy)}
  p.sub{margin:0 0 22px;font-size:14px;line-height:1.5;color:var(--muted)}
  .alert{margin:0 0 16px;padding:11px 13px;border-radius:11px;font-size:13px;font-weight:500;background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
  label{display:block;font-size:12px;font-weight:650;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);margin:0 0 7px}
  .field{position:relative;display:flex;align-items:center}
  input[type=password],input[type=text]{width:100%;height:46px;padding:0 74px 0 14px;font-size:15px;border-radius:12px;border:1px solid var(--line);
   background:rgba(255,255,255,.92);color:var(--ink);outline:none;transition:border-color .15s,box-shadow .15s}
  input:focus{border-color:var(--blue);box-shadow:0 0 0 3px rgba(27,94,158,.16)}
  .toggle{position:absolute;right:6px;height:34px;padding:0 11px;border:0;border-radius:8px;background:transparent;color:var(--blue);font-size:12px;font-weight:650;cursor:pointer}
  .toggle:hover{background:var(--sky)}
  .btn{width:100%;height:46px;margin-top:16px;border:0;border-radius:12px;font-size:14px;font-weight:700;letter-spacing:.01em;cursor:pointer;
   background:linear-gradient(135deg,var(--navy),var(--blue));color:#fff;box-shadow:0 8px 20px rgba(12,35,64,.22);transition:transform .12s,box-shadow .15s}
  .btn:hover{transform:translateY(-1px);box-shadow:0 12px 24px rgba(12,35,64,.28)}
  .btn.secondary{width:auto;margin:0;padding:0 16px;height:40px;background:#fff;color:var(--navy);border:1px solid var(--line);box-shadow:none;display:inline-flex;align-items:center;text-decoration:none}
  .btn.secondary:hover{background:var(--sky);transform:none;box-shadow:none}
  .btn.danger{width:auto;margin:0;padding:0 16px;height:40px;background:#fef2f2;color:#991b1b;border:1px solid #fecaca;box-shadow:none}
  .btn.danger:hover{background:#fee2e2;transform:none;box-shadow:none}
  .back{display:inline-block;margin-top:18px;font-size:13px;font-weight:600;color:var(--blue);text-decoration:none}
  .back:hover{text-decoration:underline}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:12px;margin:18px 0 22px}
  .stat{background:rgba(244,248,252,.9);border:1px solid var(--line);border-radius:14px;padding:13px 14px}
  .stat .k{font-size:11px;font-weight:650;text-transform:uppercase;letter-spacing:.08em;color:var(--muted)}
  .stat .v{margin-top:5px;font-size:18px;font-weight:750;color:var(--navy);font-variant-numeric:tabular-nums}
  .row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding-top:16px;border-top:1px solid var(--line)}
  .actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
  .meta{font-size:12px;color:var(--muted)}
 `;
}

function adminLoginHtml(err){
 const notice=err==='rate'
  ?'<div class="alert" role="alert">Too many failed attempts. Please wait 5 minutes and try again.</div>'
  :err==='1'
   ?'<div class="alert" role="alert">Incorrect passcode. Please try again.</div>'
   :'';
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TAR UMT · Admin Login</title><style>${adminBaseStyle()}</style></head><body>
  <main class="card">
   <div class="badge"><span class="dot" aria-hidden="true"></span>TAR UMT · KL Campus</div>
   <h1>Admin Sign In</h1>
   <p class="sub">Enter the administrator passcode to open the campus console.</p>
   ${notice}
   <form method="post" action="/admin/login" autocomplete="off">
    <label for="pw">Passcode</label>
    <div class="field">
     <input id="pw" name="password" type="password" inputmode="numeric" autocomplete="current-password" required autofocus placeholder="Enter passcode">
     <button type="button" class="toggle" id="pw-toggle" aria-label="Show passcode" aria-pressed="false">Show</button>
    </div>
    <button type="submit" class="btn">Sign in</button>
   </form>
   <a class="back" href="/">← Back to campus</a>
  </main>
  <script>
   const pw=document.getElementById('pw'),btn=document.getElementById('pw-toggle');
   btn.addEventListener('click',()=>{
    const show=pw.type==='password';
    pw.type=show?'text':'password';
    btn.textContent=show?'Hide':'Show';
    btn.setAttribute('aria-pressed',String(show));
    btn.setAttribute('aria-label',show?'Hide passcode':'Show passcode');
    pw.focus();
   });
  </script>
 </body></html>`;
}

function formatUptime(sec){
 const s=Math.max(0,Math.floor(sec)),d=Math.floor(s/86400),h=Math.floor((s%86400)/3600),m=Math.floor((s%3600)/60);
 if(d>0)return d+'d '+h+'h';
 if(h>0)return h+'h '+m+'m';
 return m+'m '+(s%60)+'s';
}

function adminConsoleHtml({uptimeSec,nodeVersion,heapMb,passwordSource,inboxEnabled,reportCount}){
 const inboxLabel=inboxEnabled?String(reportCount)+' saved':'Disabled';
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TAR UMT · Admin Console</title><style>${adminBaseStyle()}</style></head><body>
  <main class="card wide">
   <div class="badge"><span class="dot" aria-hidden="true"></span>Authenticated · TAR UMT</div>
   <h1>Admin Console</h1>
   <p class="sub">Server health, visitor report inbox, and quick navigation for The Campus After.</p>
   <section class="grid" aria-label="Server status">
    <div class="stat"><div class="k">Uptime</div><div class="v">${escHtml(formatUptime(uptimeSec))}</div></div>
    <div class="stat"><div class="k">Node Runtime</div><div class="v">${escHtml(nodeVersion)}</div></div>
    <div class="stat"><div class="k">Heap Used</div><div class="v">${escHtml(heapMb)} MB</div></div>
    <div class="stat"><div class="k">Password Source</div><div class="v">${escHtml(passwordSource)}</div></div>
    <div class="stat"><div class="k">Visitor Reports</div><div class="v">${escHtml(inboxLabel)}</div></div>
   </section>
   <div class="row">
    <div class="actions">
     <a class="btn secondary" href="/">Open campus</a>
     ${inboxEnabled?'<a class="btn secondary" href="/admin/reports">View reports JSON</a>':''}
    </div>
    <form method="post" action="/admin/logout" style="margin:0">
     <button type="submit" class="btn danger">Sign out</button>
    </form>
   </div>
   <p class="meta" style="margin:14px 0 0">Session expires after 12 hours or when you sign out.</p>
  </main>
 </body></html>`;
}

async function listReports(directory){
 if(!directory)return [];
 let entries;
 try{entries=await readdir(directory);}
 catch(err){if(err.code==='ENOENT')return [];throw err;}
 const items=[];
 for(const name of entries){
  if(!name.endsWith('.json')||name.includes('/')||name.includes('\\')||name.includes('..'))continue;
  const full=join(directory,name);
  try{
   const [info,raw]=await Promise.all([stat(full),readFile(full,'utf8')]);
   if(!info.isFile())continue;
   items.push({id:name.slice(0,-5),receivedAt:info.mtime.toISOString(),report:JSON.parse(raw),_mtime:info.mtimeMs});
  }catch{}
 }
 items.sort((a,b)=>b._mtime-a._mtime);
 return items.map(({_mtime,...rest})=>rest);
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
 const adminEnvPassword=process.env.ADMIN_PASSWORD;
 const passwordSource=adminEnvPassword?'env':'default';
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
   try{
    const custom=await readFile(new URL('../play/admin.html',import.meta.url));
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':custom.length,'Cache-Control':'no-store'});
    return res.end(req.method==='HEAD'?undefined:custom);
   }catch(err){if(err.code!=='ENOENT')throw err;}
   const reports=directory!==null?await listReports(directory):[];
   return sendHtml(req,res,200,adminConsoleHtml({
    uptimeSec:process.uptime(),
    nodeVersion:process.version,
    heapMb:(process.memoryUsage().heapUsed/1048576).toFixed(1),
    passwordSource,
    inboxEnabled:directory!==null,
    reportCount:reports.length
   }));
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
  if(path==='/admin/logout'&&(req.method==='POST'||req.method==='GET')){
   const token=parseCookies(req.headers.cookie)[ADMIN_COOKIE];
   if(token)adminSessions.delete(token);
   res.setHeader('Set-Cookie',adminCookieHeader(req,'',0));
   return res.writeHead(303,{Location:'/','Cache-Control':'no-store'}).end();
  }
  if(read&&path==='/admin/reports'){
   if(!validAdminSession(req)){
    return res.writeHead(401,{'Content-Type':'application/json'}).end('{"ok":false,"error":"Unauthorized"}');
   }
   const reports=directory!==null?await listReports(directory):[];
   const body=Buffer.from(JSON.stringify({ok:true,inboxEnabled:directory!==null,reports}),'utf8');
   res.writeHead(200,{'Content-Type':'application/json','Content-Length':body.length,'Cache-Control':'no-store'});
   return res.end(req.method==='HEAD'?undefined:body);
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
