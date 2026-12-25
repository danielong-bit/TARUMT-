// Actor-free owner inbox fixture, real ownerPanel module and CSS, mocked
// request lifecycle only. No game renderer, production storage or login.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const {build}=require(root+'/node_modules/esbuild');
const baseline=process.env.OWNER_RESILIENCE_BASELINE==='1';
const html='<meta name="viewport" content="width=device-width,initial-scale=1"><button id="open-studio">Owner Studio</button>';
(async()=>{
 const built=await build({stdin:{resolveDir:root,contents:`
 import {ownerPanel} from './src/overview/owner.mjs';
 const rows=[
  {id:'a',place:'Gate 1',preview:'Uneven road',state:'New',date:3},
  {id:'b',place:'Library',preview:'Stairs',state:'New',date:2}
 ];
 const records=Object.fromEntries(rows.map(r=>[r.id,{place:r.place,note:'Fixture detail: '+r.preview,view:{mode:'walk',x:2,z:3},scene:'data:image/jpeg;base64,invalid',marks:[]}]));
 const requests=[],pending=new Map(),delays=[];
 const ok=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'content-type':'application/json'}});
 function response(req){
  if(req.method==='GET'&&req.id)return ok({item:records[req.id],state:rows.find(r=>r.id===req.id).state});
  if(req.method==='PATCH'){const row=rows.find(r=>r.id===req.id);row.state=req.state;return ok({state:row.state});}
  return ok({rows:structuredClone(rows),cursor:'',unreadable:0});
 }
 window.fetch=(url,params={})=>{
  const u=new URL(url,'https://fixture.invalid'),req={index:requests.length,method:params.method||'GET',id:u.searchParams.get('id')||'',state:params.body?JSON.parse(params.body).state:null,aborted:false};
  requests.push(req);
  const i=delays.findIndex(d=>d.method===req.method&&d.id===req.id);
  if(i<0)return Promise.resolve(response(req));
  const spec=delays.splice(i,1)[0];
  return new Promise((resolve,reject)=>{
   pending.set(req.index,{req,resolve,snapshot:spec.snapshot?response(req):null});
   const abort=()=>{req.aborted=true;pending.delete(req.index);reject(new DOMException('Cancelled','AbortError'));};
   params.signal?.addEventListener('abort',abort,{once:true});
  });
 };
 const panel=ownerPanel({closed(){}});
 document.getElementById('open-studio').onclick=()=>panel.show();
 window.fixture={delay(method,id='',snapshot=false){delays.push({method,id,snapshot});},latest:()=>requests.at(-1),requests:()=>requests,
  release(index,status=200,redirected=false){const p=pending.get(index);if(!p)return false;pending.delete(index);const r=status===200?(p.snapshot??response(p.req)):ok({},status);if(redirected)Object.defineProperty(r,'redirected',{value:true});p.resolve(r);return true;},
  add(){rows.push({id:'c',place:'Arena',preview:'Fresh report',state:'New',date:4});records.c={place:'Arena',note:'Fixture fresh detail',view:{mode:'walk',x:2,z:3},scene:'data:image/jpeg;base64,invalid',marks:[]};}
 };
 `},bundle:true,write:false,outfile:'fixture.js',format:'iife',platform:'browser',logLevel:'silent'});
 const css=built.outputFiles.find(x=>x.path.endsWith('.css'))?.text??fs.readFileSync(path.join(root,'src/overview/owner.css'),'utf8');
 const js=built.outputFiles.find(x=>!x.path.endsWith('.css')).text;
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const results=[];
 async function scenario(name,run,width=390){
  const page=await browser.newPage({viewport:{width,height:844},deviceScaleFactor:1});
  page.setDefaultTimeout(3000);
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{
   await page.setContent('<style>'+css+'</style>'+html);
   await page.addScriptTag({content:js});
   const owner=page.locator('#owner-panel'),search=owner.getByRole('searchbox'),notice=owner.locator('.owner-notice');
   const open=()=>page.locator('#open-studio').click();
   await open();await owner.locator('.owner-row').first().waitFor();
   await run({page,owner,search,notice,open});
   assert.deepEqual(errors,[]);results.push({name,width,pass:true});
  }catch(error){results.push({name,width,pass:false,error:String(error.message),pageErrors:errors});}
  finally{await page.close();}
 }
 try{
 await scenario('search during refresh retains latest request and applies filter to new rows',async({page,owner,search,notice})=>{
  await page.evaluate(()=>{fixture.delay('GET');fixture.add();});
  await owner.getByRole('button',{name:'Refresh'}).click();
  const req=await page.evaluate(()=>fixture.latest().index);
  await search.fill('Fresh');
  assert.equal(await page.evaluate(req=>fixture.release(req),req),true,'Search cancelled an in-flight refresh');
  await owner.locator('.owner-row[data-report=c]').waitFor();
  assert.equal(await owner.locator('.owner-row').count(),1);
  assert.equal(await search.inputValue(),'Fresh');
  assert.match(await notice.innerText(),/1 of 3 reports/);
 });
 await scenario('owner access denial removes stale private detail and list',async({page,owner,notice,open})=>{
  await owner.locator('.owner-row[data-report=a]').click();
  await owner.getByRole('heading',{name:'Gate 1',exact:true}).waitFor();
  await page.evaluate(()=>fixture.delay('GET'));
  await owner.getByRole('button',{name:'Refresh'}).click();
  const req=await page.evaluate(()=>fixture.latest().index);
  await page.evaluate(req=>fixture.release(req,403),req);
  await notice.getByRole('button',{name:'Sign in again'}).waitFor();
  assert.equal(await owner.locator('section img').count(),0,'Private screenshot remains after owner access denial');
  assert.equal(await owner.getByText('Fixture detail: Uneven road').count(),0,'Private report remains after owner access denial');
  assert.equal(await owner.locator('.owner-row').count(),0);
  await owner.getByRole('button',{name:'Return to campus map'}).click();await open();
  await owner.locator('.owner-row').first().waitFor();
  assert.equal(await page.evaluate(()=>fixture.requests().at(-1).method),'GET');
 });
 await scenario('pending status save locks other status controls and reflects completion',async({page,owner})=>{
  await owner.locator('.owner-row[data-report=a]').click();
  const select=owner.getByRole('combobox',{name:'Report status'});
  await page.evaluate(()=>fixture.delay('PATCH','a'));
  await select.selectOption('In progress');
  const req=await page.evaluate(()=>fixture.latest().index);
  await owner.getByRole('button',{name:'← Back to reports'}).click();
  await owner.locator('.owner-row[data-report=b]').click();
  await select.waitFor();
  assert.equal(await select.isDisabled(),true,'Second report allows selecting a status that cannot be saved');
  assert.equal(await select.inputValue(),'New');
  await page.evaluate(req=>fixture.release(req),req);
  await page.waitForFunction(()=>!document.querySelector('#owner-panel select')?.disabled);
  assert.equal(await select.inputValue(),'New');
  await owner.getByRole('button',{name:'← Back to reports'}).click();
  assert.match(await owner.locator('.owner-row[data-report=a]').innerText(),/In progress/);
 });
 await scenario('failed status save after back navigation remains visible and retryable',async({page,owner,notice})=>{
  await owner.locator('.owner-row[data-report=a]').click();
  await page.evaluate(()=>fixture.delay('PATCH','a'));
  await owner.getByRole('combobox',{name:'Report status'}).selectOption('Resolved');
  const req=await page.evaluate(()=>fixture.latest().index);
  await owner.getByRole('button',{name:'← Back to reports'}).click();
  await page.evaluate(req=>fixture.release(req,503),req);
  await page.waitForFunction(()=>document.querySelector('#owner-panel .owner-notice')?.dataset.kind==='error');
  assert.match(await notice.innerText(),/Status was not saved/);
  await notice.getByRole('button',{name:'Retry'}).click();
  await owner.getByRole('combobox',{name:'Report status'}).selectOption('Resolved');
  await page.waitForFunction(()=>document.querySelector('#owner-panel .owner-notice').textContent==='Status saved');
 });
 await scenario('back focuses the report the keyboard user opened',async({page,owner})=>{
  await owner.locator('.owner-row[data-report=b]').focus();await page.keyboard.press('Enter');
  await owner.getByRole('button',{name:'← Back to reports'}).focus();await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset.report),'b','Focus returned to a different report');
 },320);
 await scenario('refresh error remains visible when searching cached rows',async({page,owner,search,notice})=>{
  await page.evaluate(()=>fixture.delay('GET'));await owner.getByRole('button',{name:'Refresh'}).click();
  const req=await page.evaluate(()=>fixture.latest().index);await page.evaluate(req=>fixture.release(req,503),req);
  await notice.getByRole('button',{name:'Retry'}).waitFor();
  await search.fill('Library');
  assert.equal(await owner.locator('.owner-row').count(),1);
  assert.equal(await notice.getByRole('button',{name:'Retry'}).count(),1,'Filtering hid the refresh failure');
  await notice.getByRole('button',{name:'Retry'}).click();
  await page.waitForFunction(()=>document.querySelector('#owner-panel .owner-notice')?.dataset.kind!=='error');
  assert.equal(await owner.locator('.owner-row').count(),1);
 });
 await scenario('closing and reopening revalidates access without showing cached report summaries',async({page,owner,notice,open})=>{
  await owner.getByRole('searchbox').fill('Library');
  await owner.getByRole('button',{name:'Return to campus map'}).click();
  await page.evaluate(()=>fixture.delay('GET'));await open();
  assert.equal(await owner.locator('.owner-row').count(),0,'Unverified cached summaries exposed on reopening');
  assert.equal(await owner.getByRole('searchbox').isVisible(),false);
  const req=await page.evaluate(()=>fixture.latest().index);await page.evaluate(req=>fixture.release(req,503),req);
  await notice.getByRole('button',{name:'Retry'}).waitFor();
  assert.equal(await owner.locator('.owner-row').count(),0,'Unverified cache exposed after reconnect failure');
  await notice.getByRole('button',{name:'Retry'}).click();
  await owner.locator('.owner-row[data-report=b]').waitFor();
  assert.equal(await owner.locator('.owner-row').count(),1);
  assert.equal(await owner.getByRole('searchbox').inputValue(),'Library');
 });
 await scenario('older detail response cannot undo a successful pending status update',async({page,owner})=>{
  await owner.locator('.owner-row[data-report=a]').click();
  const select=owner.getByRole('combobox',{name:'Report status'});
  await page.evaluate(()=>fixture.delay('PATCH','a'));await select.selectOption('In progress');
  const patch=await page.evaluate(()=>fixture.latest().index);
  await owner.getByRole('button',{name:'← Back to reports'}).click();
  await page.evaluate(()=>fixture.delay('GET','a',true));await owner.locator('.owner-row[data-report=a]').click();
  const get=await page.evaluate(()=>fixture.latest().index);
  await page.evaluate(patch=>fixture.release(patch),patch);
  await page.evaluate(get=>fixture.release(get),get);
  await select.waitFor();assert.equal(await select.inputValue(),'In progress');
  assert.equal(await select.isDisabled(),false);
  assert.equal(await page.evaluate(()=>fixture.requests().filter(r=>r.method==='PATCH').length),1);
 });
 await scenario('detail refresh locks competing status update, and Back can keep refresh alive',async({page,owner})=>{
  await owner.locator('.owner-row[data-report=a]').click();
  const select=owner.getByRole('combobox',{name:'Report status'});
  await page.evaluate(()=>{fixture.delay('GET');fixture.add();});await owner.getByRole('button',{name:'Refresh'}).click();
  assert.equal(await select.isDisabled(),true,'Status can be edited while the inbox refresh owns the row');
  const req=await page.evaluate(()=>fixture.latest().index);
  await owner.getByRole('button',{name:'← Back to reports'}).click();
  assert.equal(await page.evaluate(req=>fixture.release(req),req),true);
  await owner.locator('.owner-row[data-report=c]').waitFor();
  assert.equal(await owner.locator('.owner-row').count(),3);
 });
 await scenario('authentication redirect and PATCH denial clear private rows even after Back',async({page,owner,notice})=>{
  await owner.locator('.owner-row[data-report=a]').click();
  await page.evaluate(()=>fixture.delay('PATCH','a'));
  await owner.getByRole('combobox',{name:'Report status'}).selectOption('Resolved');
  const patch=await page.evaluate(()=>fixture.latest().index);
  await owner.getByRole('button',{name:'← Back to reports'}).click();
  await page.evaluate(patch=>fixture.release(patch,403),patch);
  await notice.getByRole('button',{name:'Sign in again'}).waitFor();
  assert.equal(await owner.locator('.owner-row').count(),0);
  await owner.getByRole('button',{name:'Refresh'}).click();await owner.locator('.owner-row').first().waitFor();
  await page.evaluate(()=>fixture.delay('GET'));await owner.getByRole('button',{name:'Refresh'}).click();const get=await page.evaluate(()=>fixture.latest().index);
  await page.evaluate(get=>fixture.release(get,200,true),get);
  await notice.getByRole('button',{name:'Sign in again'}).waitFor();
  assert.equal(await owner.locator('.owner-row').count(),0);
 });
 await scenario('closed detail remains absent until fresh owner-authorized request succeeds',async({page,owner,notice,open})=>{
  await owner.locator('.owner-row[data-report=b]').click();await owner.getByRole('heading',{name:'Library',exact:true}).waitFor();
  await owner.getByRole('button',{name:'Return to campus map'}).click();
  await page.waitForFunction(()=>document.querySelector('#owner-panel section img')===null);
  await page.evaluate(()=>fixture.delay('GET','b'));await open();
  assert.equal(await owner.locator('section img').count(),0);const get=await page.evaluate(()=>fixture.latest().index);
  await page.evaluate(get=>fixture.release(get,401),get);
  await notice.getByRole('button',{name:'Sign in again'}).waitFor();
  assert.equal(await owner.locator('section img').count(),0);
 });
  await scenario('small owner inbox has reachable 44px controls and no dialog width overflow',async({page,owner})=>{
  const box=await owner.boundingBox();
  assert.ok(box.x>=0&&box.x+box.width<=320+1,JSON.stringify(box));
  assert.equal(await owner.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  const close=await owner.getByRole('button',{name:'Return to campus map'}).boundingBox();
  assert.ok(close.width>=44&&close.height>=44,JSON.stringify(close));
  for(const b of await owner.locator('button').all()){
   if(!await b.isVisible())continue;
   const r=await b.boundingBox();assert.ok(r.height>=44,JSON.stringify(r));
  }
  // Sidebar is intentionally horizontally scrollable. Focusing the final
  // action must reveal it without shifting the modal offscreen.
  const logout=owner.getByRole('button',{name:'Sign out'});await logout.focus();
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset.tool),'logout');
  const r=await logout.boundingBox();assert.ok(r.x>=box.x-1&&r.x+r.width<=box.x+box.width+1,JSON.stringify(r));
 },320);
  }finally{await browser.close();}
 console.log(JSON.stringify({kind:'actual ownerPanel/CSS, synthetic request lifecycle',baseline,results},null,2));
 if(baseline?results.every(r=>r.pass):results.some(r=>!r.pass))process.exitCode=1;
})().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
