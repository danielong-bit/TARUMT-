// Optional production browser regression. Requires a local Playwright install:
// PLAYWRIGHT_MODULE=playwright CHROMIUM_PATH=/path/to/chromium node scripts/owner-browser-check.mjs public.html owner.html /tmp/owner-proof
// Never uses real logins, visitor uploads or production storage.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdtemp,readFile,mkdir,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const [publicPath,ownerPath,shots]=process.argv.slice(2);
if(!publicPath||!ownerPath||!shots)throw Error('Supply public HTML, owner HTML, and screenshot directory');
const playwright=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const shot=async(page,name)=>{if(process.env.OWNER_SHOTS!=='0')await page.screenshot({path:join(shots,name)});};
// Separate stages avoid retaining two expensive software WebGL contexts.
const mode=process.env.OWNER_MODE||'both';
if(!['both','owner','visitor'].includes(mode))throw Error('Invalid OWNER_MODE');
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
 if(mode!=='visitor'){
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
  await shot(page,'owner-entry-failure.png').catch(()=>{});
  throw error;
 }
 console.log('Owner Studio displayed in',Date.now()-started,'ms (local software render, not a production benchmark)');
 const headerLayout=await page.evaluate(()=>{
  const title=document.querySelector('#owner-panel h1').getBoundingClientRect(),kicker=document.querySelector('#owner-panel .owner-kicker').getBoundingClientRect();
  return {titleTop:title.top,kickerBottom:kicker.bottom,asideSmall:getComputedStyle(document.querySelector('#owner-panel aside small')).position};
 });
 assert.ok(headerLayout.kickerBottom<=headerLayout.titleTop);
 assert.equal(headerLayout.asideSmall,'static');
 await shot(page,'owner-inbox.png');
 const owner=page.locator('#owner-panel');
 const search=owner.getByRole('searchbox');
 if(process.env.OWNER_FOCUS_PROBE==='1'){
  const probe={mode:process.env.OWNER_FOCUS_EXPECT||'baseline',checks:[],states:[]};
  const state=()=>page.evaluate(()=>{const a=document.activeElement;return {focus:a?.id||a?.tagName,tool:a?.dataset?.tool??null,insideOwner:!!a?.closest('#owner-panel[open]'),insideEditor:!!a?.closest('#oa-panel[data-section="editor"]:not([hidden])'),insideDock:!!a?.closest('#oa-owner-dock:not([hidden])'),section:document.querySelector('#oa-panel')?.hidden?null:document.querySelector('#oa-panel')?.dataset.section};});
  const record=async(name)=>{const s=await state();probe.states.push({name,...s});return s;};
  const check=(name,ok)=>{probe.checks.push({name,ok:!!ok});if(probe.mode==='fixed')assert(ok,name);};
  const keyboard=async(loc)=>{await loc.focus();await page.keyboard.press('Enter');};
  const dockProbe=page.locator('#oa-owner-dock');
  await keyboard(owner.getByRole('button',{name:'Model editor',exact:true}));await page.locator('#oa-panel[data-section="editor"]').waitFor();
  let s=await record('keyboard model editor from modal');check('model editor focuses actual building selector',s.focus==='oa-part'&&s.insideEditor);
  await page.keyboard.press('Tab');s=await record('next Tab from model editor');check('next Tab remains inside editor',s.insideEditor);
  await keyboard(dockProbe.getByRole('button',{name:'Inbox',exact:true}));await owner.waitFor();s=await record('keyboard Inbox over editor');check('modal receives keyboard focus',s.insideOwner);
  await page.keyboard.press('Escape');await owner.waitFor({state:'hidden'});s=await record('Escape closes overlaid Inbox');check('Escape restores Inbox dock trigger',s.insideDock&&s.tool==='inbox');
  await keyboard(dockProbe.getByRole('button',{name:'Alignment',exact:true}));await page.locator('#oa-sat-controls').waitFor();s=await record('keyboard Alignment');check('Alignment focuses visible opacity control',s.focus==='oa-sat-opacity'&&s.insideEditor);
  await keyboard(dockProbe.getByRole('button',{name:'Models',exact:true}));await page.locator('#oa-sat-controls').waitFor({state:'hidden'});s=await record('keyboard Models');check('Models restores building selector',s.focus==='oa-part'&&s.insideEditor);
  await keyboard(dockProbe.getByRole('button',{name:'Explore',exact:true}));await dockProbe.waitFor({state:'hidden'});s=await record('keyboard Explore');check('Explore focuses campus map stage',s.focus==='oa-stage');
  await keyboard(page.locator('#oa-brand'));await owner.waitFor();await owner.locator('.owner-row').first().waitFor();s=await record('keyboard reopen Owner Studio');check('same navigation reopens modal focus',s.insideOwner);
  probe.pass=probe.checks.every(x=>x.ok);await writeFile(join(shots,'owner-keyboard.json'),JSON.stringify(probe,null,2)+'\n');console.log('OWNER KEYBOARD PROBE',JSON.stringify(probe));
 }

 if(process.env.OWNER_MORE_FOCUS==='1'){
  const probe={mode:process.env.OWNER_MORE_EXPECT||'baseline',checks:[],states:[]};
  const state=()=>page.evaluate(()=>{const a=document.activeElement,dialog=a?.closest('dialog[open]'),panel=a?.closest('#oa-panel[data-section="stats"]:not([hidden])'),dock=a?.closest('#oa-owner-dock:not([hidden])');return {focus:a?.id||a?.tagName,tool:a?.dataset?.tool??null,insideStats:!!panel,insideDock:!!dock,dialog:dialog?.id||dialog?.querySelector('h2')?.textContent||null,section:document.querySelector('#oa-panel')?.hidden?null:document.querySelector('#oa-panel')?.dataset.section};});
  const record=async(name)=>{const s=await state();probe.states.push({name,...s});return s;};
  const check=(name,ok)=>{probe.checks.push({name,ok:!!ok});if(probe.mode==='fixed')assert(ok,name);};
  const keyboard=async(loc)=>{await loc.focus();await page.keyboard.press('Enter');};
  const dockProbe=page.locator('#oa-owner-dock');
  await keyboard(owner.getByRole('button',{name:'Scene statistics',exact:true}));await page.locator('#oa-panel[data-section="stats"]').waitFor();
  let s=await record('statistics from owner modal');check('statistics hands keyboard focus to visible panel',s.insideStats);
  await page.keyboard.press('Tab');s=await record('statistics next Tab');check('next Tab stays in statistics',s.insideStats);
  await keyboard(dockProbe.getByRole('button',{name:'Plan',exact:true}));await page.locator('dialog[open] #oa-dismiss').waitFor();
  s=await record('plan from dock');check('plan receives native modal focus',s.focus==='oa-dismiss');
  // A hidden native dialog may precede its asynchronous close callback.
  await page.evaluate(()=>{const d=document.querySelector('dialog[open] #oa-dismiss').closest('dialog');window.__ownerPlanCloseTrace=[];const note=stage=>window.__ownerPlanCloseTrace.push({stage,focus:document.activeElement?.id||document.activeElement?.tagName,tool:document.activeElement?.dataset?.tool??null});d.addEventListener('close',()=>{note('close');requestAnimationFrame(()=>note('paint'));},{once:true});});
  await page.keyboard.press('Escape');await page.locator('dialog[open] #oa-dismiss').waitFor({state:'hidden'});
  await page.waitForFunction(()=>window.__ownerPlanCloseTrace?.some(e=>e.stage==='paint'));
  probe.planCloseTraces??=[];probe.planCloseTraces.push(await page.evaluate(()=>window.__ownerPlanCloseTrace));
  s=await record('close plan from dock');check('plan close returns to dock Plan',s.insideDock&&s.tool==='review');
  await keyboard(dockProbe.getByRole('button',{name:'Inbox',exact:true}));await owner.waitFor();
  await keyboard(owner.getByRole('button',{name:'Campus plan',exact:true}));await page.locator('dialog[open] #oa-dismiss').waitFor();
  s=await record('plan from owner modal');check('plan from modal gets native focus',s.focus==='oa-dismiss');
  // A hidden native dialog may precede its asynchronous close callback.
  await page.evaluate(()=>{const d=document.querySelector('dialog[open] #oa-dismiss').closest('dialog');window.__ownerPlanCloseTrace=[];const note=stage=>window.__ownerPlanCloseTrace.push({stage,focus:document.activeElement?.id||document.activeElement?.tagName,tool:document.activeElement?.dataset?.tool??null});d.addEventListener('close',()=>{note('close');requestAnimationFrame(()=>note('paint'));},{once:true});});
  await page.keyboard.press('Escape');await page.locator('dialog[open] #oa-dismiss').waitFor({state:'hidden'});
  await page.waitForFunction(()=>window.__ownerPlanCloseTrace?.some(e=>e.stage==='paint'));
  probe.planCloseTraces??=[];probe.planCloseTraces.push(await page.evaluate(()=>window.__ownerPlanCloseTrace));
  s=await record('close plan from modal');check('plan from modal closes to dock Plan',s.insideDock&&s.tool==='review');
  await keyboard(dockProbe.getByRole('button',{name:'Inbox',exact:true}));await owner.waitFor();
  await keyboard(owner.getByRole('button',{name:'Local reports',exact:true}));await page.locator('dialog[open] #oa-feedback-close').waitFor();
  s=await record('local reports from owner modal');check('local reports receives native modal focus',s.focus==='oa-feedback-close');
  // The native dialog becomes hidden before its asynchronous close event.
  // Observe the actual close callback and the next painted focus, not just
  // the disappearance of the dialog.
  await page.evaluate(()=>{const d=document.querySelector('dialog[open] #oa-feedback-close').closest('dialog');window.__ownerLocalCloseTrace=[];const note=stage=>window.__ownerLocalCloseTrace.push({stage,focus:document.activeElement?.id||document.activeElement?.tagName,tool:document.activeElement?.dataset?.tool??null});d.addEventListener('close',()=>{note('close');requestAnimationFrame(()=>note('paint'));},{once:true});});
  await page.keyboard.press('Escape');await page.locator('dialog[open] #oa-feedback-close').waitFor({state:'hidden'});
  await page.waitForFunction(()=>window.__ownerLocalCloseTrace?.some(e=>e.stage==='paint'));
  probe.localCloseTrace=await page.evaluate(()=>window.__ownerLocalCloseTrace);
  s=await record('close local reports from modal');check('local reports closes to dock Local reports',s.insideDock&&s.tool==='local');
  await keyboard(dockProbe.getByRole('button',{name:'Inbox',exact:true}));await owner.waitFor();await owner.locator('.owner-row').first().waitFor();
  probe.pass=probe.checks.every(x=>x.ok);await writeFile(join(shots,'owner-more-keyboard.json'),JSON.stringify(probe,null,2)+'\n');console.log('OWNER MORE KEYBOARD',JSON.stringify(probe));
 }
 await search.fill('Gate 2');
 assert.equal(await owner.locator('.owner-row').count(),1);
 await owner.locator('.owner-row').click();
 await owner.getByRole('combobox',{name:'Report status'}).selectOption('In progress');
 await page.waitForFunction(()=>{const img=document.querySelector('#owner-panel .owner-shot img');return img?.complete&&img.naturalWidth>0;});
 await page.waitForFunction(()=>document.querySelector('#owner-panel .owner-notice').textContent==='Status saved');
 assert.equal(await owner.getByRole('combobox',{name:'Report status'}).inputValue(),'In progress');
 assert.equal(await owner.getByRole('button',{name:'View on campus'}).count(),1);
 await shot(page,'owner-report.png');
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
 await shot(page,'owner-editor.png');
 await dock.getByRole('button',{name:'Explore',exact:true}).click();
 await dock.waitFor({state:'hidden'});
 await page.locator('#oa-start').waitFor();
 await page.locator('#oa-brand').click();
 await owner.waitFor();
 assert.equal(await search.inputValue(),'Gate 2');
 assert.equal(await page.evaluate(()=>performance.getEntriesByType('navigation').length),1);
 await page.setViewportSize({width:390,height:844});
 await shot(page,'owner-mobile.png');
 const bounds=await owner.boundingBox();
 assert.ok(bounds.x>=0&&bounds.x+bounds.width<=391);
 await owner.getByRole('button',{name:'Return to campus map'}).click();
 await dock.waitFor();
 for(const b of await dock.getByRole('button').all()){
  const bounds=await b.boundingBox();
  assert.ok(bounds.x>=0&&bounds.x+bounds.width<=391&&bounds.y>=0&&bounds.y+bounds.height<=845);
 }
 await shot(page,'owner-mobile-dock.png');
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
  await shot(page,'owner-walk-failure.png').catch(()=>{});
  throw error;
 }
 assert.equal(await page.evaluate(()=>performance.getEntriesByType('navigation').length),1);
 assert.deepEqual(issues,[]);
 await shot(page,'owner-walk.png');
 console.log('PASS: owner map to actual walking game, same navigation/session.');
 if(mode==='both')await context.close();
 }
 if(mode!=='owner'){
 const visitor=await browser.newContext({viewport:{width:1100,height:750},reducedMotion:'reduce'});
 const publicPage=await visitor.newPage();publicPage.setDefaultTimeout(90000);
 const publicIssues=[];publicPage.on('pageerror',error=>publicIssues.push(String(error)));
 await publicPage.goto(origin+'/?lite=1',{waitUntil:'commit',timeout:90000});
 await publicPage.locator('#oa-more').waitFor({timeout:240000});
 await waitLoadingReady(publicPage);
 assert.equal(await publicPage.locator('#oa-owner-dock').count(),0);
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
 await shot(publicPage,'visitor-local-reports.png');
 await local.getByRole('button',{name:'Edit',exact:true}).click();
 await publicPage.getByRole('button',{name:'Submit report',exact:true}).click();
 await publicPage.getByText('Submitted to the site maintainer',{exact:true}).waitFor();
 assert.equal(objects.size,3);
 assert.deepEqual(publicIssues,[]);
 console.log('PASS: public build omits Owner Studio; real report capture, local save/reopen and fixture submission succeed.');
 }
}finally{
 await browser?.close();
 if(server)await new Promise(resolve=>server.close(resolve));
 await rm(temp,{recursive:true,force:true});
}
