// Actual packed production browser, never invokes QA pose or fast renderer.
// CHROMIUM_PATH=/tmp/chromium COVER_EXPECT=fixed node scripts/qa/cover-keyboard-runtime.cjs PUBLIC.html proof.json
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const [file,out]=process.argv.slice(2),expect=process.env.COVER_EXPECT==='fixed',report={sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),mode:expect?'fixed':'baseline',steps:[],checks:[],errors:[]};
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:800,height:600},deviceScaleFactor:1,reducedMotion:'reduce'});
  page.setDefaultTimeout(240000);await page.context().setOffline(true);
  page.on('pageerror',e=>report.errors.push(e.message));
  const state=()=>page.evaluate(()=>{const id=x=>document.getElementById(x),active=document.activeElement;return {focus:active?.id||active?.tagName,inside:active?.closest('#places-popover,#options-popover')?.id||null,places:!id('places-popover').hidden,options:!id('options-popover').hidden,entry:!id('entry').hidden,portal:!id('campus-portal').hidden,loading:id('loading-view').open,error:id('loading-view').hasAttribute('data-error'),curtain:!!document.querySelector('.oa-curtain'),volume:id('campus-volume').value};});
  const add=async name=>{const s=await state();assert(!s.error,JSON.stringify(s));report.steps.push({name,...s});console.log(name,JSON.stringify(s));return s;};
  const check=(name,result)=>{report.checks.push({name,ok:!!result});if(expect)assert(result,name);};
  const focus=async id=>{await page.locator('#'+id).focus();assert.equal((await state()).focus,id, 'actual focused element');};
  const open=(kind)=>page.waitForFunction(kind=>!document.getElementById(kind+'-popover').hidden&&!document.getElementById('loading-view').open,kind);
  const readyMap=()=>page.waitForFunction(()=>!document.getElementById('loading-view')?.open&&!document.getElementById('campus-portal')?.hidden&&!document.querySelector('.oa-curtain')&&document.getElementById('oa-start')?.getClientRects().length);
  const readyWalk=()=>page.waitForFunction(()=>document.getElementById('campus-portal').hidden&&!document.getElementById('oa-walk-tools').hidden&&!document.getElementById('pause').hidden&&!document.getElementById('loading-view').open&&!document.querySelector('.oa-curtain')&&!document.getElementById('world').classList.contains('preparing'));
  await page.goto(pathToFileURL(path.resolve(file)).href+'?lite=1',{waitUntil:'commit'});await readyMap();
  await page.locator('#oa-start').click();await readyWalk();
  await page.locator('#pause').click();await page.locator('#entry').waitFor({state:'visible'});await page.waitForFunction(()=>!document.getElementById('loading-view').open&&!document.querySelector('.oa-curtain')&&!document.getElementById('entry').hidden&&!document.getElementById('options-toggle').disabled);
  await add('pause');
  await focus('options-toggle');await page.keyboard.press('Enter');await open('options');
  let s=await add('keyboard open options');check('Options receives keyboard focus',s.inside==='options-popover');
  await page.keyboard.press('Tab');s=await add('next Tab after keyboard open');check('next Tab stays in Options',s.inside==='options-popover');
  await focus('campus-volume');s=await add('range focused');check('range really focused',s.focus==='campus-volume');
  await page.keyboard.press('ArrowLeft');s=await add('adjust volume by keyboard');check('native ArrowLeft changes volume without navigation',s.volume==='95'&&s.options&&s.entry&&!s.portal&&!s.loading);
  await page.keyboard.press('Escape');s=await add('Escape from focused range');check('Escape closes Options and restores the trigger',!s.options&&s.focus==='options-toggle'&&s.entry);
  if(s.options)await page.locator('#options-toggle').click();
  await focus('places-toggle');await page.keyboard.press('Enter');await open('places');s=await add('keyboard open Places');check('Places receives keyboard focus',s.inside==='places-popover');
  await page.keyboard.press('Tab');s=await add('next Tab after Places');check('next Tab stays in Places',s.inside==='places-popover');
  await focus('enter-campus');await page.keyboard.press('Escape');s=await add('Escape from focused place');check('Escape closes Places and restores the trigger',!s.places&&s.focus==='places-toggle'&&s.entry);
  if(s.places)await page.locator('#places-toggle').click();
  await focus('enter');await page.keyboard.press('Enter');await readyWalk();s=await add('resume walking');check('normal keyboard resume succeeds',!s.entry&&!s.portal&&!s.loading);
  assert.deepEqual(report.errors,[]);report.pass=true;report.allChecks=report.checks.every(c=>c.ok);
 }catch(e){report.failure=e.stack;report.pass=false;process.exitCode=1;console.error(e.message);}finally{fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=2});
