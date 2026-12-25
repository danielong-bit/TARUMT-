// Actual production public map keyboard path, no QA hooks.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const [file,out]=process.argv.slice(2),fixed=process.env.SEARCH_EXPECT==='fixed',report={sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),mode:fixed?'fixed':'baseline',steps:[],checks:[],errors:[]};
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:800,height:600},deviceScaleFactor:1,reducedMotion:'reduce'});
 await page.context().setOffline(true);page.setDefaultTimeout(240000);page.on('pageerror',e=>report.errors.push(e.message));
 const state=()=>page.evaluate(()=>{const id=x=>document.getElementById(x),a=document.activeElement;return {focus:a?.id||a?.tagName,section:id('oa-panel').hidden?null:id('oa-panel').dataset.section,query:id('oa-query').value,title:id('oa-panel').querySelector('.oa-title strong')?.innerText??null,firstResult:id('oa-panel').querySelector('.oa-result')?.innerText??null,loading:id('loading-view').open,error:id('loading-view').hasAttribute('data-error'),map:!id('campus-portal').hidden};});
 const add=async name=>{const s=await state();assert(!s.error&&s.map,JSON.stringify(s));report.steps.push({name,...s});console.log(name,JSON.stringify(s));return s;};
 const check=(name,result)=>{report.checks.push({name,ok:!!result});if(fixed)assert(result,name);};
 await page.goto(pathToFileURL(path.resolve(file)).href+'?lite=1',{waitUntil:'commit'});
 await page.waitForFunction(()=>document.getElementById('oa-stage')?.getClientRects().length&&!document.getElementById('loading-view')?.open&&!document.querySelector('.oa-curtain'));
 await page.locator('#oa-stage').focus();await page.keyboard.press('/');await page.locator('#oa-query').fill('Library');
 await page.locator('#oa-panel .oa-result').first().waitFor({state:'visible'});let s=await add('keyboard search Library');assert.match(s.firstResult,/Library/i);check('slash focuses search',s.focus==='oa-query');
 await page.keyboard.press('Enter');await page.locator('#oa-panel[data-section=place]').waitFor({state:'visible'});s=await add('Enter selects Library');assert.match(s.title,/Library/i);check('chosen place puts keyboard focus on Walk from here',s.focus==='oa-walk');
 await page.keyboard.press('Tab');s=await add('next Tab from place details');check('next Tab reaches Plan a route here',s.focus==='oa-nav-to');
 await page.keyboard.press('Escape');await page.locator('#oa-panel').waitFor({state:'hidden'});s=await add('Escape closes place');check('Escape returns focus to map stage',s.focus==='oa-stage');
 await page.locator('#oa-stage').focus();await page.keyboard.press('/');await page.locator('#oa-query').fill('no matching campus landmark xyzzy');
 await page.waitForFunction(()=>document.getElementById('oa-panel').innerText.includes('No matching places found'));await page.keyboard.press('Enter');s=await add('Enter with no matching place');check('no result does not navigate or drop search focus',s.section==='search'&&s.focus==='oa-query'&&!s.loading);
 await page.keyboard.press('Escape');await page.locator('#oa-panel').waitFor({state:'hidden'});s=await add('Escape closes search');check('Escape from search returns to map stage',s.focus==='oa-stage');
 await page.locator('#oa-stage').focus();await page.keyboard.press('/');await page.locator('#oa-query').fill('Library');await page.locator('#oa-panel .oa-result').first().waitFor({state:'visible'});
 await page.locator('#oa-panel .oa-result').first().focus();await page.keyboard.press('Enter');await page.locator('#oa-panel[data-section=place]').waitFor({state:'visible'});s=await add('Enter on focused Library result button');check('focused result button also transfers to Walk action',s.focus==='oa-walk');
 await page.locator('#oa-close').focus();await page.keyboard.press('Enter');await page.locator('#oa-panel').waitFor({state:'hidden'});s=await add('keyboard Close place panel');check('keyboard Close returns focus to map stage',s.focus==='oa-stage');
 await page.locator('#oa-stage').focus();await page.keyboard.press('/');await page.locator('#oa-query').fill('Library');await page.locator('#oa-panel .oa-result').first().waitFor({state:'visible'});await page.keyboard.press('Enter');await page.locator('#oa-panel[data-section=place]').waitFor({state:'visible'});
 await page.locator('#oa-nav-to').focus();await page.keyboard.press('Enter');await page.locator('#oa-panel[data-section=nav]').waitFor({state:'visible'});s=await add('keyboard Plan route to Library');check('route form focuses its From control',s.focus==='oa-from');check('route destination remains Library',await page.locator('#oa-to').inputValue()==='library');
 await page.keyboard.press('Escape');await page.locator('#oa-panel').waitFor({state:'hidden'});s=await add('Escape closes route planner');check('Escape from route returns focus to map stage',s.focus==='oa-stage');
 assert.deepEqual(report.errors,[]);report.pass=true;report.allChecks=report.checks.every(c=>c.ok);
 }catch(e){report.pass=false;report.failure=e.stack;console.error(e.message);process.exitCode=1;}finally{fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=2});
