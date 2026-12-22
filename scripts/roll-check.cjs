// End-to-end story play on the same offline HTML players receive.
const {chromium}=require('playwright');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const file=pathToFileURL(path.resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html')).href;
const actions=id=>'[data-do="'+id+'"]';

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
  const touch=!!process.env.TOUCH;
  const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1366,height:800},hasTouch:touch,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>{console.error(e);errors.push(e.message);});
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  await page.context().setOffline(true);
  page.setDefaultTimeout(9000);
  const click=sel=>touch?page.tap(sel):page.click(sel);
  const act=id=>click(actions(id));
  const snap=async name=>{
   if(process.env.PROOF_DIR)await page.screenshot({path:path.join(process.env.PROOF_DIR,(touch?'touch-':'')+name+'.jpg'),quality:92});
  };
  const at=async name=>await page.waitForSelector('#roll[open][data-page="'+name+'"]');
  async function focusPhoto(){
   await at('align');
   assert(await page.isDisabled(actions('shutter')));
   await snap('align');
   await page.locator('#focus-dial').fill('0');
   await act('shutter');await at('choice');
  }
  if(process.env.WALK){
   // QA mode advances real movement independently of GPU throughput.
   page.setDefaultTimeout(120000);
   await page.goto(file+'?qa=1&stills=1&fast=1&lite=1');
   await page.waitForFunction(()=>window.__campus);
   await click('#story-start');await act('begin');
   await page.evaluate(()=>__campus.step(40));
   await snap('walk');
   for(let i=0;i<=5;i++){
    if(i===1){
     await page.keyboard.press('j');await at('journal');await act('back');
     await click('#campus-guide');await page.waitForSelector('#guide-dialog[open]');
     await click('#guide-dialog form button');
     await page.keyboard.press('p');await click('#story-start');
    }
    const result=await page.evaluate(()=>{
     document.getElementById('story-action').click();
     return __campus.walkStory(1200);
    });
    console.log('Arrived',result);
    assert.equal(result?.count,i);
    assert.match(result.action,/Open camera/);
    await page.keyboard.press('e');await at('camera');
    if(i<5){
     if(!await page.locator('.find-bird').count())await page.keyboard.press('t');
     await act('expose');await act('next');
    }
   }
   await act('time');await act('develop');
   for(const i of [2,4,0,3,1])await click('[data-index="'+i+'"]');
   await at('message');await act('next');
   await click('#story-action');
   const hall=await page.evaluate(()=>__campus.walkStory(650));
   console.log('Dining hall',hall);
   assert.equal(hall.id,'yum-hall');
   await page.keyboard.press('e');await focusPhoto();
   await act('leave');await at('ending');
   await act('home');await click('#enter');
   assert.equal(await page.evaluate(()=>__campus.state().paused),false);
   assert.deepEqual(errors,[]);
   console.log('Passed the 3D walk, puzzles, ending and free roam.');
   return;
  }
  await page.goto(file+'?photos=1');
  await page.waitForSelector('#story-start:enabled');
  await snap('cover');
  await click('#story-start');
  await at('intro');await snap('intro');await act('begin');
  for(let i=0;i<5;i++){
   await at('camera');
   if(i===0){await snap('camera');await act('time');}
   if(await page.locator('.find-bird').count()===0){
    await act('hint');await act('time');
   }
   await act('expose');
   await at('print');
   if(i===0)await snap('print');
   if(i===1){
    await page.reload();await click('#story-start');
    await at('camera');
    assert.equal(await page.textContent('#roll-heading'),'The courts');
    await act('journal'); await snap('journal');await act('back');
   }else await act('next');
  }
  await at('camera');
  if(!await page.locator(actions('develop')).count())await act('time');
  await act('develop'); await at('develop');await snap('puzzle');
  const select=i=>click('[data-index="'+i+'"]');
  for(let i=0;i<5;i++)await select(i);
  assert.match(await page.textContent('#order-status'),/Not quite/);
  await act('clear');
  for(const i of [2,4,0,3,1])await select(i);
  await at('message');await act('next');await focusPhoto();
  await act('send');await at('ending');await snap('ending');
  await act('another');await act('leave');
  await at('ending');
  assert.match(await page.textContent('#roll'),/2 \/ 2 endings/);
  await act('home');await page.reload();await click('#story-start');await at('ending');
  await act('restart');await at('intro');
  await act('begin');await at('camera');
  assert.equal(await page.textContent('#roll-heading'),'Gate 2');
  assert.deepEqual(errors,[]);
  console.log('Passed offline on '+(touch?'touch':'desktop')+': 5 frames, save/reload, journal, puzzle retry, both endings and replay.');
 } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
