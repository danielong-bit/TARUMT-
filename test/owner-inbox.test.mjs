import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';

test('generated worker accepts visitor reports but reserves inbox and status updates for owner',async t=>{
 const dir=mkdtempSync(tmpdir()+'/inbox-');
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 writeFileSync(dir+'/a','demo');
 const email='owner@example.org';
 execFileSync(process.execPath,['scripts/admin-worker.mjs',dir+'/a',dir+'/a',dir+'/worker.mjs',createHash('sha256').update(email).digest('hex')]);
 const worker=(await import(pathToFileURL(dir+'/worker.mjs').href)).default;
 const objects=new Map();
 const BUCKET={
  async put(key,value,opts){
   if(objects.has(key)&&opts.onlyIf.etagDoesNotMatch)return null;
   const previous=objects.get(key);
   if(opts.onlyIf.etagMatches&&previous?.etag!==opts.onlyIf.etagMatches)return null;
   const obj={key,customMetadata:opts.customMetadata,json:()=>JSON.parse(value),etag:String(Number(previous?.etag??0)+1)};
   objects.set(key,obj);return obj;
  },
  list:()=>({objects:[...objects.values()]}),get:key=>objects.get(key)
 };
 const origin='https://example.org';
 const env={BUCKET,ASSETS:{fetch:async()=>new Response('Public campus')}};
 const call=(method,body,user,id='',headers={})=>worker.fetch(new Request(origin+'/api/corrections'+(id?'?id='+id:''),{
  method,body:JSON.stringify(body),headers:{origin,'content-type':'application/json',...(user?{'oai-authenticated-user-id':'a','oai-authenticated-user-email':user}:{}),...headers}
 }),env);
 const admin=(path,user)=>worker.fetch(new Request(origin+path,{headers:user?{'oai-authenticated-user-id':'a','oai-authenticated-user-email':user}:{}}),env);
 assert.equal((await admin('/admin')).status,401);
 assert.equal((await admin('/admin.js')).status,401);
 assert.equal((await admin('/admin.js','wrong@example.org')).status,403);
 assert.equal((await admin('/admin/')).headers.get('location'),'/admin');
 const owner=await admin('/admin',email);
 assert.equal(owner.status,200);
 assert.equal(owner.headers.get('cache-control'),'private, no-store');
 assert.match(await owner.text(),/Opening Owner Studio/);
 const script=await admin('/admin.js',email);
 assert.equal(script.status,200);
 assert.match(script.headers.get('content-type'),/javascript/);
 assert.match(await script.text(),/Version mismatch/);
 assert.equal(await (await admin('/')).text(),'Public campus');
 const report={version:1,id:'issue-123',place:'Gate 2',time:123,note:'错位',scene:'data:image/jpeg;base64,/9j/2Q==',view:{mode:'walk',x:2,z:3},marks:[]};
 assert.equal((await call('POST',{})).status,400);
 assert.equal((await call('POST',report,null,'',{origin:'https://evil.example'})).status,403);
 assert.equal((await call('POST',report,null,'',{'content-type':'text/plain'})).status,403);
 assert.equal((await call('POST',{...report,view:{mode:'walk',x:1e200,z:0}})).status,400);
 const oversized=new ReadableStream({start(c){c.enqueue(new Uint8Array(7400001));c.close();}});
 const tooLarge=await worker.fetch(new Request(origin+'/api/corrections',{method:'POST',headers:{origin,'content-type':'application/json'},body:oversized,duplex:'half'}),env);
 assert.equal(tooLarge.status,413);
 assert.equal((await call('POST',report)).status,201);
 assert.equal((await call('GET')).status,403);
 const {rows}=await (await call('GET',undefined,email)).json();
 assert.equal(rows[0].preview,report.note);
 const {id}=rows[0];
 assert.equal((await call('GET',undefined,'other@example.org',id)).status,403);
 const patch={state:'Resolved'};
 assert.equal((await call('PATCH',patch,null,id)).status,403);
 assert.equal((await call('PATCH',patch,email,id,{origin:'https://evil.example'})).status,403);
 assert.equal((await call('PATCH',null,email,id)).status,400);
 assert.equal((await call('PATCH',{state:'bogus'},email,id)).status,400);
 assert.equal((await call('PATCH',{state:'Resolved',padding:'x'.repeat(1000)},email,id)).status,413);
 assert.equal((await call('PATCH',patch,email,id)).status,200);
 await call('POST',report);
 const saved=await (await call('GET',undefined,email,id)).json();
 assert.equal(saved.state,'Resolved');
 assert.deepEqual(saved.item,report);
 objects.set('issues/legacy',{key:'issues/legacy',customMetadata:{}});
 const repaired=await (await call('GET',undefined,email)).json();
 assert.equal(repaired.rows.length,1);
 assert.equal(repaired.unreadable,1);
 assert.equal((await worker.fetch(new Request(origin+'/api/corrections',{headers:{'oai-authenticated-user-id':'a','oai-authenticated-user-email':email}}),{})).status,503);
});
