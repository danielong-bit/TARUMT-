// Production packaged public HTML only, actual controls, no QA teleports.
// PLAYWRIGHT_PATH=... CHROMIUM_PATH=... node scripts/player-ui-flow-check.cjs release/TAR-UMT-The-Campus-After.html /tmp/player-proof
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const file=path.resolve(process.argv[2]),out=process.argv[3]||'/tmp/player-ui-flow';
fs.mkdirSync(out,{recursive:true});
const report={file,publicProduction:true,steps:[],errors:[]};
const save=()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,
  args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 page.setDefaultTimeout(180000);await page.context().setOffline(true);
 page.on('pageerror',e=>report.errors.push(e.message));
 const visible=id=>page.locator('#'+id).isVisible();
 const state=()=>page.evaluate(()=>{const q=id=>document.getElementById(id),shown=id=>!!q(id)&&!q(id).hidden&&q(id).getClientRects().length>0;
  return {loading:!!q('loading-view')?.open,error:!!q('loading-view')?.hasAttribute('data-error'),status:q('loading-status')?.textContent,
   portal:shown('campus-portal'),walking:shown('oa-walk-tools'),entry:shown('entry'),guide:!!q('guide-dialog')?.open,body:document.body.className};
 });
 const step=async(name,f)=>{const t=Date.now();let extra;try{extra=await f();const s=await state();assert(!s.error,s.status);report.steps.push({name,elapsedMs:Date.now()-t,state:s,...(extra??{})});save();console.log('PASS',name);}catch(error){report.steps.push({name,error:error.message,state:await state().catch(()=>null)});save();throw error;}};
 const waitReady=async(mode)=>{
  await page.waitForFunction(mode=>{
   const load=document.querySelector('#loading-view'),portal=document.querySelector('#campus-portal'),walk=document.querySelector('#oa-walk-tools');
   const shown=e=>e&&!e.hidden&&e.getClientRects().length;
   return load?.hasAttribute('data-error')||!load?.open&&(mode==='map'?shown(portal):shown(walk)&&!shown(portal));
  },mode,{timeout:300000});
  const s=await state();assert(!s.error,s.status);return s;
 };
 const click=id=>page.locator('#'+id).click();
 const shot=async name=>{if(process.env.PLAYER_SHOTS==='1')await page.screenshot({path:path.join(out,name+'.png'),timeout:90000});};
 try{
  await step('Offline production map startup',async()=>{await page.goto(pathToFileURL(file).href+'?lite=1',{waitUntil:'commit'});await waitReady('map');assert(!(await visible('owner-panel')));await shot('01-overview');});
  if(process.env.PLAYER_TIMETABLE==='1')await step('Shuttle timetable hierarchy and mobile layout',async()=>{
   await click('oa-more');await click('oa-bus');const panel=page.locator('#oa-panel[data-section="bus"]');await panel.waitFor({state:'visible'});
   const card=panel.locator('.oa-bus-next');assert.match(await card.innerText(),/Next departure/i);assert.match(await card.innerText(),/Published departure only · Not a live ETA/i);
   const selection=panel.locator('[data-bus=schedule]'),direction=panel.locator('[data-bus=direction]'),next=panel.locator('[data-bus=next]');
   assert.equal(await selection.inputValue(),'today');await selection.selectOption('exam_dec26');assert.match(await panel.locator('[data-bus=notice]').innerText(),/No shuttle service/i);assert.equal(await panel.locator('[data-bus=rows] li').count(),0);
   await selection.selectOption('exam_dec24_28_29');await direction.selectOption('inbound');
   assert.match(await panel.locator('[data-bus=status]').innerText(),/Historical \/ selected reference/);
   assert.match(await next.innerText(),/Next listed template departure|No later listed departure/);
   await panel.locator('[data-bus=details] summary').click();assert(await panel.locator('[data-bus=rows] li').count()>0);
   const rects=[];for(const width of [320,390]){await page.setViewportSize({width,height:844});await page.waitForFunction(w=>innerWidth===w,width);const r=await card.boundingBox();assert(r&&r.x>=0&&r.x+r.width<=width&&r.height>44,JSON.stringify(r));rects.push(r);}
   const last=await next.innerText();await shot('01a-shuttle-timetable');await click('oa-close');return {rects,next:last,mode:'historical template, not live ETA'};
  });
  if(process.env.PLAYER_DISCOVERY==='1')await step('Offline player story and real Library route planner',async()=>{
   await click('oa-more');assert.equal(await page.getByRole('button',{name:'Admin login',exact:true}).count(),0);
   await click('oa-story');await page.locator('#oa-panel[data-section="story"]').waitFor({state:'visible'});
   assert.match(await page.locator('#oa-panel').innerText(),/First Lunch/);
   await click('oa-story-route');await page.locator('#oa-panel[data-section="nav"]').waitFor({state:'visible'});
   assert.equal(await page.locator('#oa-to').inputValue(),'library');
   const distance=await page.locator('.oa-distance').innerText();assert.match(distance,/\d+ m/);
   assert(await page.locator('#oa-follow').isEnabled());
   await shot('01b-story-route');await click('oa-close');
   return {distance};
  });
  if(process.env.PLAYER_JOURNAL==='1')await step('Offline opt-in campus visit journal and mobile sheet',async()=>{
   await click('oa-more');await click('oa-visits');
   assert.match(await page.locator('#oa-panel').innerText(),/Explore at your own pace/);
   assert.equal(await page.evaluate(()=>localStorage.getItem('tarumt.visit-journal.v1')),null);
   assert.equal(await page.locator('#oa-panel progress').getAttribute('value'),'0');
   const rects=[];for(const width of [320,390]){
    await page.setViewportSize({width,height:844});await page.waitForFunction(w=>innerWidth===w,width);
    const r=await page.locator('#oa-visit-toggle').boundingBox();assert(r&&r.width>=44&&r.height>=44&&r.x>=0&&r.x+r.width<=width,JSON.stringify(r));rects.push(r);
   }
   await click('oa-visit-toggle');assert.match(await page.locator('#oa-panel').innerText(),/Visit tracking on/);
   assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('tarumt.visit-journal.v1'))),{version:1,enabled:true,visited:[]});
   await shot('01c-visit-journal');await click('oa-visit-back');await click('oa-close');return {rects};
  });
  await step('Walk from Gate 1',async()=>{await click('oa-start');await waitReady('walk');await shot('02-walk');});
  if(process.env.PLAYER_JOURNAL==='1')await step('Live Gate 1 visit is recorded only in opt-in journal',async()=>{
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('tarumt.visit-journal.v1'))?.visited.includes('gate-1'),null,{timeout:180000});
   const journal=await page.evaluate(()=>JSON.parse(localStorage.getItem('tarumt.visit-journal.v1')));assert.deepEqual(journal.visited,['gate-1']);return {journal};
  });
  await step('320px and 390px walking dock is reachable',async()=>{
   const results=[];for(const width of [320,390]){await page.setViewportSize({width,height:844});await page.waitForFunction(w=>innerWidth===w,width);
    results.push(await page.evaluate(()=>{const ids=['oa-guide','oa-back','oa-time','oa-shoot-walk','oa-report','mute','pause'];return ids.map(id=>{const e=document.getElementById(id),r=e.getBoundingClientRect();return {id,x:r.x,y:r.y,w:r.width,h:r.height,right:r.right};});}));
    for(const r of results.at(-1))assert(r.w>=44&&r.h>=44&&r.x>=0&&r.right<=width,JSON.stringify(r));
   }await shot('03-mobile-walk');return {rects:results};
  });
  await step('Menu opens preferences without losing walk',async()=>{
   await click('pause');await page.locator('#entry').waitFor({state:'visible'});await click('options-toggle');await page.locator('#campus-volume').waitFor({state:'visible'});
   assert.equal(await page.locator('#campus-atmosphere').isChecked(),false);
   await page.locator('label').filter({hasText:'Campus ambience (optional)'}).click();
   const slider=page.locator('#campus-volume');await slider.focus();await page.keyboard.press('Home');for(let i=0;i<7;i++)await page.keyboard.press('ArrowRight');
   assert.equal(await slider.inputValue(),'35');
   const prefs=await page.evaluate(()=>JSON.parse(localStorage.getItem('tarumt.player.audio.v1')));
   assert.deepEqual(prefs,{muted:false,volume:.35,atmosphere:true});await shot('04-player-settings');
   await click('enter');await waitReady('walk');return {prefs};
  });
  await step('Mute and open/resume Places',async()=>{
   await click('mute');assert.match(await page.locator('#mute').innerText(),/Sound off/);
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('tarumt.player.audio.v1')).muted),true);
   await click('oa-guide');await page.locator('#guide-dialog').waitFor({state:'visible'});await shot('05-places');
   await page.locator('#guide-dialog form button').click();await waitReady('walk');
  });
  await step('Return to campus overview',async()=>{await click('oa-back');await waitReady('map');await shot('06-overview-return');});
  if(process.env.PLAYER_JOURNAL==='1')await step('Actual journal progress, next Library route and pause',async()=>{
   await click('oa-tour');await click('oa-visits-tour');await page.locator('#oa-panel[data-section="visits"]').waitFor({state:'visible'});
   assert.equal(await page.locator('#oa-panel progress').getAttribute('value'),'1');
   assert.match(await page.locator('#oa-panel').innerText(),/1 of 5/);await click('oa-visit-next');
   assert.equal(await page.locator('#oa-to').inputValue(),'library');assert(await page.locator('#oa-follow').isEnabled());
   const distance=await page.locator('.oa-distance').innerText();assert.match(distance,/\d+ m/);await click('oa-close');
   await click('oa-more');await click('oa-visits');await click('oa-visit-toggle');
   const journal=await page.evaluate(()=>JSON.parse(localStorage.getItem('tarumt.visit-journal.v1')));
   assert.deepEqual(journal,{version:1,enabled:false,visited:['gate-1']});
   assert.match(await page.locator('#oa-panel').innerText(),/Visit tracking paused/);await shot('07-journal-progress');return {distance,journal};
  });
  assert.deepEqual(report.errors,[]);report.pass=true;
 }catch(e){report.pass=false;report.failure=e.stack||e.message;console.error(e.message);await shot('failure').catch(()=>{});process.exitCode=1;}
 finally{save();await browser.close();}
})().catch(e=>{report.pass=false;report.failure=e.stack||e.message;save();process.exitCode=2;console.error(e.message)});
