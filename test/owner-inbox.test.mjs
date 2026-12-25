import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';

test('generated worker accepts visitor reports but reserves inbox and status updates for owner',async t=>{
 const dir=mkdtempSync(tmpdir()+'/inbox-');
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 writeFileSync(dir+'/a','demo');
 const email='owner@example.org';
 execFileSync(process.execPath,['scripts/admin-worker.mjs',dir+'/a',dir+'/a',dir+'/worker.mjs',createHash('sha256').update(email).digest('hex')]);
 const worker=(await import(dir+'/worker.mjs')).default;
 const objects=new Map();
 const BUCKET={
  async put(key,value,opts){
   if(objects.has(key)&&opts.onlyIf.etagDoesNotMatch)return null;
   const obj={key,customMetadata:opts.customMetadata,json:()=>JSON.parse(value),etag:'abc'};
   objects.set(key,obj);return obj;
  },
  list:()=>({objects:[...objects.values()]}),get:key=>objects.get(key)
 };
 const origin='https://example.org';
 const call=(method,body,user,id='')=>worker.fetch(new Request(origin+'/api/corrections'+(id?'?id='+id:''),{
  method,body:JSON.stringify(body),headers:{origin,'content-type':'application/json',...(user?{'oai-authenticated-user-id':'a','oai-authenticated-user-email':user}:{})}
 }),{BUCKET});
 const report={version:1,id:'issue-123',place:'Gate 2',time:123,note:'错位',scene:'data:image/jpeg;base64,/9j/2Q==',view:{mode:'walk',x:2,z:3},marks:[]};
 assert.equal((await call('POST',{})).status,400);
 assert.equal((await call('POST',report)).status,201);
 assert.equal((await call('GET')).status,403);
 const {rows}=await (await call('GET',undefined,email)).json();
 assert.equal(rows[0].preview,report.note);
 const {id}=rows[0];
 assert.equal((await call('GET',undefined,'other@example.org',id)).status,403);
 const patch={state:'Resolved'};
 assert.equal((await call('PATCH',patch,null,id)).status,403);
 assert.equal((await call('PATCH',patch,email,id)).status,200);
 await call('POST',report);
 const saved=await (await call('GET',undefined,email,id)).json();
 assert.equal(saved.state,'Resolved');
 assert.deepEqual(saved.item,report);
});
