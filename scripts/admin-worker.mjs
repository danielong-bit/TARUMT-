// Generate a Sites Worker. Reuse embedded media from the public HTML to stay
// within the Worker size limit. Only the authenticated response contains editor code.
import {readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const validators=readFileSync(new URL('../src/overview/reports.mjs',import.meta.url),'utf8').split('export function markFor')[0].replace('export function','function');
const api=readFileSync(new URL('report-api.mjs',import.meta.url),'utf8').replace('export async','async');
const [pub,owner,out,hash]=process.argv.slice(2);
const digest=s=>createHash('sha256').update(s).digest('hex');
const media=/[a-zA-Z0-9+/]{512,8192}/g;
const source=readFileSync(pub,'utf8'), studio=readFileSync(owner,'utf8');
const index=new Map(Array.from(source.matchAll(media),m=>[m[0],m.index]));
const parts=[],refs=[];
let start=0;
for(const m of studio.matchAll(media)){
 if(!index.has(m[0]))continue;
 parts.push(studio.slice(start,m.index));
 refs.push([index.get(m[0]),m[0].length]);
 start=m.index+m[0].length;
}
parts.push(studio.slice(start));
function assemble(source,parts,refs){
 return parts.map((s,i)=>i===refs.length?s:s+source.substr(...refs[i])).join('');
}
if(assemble(source,parts,refs)!==studio||!/^[a-f0-9]{64}$/.test(hash))throw Error('Invalid build');
async function load(parts,refs,expected){
 const source=await (await fetch('/',{cache:'no-store'})).text();
 if(await fingerprint(source)!==expected)throw Error('Version mismatch');
 const page=assemble(source,parts,refs);
 document.open();document.write(page);document.close();
}
async function fingerprint(s){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));
 return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
}
async function handle(request,env){
 const path=new URL(request.url).pathname;
 if(path==='/api/corrections'){
  const user=request.headers.get('oai-authenticated-user-id'),mail=request.headers.get('oai-authenticated-user-email');
  return reportApi(request,env.BUCKET,user&&mail&&await fingerprint(mail.trim().toLowerCase())===ownerHash);
 }
 if(path==='/admin/')return new Response(null,{status:308,headers:{Location:'/admin','Cache-Control':'private, no-store'}});
 if(path!='/admin' && path!='/admin.js')return env.ASSETS.fetch(request);
 const reply=(body,status=200,type='text/html')=>new Response(body,{status,headers:{'Content-Type':type+'; charset=utf-8','Cache-Control':'private, no-store','Cross-Origin-Resource-Policy':'same-origin','X-Content-Type-Options':'nosniff','X-Frame-Options':'SAMEORIGIN','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow'}});
 const email=request.headers.get('oai-authenticated-user-email');
 const page=body=>'<!doctype html><meta name="viewport" content="width=device-width"><title>TAR UMT · Admin</title><style>body{background:#101e35;color:white;font:18px system-ui;text-align:center;padding:22vh 5vw}a{display:inline-block;color:#10213a;background:#ffdd99;padding:14px 24px;border-radius:28px;text-decoration:none;margin:10px}</style><h2>TAR UMT · Admin</h2>'+body;
 if(!request.headers.get('oai-authenticated-user-id')||!email)
 return reply(page('<a target="_top" href="/signin-with-chatgpt?returnTo=%2Fadmin">Sign in with ChatGPT</a><br><a href="/">Back to campus</a>'),401);
 if(await fingerprint(email.trim().toLowerCase())!==ownerHash)
 return reply(page('Owner access required.<br><a href="/">Back to campus</a><br><a target="_top" href="/signout-with-chatgpt?returnTo=%2Fadmin">Switch account</a>'),403);
 return path==='/admin.js'?reply(code,200,'application/javascript'):reply(page('<p role="status">Opening Owner Studio…</p><div id="retry-studio" hidden><a href="/admin">Retry opening Studio</a><br><a href="/">Back to campus</a></div><script src="/admin.js"></script>'));
}
const code=assemble+'\n'+fingerprint+'\n('+load+')('+JSON.stringify(parts)+','+JSON.stringify(refs)+',"'+digest(source)+'").catch(()=>{document.querySelector("p").textContent="Could not open the matching Studio build.";document.getElementById("retry-studio").hidden=false;})';
writeFileSync(out,validators+'\n'+api+'\nconst ownerHash="'+hash+'",code='+JSON.stringify(code)+';\n'+fingerprint+'\n'+handle+'\nexport default {fetch:handle};');
