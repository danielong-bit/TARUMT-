// Optional production browser regression. Requires a local Playwright install:
// PLAYWRIGHT_MODULE=playwright CHROMIUM_PATH=/path/to/chromium node scripts/owner-browser-check.mjs public.html owner.html /tmp/owner-proof
// Never uses real logins, visitor uploads or production storage.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdtemp,readFile,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const [publicPath,ownerPath,shots]=process.argv.slice(2);
if(!publicPath||!ownerPath||!shots)throw Error('Supply public HTML, owner HTML, and screenshot directory');
const playwright=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const chromium=playwright.chromium??playwright.default.chromium;
const temp=await mkdtemp(join(tmpdir(),'studio-browser-'));
const fixtureEmail='owner@example.invalid';
const pixel='/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAcFBQYFBAcGBgYIBwcICxILCwoKCxYPEA0SGhYbGhkWGRgcICgiHB4mHhgZIzAkJiorLS4tGyIyNTEsNSgsLSz/2wBDAQcICAsJCxULCxUsHRkdLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCz/wAARCABaAKADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD2Oiiiug5gooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAp6JvzzjFMqaD+Ksq0nGDaLppOSTDyP8Aa/SjyP8Aa/SpaK8/6xU7nX7KHYi8j/a/SjyP9r9Kloo+sVO4eyh2IvI/2v0o8j/a/SpaKPrFTuHsodipRRRXqnCFFFFAEkShs5Gak8pPSmwfxVLXJUk1J2ZpFKwzyk9KPKT0p9FRzS7lWQzyk9KPKT0p9FHNLuFkV5VCtgDtTKkm++PpUddcNYoye4VNB/FUNTQfxVniP4bLpfGiWiiivJO4KKKKACiiigCpRRRXunmhRRRQBNB/FUtRQfxVLXHV+JmsdgooorMoKKKKAIJvvj6VHUk33x9Kjrth8KMXuFTQfxV5bRSqR54uI4S5Xc9XoryiiuT6p5m/t/I9Xoryiij6p5h7fyPV6K8ooo+qeYe38j0yivM6K7jmPTKK8zooA9Sg/iqWvKKKxlT5ne5SlZHq9FeUUVPsfMfOer0V5RRR7HzDnPUJvvj6VHXmdFbxVlYhu4UVs/8AFMf9Rb/yHR/xTH/UW/8AIdRz+TK5fMxqK2f+KY/6i3/kOj/imP8AqLf+Q6OfyYcvmY1FbP8AxTH/AFFv/IdH/FMf9Rb/AMh0c/kw5fMxqK2f+KY/6i3/AJDo/wCKY/6i3/kOjn8mHL5mNRWz/wAUx/1Fv/IdH/FMf9Rb/wAh0c/kw5fMxqK2f+KY/wCot/5Do/4pj/qLf+Q6OfyYcvmY1FbP/FMf9Rb/AMh0f8Ux/wBRb/yHRz+TDl8zGorZ/wCKY/6i3/kOj/imP+ot/wCQ6OfyYcvmY1FbP/FMf9Rb/wAh0f8AFMf9Rb/yHRz+TDl8zGorZ/4pj/qLf+Q6P+KY/wCot/5Do5/Jhy+ZjUUUVoSFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAf/9k=';
const publicHtml=await readFile(publicPath,'utf8');
const ownerHtml=await readFile(ownerPath,'utf8');
assert.ok(ownerHtml.includes('Owner Studio shortcuts'));
assert.ok(!publicHtml.includes('Owner Studio shortcuts'),'Owner dashboard must not be in public JS');
assert.ok(!publicHtml.includes('Reset all aerial draft changes'),'Public JS must not contain editor');
await mkdir(shots,{recursive:true});
execFileSync(process.execPath,['scripts/admin-worker.mjs',publicPath,ownerPath,join(temp,'worker.mjs'),createHash('sha256').update(fixtureEmail).digest('hex')]);
const worker=(await import(pathToFileURL(join(temp,'worker.mjs')).href)).default;
const objects=new Map();
const BUCKET={
 async put(key,value,opts){
  const previous=objects.get(key);
  if(previous&&opts.onlyIf.etagDoesNotMatch||opts.onlyIf.etagMatches&&previous?.etag!==opts.onlyIf.etagMatches)return null;
  const item={key,customMetadata:opts.customMetadata,json:()=>JSON.parse(value),etag:String(Number(previous?.etag??0)+1)};
  objects.set(key,item);return item;
 },
 list:()=>({objects:[...objects.values()]}),get:key=>objects.get(key)
};
const env={BUCKET,ASSETS:{fetch:async()=>new Response(publicHtml,{headers:{'Content-Type':'text/html; charset=utf-8'}})}};
const fakeHeaders={'oai-authenticated-user-id':'fixture-owner','oai-authenticated-user-email':fixtureEmail};
let server,browser;
async function waitLoadingReady(page,timeout=240000){
 await Promise.race([
  page.locator('#loading-view').waitFor({state:'hidden',timeout}),
  page.locator('#loading-view[data-error]').waitFor({timeout}).then(async()=>{
   throw Error('Game loading failed: '+await page.locator('#loading-status').textContent());
  })
 ]);
}
try{
 server=createServer(async(req,res)=>{
  try{
   const url='http://127.0.0.1:'+server.address().port+req.url;
   const headers=new Headers(req.headers);
   // Test-only identity injection. Never trust browser-provided identity headers.
   headers.delete('oai-authenticated-user-id');headers.delete('oai-authenticated-user-email');
   if(req.headers.cookie?.split(';').some(s=>s.trim()==='fixture_owner=yes'))Object.entries(fakeHeaders).forEach(([k,v])=>headers.set(k,v));
   const chunks=[];for await(const chunk of req)chunks.push(chunk);
   const response=await worker.fetch(new Request(url,{method:req.method,headers,...(['GET','HEAD'].includes(req.method)?{}:{body:Buffer.concat(chunks)})}),env);
   res.writeHead(response.status,Object.fromEntries(response.headers));
   res.end(Buffer.from(await response.arrayBuffer()));
  }catch(error){console.error(error);res.writeHead(500).end();}
 }).listen(0,'127.0.0.1');
 await once(server,'listening');
 const origin='http://127.0.0.1:'+server.address().port;
 const report=(id,place,note,x,z)=>({version:1,id,place,time:Date.now(),note,view:{mode:'walk',x,z},marks:[{u:.6,v:.5,rx:.1,ry:.15}],scene:'data:image/jpeg;base64,'+pixel,photo:''});
 for(const item of [report('fixture-gate','Gate 2','Uneven road at the gate',2,3),report('fixture-library','Library','Staircase reference',4,5)]){
  const res=await fetch(origin+'/api/corrections',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(item)});assert.equal(res.status,201);
 }
 assert.equal((await fetch(origin+'/admin.js')).status,401);
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),
  args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const context=await browser.newContext({viewport:{width:1280,height:850},reducedMotion:'reduce'});
 await context.addCookies([{name:'fixture_owner',value:'yes',url:origin}]);
 await context.route('https://server.arcgisonline.com/**',route=>route.fulfill({contentType:'image/jpeg',body:Buffer.from(pixel,'base64')}));
 const page=await context.newPage();page.setDefaultTimeout(90000);
 const issues=[];page.on('pageerror',error=>{issues.push(String(error));console.error('Owner page error:',String(error));});
 page.on('response',response=>{if(/\/admin(?:\.js|\?|$)|\/api\/corrections/.test(response.url()))console.log(response.status(),response.url().replace(origin,''));});
 const started=Date.now();
 await page.goto(origin+'/admin?lite=1',{waitUntil:'commit',timeout:90000});
 try{
  await Promise.race([page.locator('#owner-panel .owner-row').first().waitFor({timeout:240000}),page.locator('#loading-view[data-error]').waitFor({timeout:240000}).then(async()=>{throw Error('Owner entry failed: '+await page.locator('#loading-status').textContent());})]);
  await waitLoadingReady(page);
 }catch(error){
  console.error('Owner entry state:',await page.evaluate(()=>({title:document.title,ready:document.readyState,loading:document.querySelector('#loading-status')?.textContent,body:document.body?.innerText.slice(0,300)})).catch(()=>null));
  await page.screenshot({path:join(shots,'owner-entry-failure.png')}).catch(()=>{});
  throw error;
 }
 console.log('Owner Studio displayed in',Date.now()-started,'ms (local software render, not a production benchmark)');
 const headerLayout=await page.evaluate(()=>{
  const title=document.querySelector('#owner-panel h1').getBoundingClientRect(),kicker=document.querySelector('#owner-panel .owner-kicker').getBoundingClientRect();
  return {titleTop:title.top,kickerBottom:kicker.bottom,asideSmall:getComputedStyle(document.querySelector('#owner-panel aside small')).position};
 });
 assert.ok(headerLayout.kickerBottom<=headerLayout.titleTop);
 assert.equal(headerLayout.asideSmall,'static');
 await page.screenshot({path:join(shots,'owner-inbox.png')});
 const owner=page.locator('#owner-panel');
 const search=owner.getByRole('searchbox');
 // Only the inbox is needed for a triage visit. A read must not force
 // either the aerial editor or the walking scene to initialise.
 assert.equal(await page.locator('#oa-owner-dock').count(),0);
 assert.equal(await page.locator('#oa-walk-tools button').count(),0);
 const back=owner.getByRole('button',{name:'← Back to reports'});
 const heading=owner.locator('section h2');
 await owner.getByRole('button',{name:'New 2',exact:true}).click();
 await owner.locator('.owner-row').first().click();
 await heading.waitFor();
 const firstPlace=await heading.textContent();
 await owner.getByRole('button',{name:'Next report'}).click();
 await heading.waitFor();assert.notEqual(await heading.textContent(),firstPlace);
 await owner.getByRole('button',{name:'Previous report'}).click();
 await heading.waitFor();assert.equal(await heading.textContent(),firstPlace);
 await back.click();
 await owner.getByRole('button',{name:'All 2',exact:true}).click();
 await search.fill('Gate 2');
 assert.equal(await owner.locator('.owner-row').count(),1);
 await owner.locator('.owner-row').click();
 await owner.getByRole('combobox',{name:'Report status'}).selectOption('In progress');
 await page.waitForFunction(()=>{const img=document.querySelector('#owner-panel .owner-shot img');return img?.complete&&img.naturalWidth>0;});
 await page.waitForFunction(()=>document.querySelector('#owner-panel .owner-notice').textContent==='Status saved');
 assert.equal(await owner.getByRole('combobox',{name:'Report status'}).inputValue(),'In progress');
 assert.equal(await owner.getByRole('button',{name:'View on campus'}).count(),1);
 await page.screenshot({path:join(shots,'owner-report.png')});
 await owner.getByRole('button',{name:'View on campus'}).click();
 await owner.waitFor({state:'hidden'});
 await page.locator('#oa-owner-dock').getByRole('button',{name:'Inbox',exact:true}).click();
 await owner.getByRole('combobox',{name:'Report status'}).waitFor();
 assert.equal(await owner.getByRole('combobox',{name:'Report status'}).inputValue(),'In progress');
 await owner.getByRole('button',{name:'← Back to reports'}).click();
 assert.equal(await search.inputValue(),'Gate 2');
 await owner.getByRole('button',{name:'Model editor',exact:true}).click();
 const dock=page.locator('#oa-owner-dock');
 await dock.waitFor();await page.locator('#oa-panel[data-section="editor"]').waitFor();
 const slider=page.locator('#oa-range input');
 await slider.evaluate(el=>{el.value=String(Number(el.value)+3);el.dispatchEvent(new Event('change',{bubbles:true}));});
 const edited=await slider.inputValue();
 assert.equal(await page.locator('#oa-undo').isEnabled(),true);
 await dock.getByRole('button',{name:'Inbox',exact:true}).click();
 await owner.waitFor();
 assert.equal(await search.inputValue(),'Gate 2');
 await page.keyboard.press('Escape');
 await owner.waitFor({state:'hidden'});
 assert.equal(await slider.inputValue(),edited);
 await dock.getByRole('button',{name:'Alignment',exact:true}).click();
 await page.locator('#oa-sat-controls').waitFor();
 assert.equal(await slider.inputValue(),edited);
 await dock.getByRole('button',{name:'Models',exact:true}).click();
 await page.locator('#oa-sat-controls').waitFor({state:'hidden'});
 assert.equal(await slider.inputValue(),edited);
 await dock.getByRole('button',{name:'Plan',exact:true}).click();
 await page.locator('.oa-popup[open]').filter({hasText:'Building names and locations'}).getByRole('button',{name:'Close'}).click();
 assert.equal(await slider.inputValue(),edited);
 await dock.getByRole('button',{name:'Local reports',exact:true}).click();
 await page.getByRole('dialog',{name:'My map reports'}).getByRole('button',{name:'Close'}).click();
 assert.equal(await slider.inputValue(),edited);
 await dock.getByRole('button',{name:'Stats',exact:true}).click();
 await page.locator('#oa-panel[data-section="stats"]').waitFor();
 await dock.getByRole('button',{name:'Models',exact:true}).click();
 assert.equal(await slider.inputValue(),edited);
 assert.equal(await page.locator('#oa-undo').isEnabled(),true);
 await page.screenshot({path:join(shots,'owner-editor.png')});
 await dock.getByRole('button',{name:'Explore',exact:true}).click();
 await dock.waitFor({state:'hidden'});
 await page.locator('#oa-start').waitFor();
 await page.locator('#oa-brand').click();
 await owner.waitFor();
 assert.equal(await search.inputValue(),'Gate 2');
 assert.equal(await page.evaluate(()=>performance.getEntriesByType('navigation').length),1);
 await page.setViewportSize({width:390,height:844});
 await page.screenshot({path:join(shots,'owner-mobile.png')});
 const bounds=await owner.boundingBox();
 assert.ok(bounds.x>=0&&bounds.x+bounds.width<=391);
 await owner.getByRole('button',{name:'Return to campus map'}).click();
 await dock.waitFor();
 for(const b of await dock.getByRole('button').all()){
  const bounds=await b.boundingBox();
  assert.ok(bounds.x>=0&&bounds.x+bounds.width<=391&&bounds.y>=0&&bounds.y+bounds.height<=845);
 }
 await page.screenshot({path:join(shots,'owner-mobile-dock.png')});
 assert.deepEqual(issues,[]);
 console.log('PASS: production Worker owner entry, private inbox, search, status update, shared studio tools, editor state, local reports, map return, mobile bounds.');
 // Confirm returning to owner map and starting a real walk needs no new login.
 await page.setViewportSize({width:1280,height:850});
 await dock.getByRole('button',{name:'Explore',exact:true}).click();
 await page.locator('#oa-start').click();
 try{
  await Promise.race([page.locator('#campus-portal').waitFor({state:'hidden',timeout:240000}),page.locator('#loading-view[data-error]').waitFor({timeout:240000}).then(async()=>{throw Error('Walk entry failed: '+await page.locator('#loading-status').textContent());})]);
  await waitLoadingReady(page);
 }catch(error){
  await page.screenshot({path:join(shots,'owner-walk-failure.png')}).catch(()=>{});
  throw error;
 }
 assert.equal(await page.evaluate(()=>performance.getEntriesByType('navigation').length),1);
 assert.deepEqual(issues,[]);
 await page.screenshot({path:join(shots,'owner-walk.png')});
 console.log('PASS: owner map to actual walking game, same navigation/session.');
 await page.getByRole('button',{name:'Owner Studio',exact:true}).click();
 await owner.waitFor();assert.equal(await search.inputValue(),'Gate 2');
 await owner.locator('.owner-row').click();
 await owner.getByRole('button',{name:'Edit nearby model'}).click();
 await page.locator('.oa-review-pin').waitFor();
 assert.equal(await page.locator('#oa-undo').isEnabled(),true);
 assert.equal(await page.evaluate(()=>performance.getEntriesByType('navigation').length),1);
 await page.screenshot({path:join(shots,'owner-nearby-model.png')});
 await dock.getByRole('button',{name:'Inbox',exact:true}).click();
 await heading.waitFor();assert.equal(await heading.textContent(),'Gate 2');
 // Delay one save on the local test server. Reopen while the change is
 // in flight and verify we see the committed state, not an older GET.
 let unblock;
 const held=new Promise(resolve=>{unblock=resolve;});
 await page.route('**/api/corrections?id=*',async route=>{
  if(route.request().method()==='PATCH')await held;
  await route.continue();
 });
 await owner.getByRole('combobox',{name:'Report status'}).selectOption('Resolved');
 await page.keyboard.press('Escape');await owner.waitFor({state:'hidden'});
 await dock.getByRole('button',{name:'Inbox',exact:true}).click();
 await owner.waitFor();unblock();
 const status=owner.getByRole('combobox',{name:'Report status'});
 await status.waitFor();assert.equal(await status.inputValue(),'Resolved');
 assert.deepEqual(issues,[]);
 console.log('PASS: direct walk to inbox, nearby edits, preserved undo and close/reopen during save.');
 await context.close();
 const visitor=await browser.newContext({viewport:{width:1100,height:750},reducedMotion:'reduce'});
 const publicPage=await visitor.newPage();publicPage.setDefaultTimeout(90000);
 const publicIssues=[];publicPage.on('pageerror',error=>publicIssues.push(String(error)));
 await publicPage.goto(origin+'/?lite=1',{waitUntil:'commit',timeout:90000});
 await publicPage.locator('#oa-more').waitFor({timeout:240000});
 await waitLoadingReady(publicPage);
 assert.equal(await publicPage.locator('#oa-owner-dock').count(),0);
 assert.equal(await publicPage.locator('#oa-walk-studio').count(),0);
 await publicPage.locator('#oa-more').click();
 assert.equal(await publicPage.getByRole('button',{name:'Admin login'}).count(),1);
 await publicPage.getByRole('button',{name:'Report map issue'}).click();
 await publicPage.getByRole('textbox',{name:'Issue description'}).waitFor();
 await publicPage.locator('.oa-frame canvas').waitFor();
 await publicPage.getByRole('textbox',{name:'Issue description'}).fill('Browser fixture: local issue report');
 await publicPage.getByRole('button',{name:'Save locally'}).click();
 await publicPage.getByText('Saved locally',{exact:true}).waitFor();
 await publicPage.getByRole('button',{name:'Done',exact:true}).click();
 await publicPage.getByRole('button',{name:'My local reports'}).click();
 const local=publicPage.getByRole('dialog',{name:'My map reports'});
 await local.getByText('Browser fixture: local issue report',{exact:true}).waitFor();
 await publicPage.screenshot({path:join(shots,'visitor-local-reports.png')});
 await local.getByRole('button',{name:'Edit',exact:true}).click();
 await publicPage.getByRole('button',{name:'Submit report',exact:true}).click();
 await publicPage.getByText('Submitted to the site maintainer',{exact:true}).waitFor();
 assert.equal(objects.size,3);
 assert.deepEqual(publicIssues,[]);
 console.log('PASS: public build omits Owner Studio; real report capture, local save/reopen and fixture submission succeed.');
 await visitor.close();
}finally{
 await browser?.close();
 if(server)await new Promise(resolve=>server.close(resolve));
 await rm(temp,{recursive:true,force:true});
}
