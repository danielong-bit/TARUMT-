// Real production HTML: normal walk entry and focused native keyboard actions.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const [file,out]=process.argv.slice(2),fixed=process.env.WALK_KEYS_EXPECT==='fixed',r={sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),fixed,checks:[],errors:[]};
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:800,height:600},deviceScaleFactor:1,reducedMotion:'reduce'});await page.context().setOffline(true);page.setDefaultTimeout(240000);page.on('pageerror',e=>r.errors.push(e.message));
 const readyMap=()=>page.waitForFunction(()=>!document.getElementById('loading-view')?.open&&!document.getElementById('campus-portal')?.hidden&&!document.querySelector('.oa-curtain')&&document.getElementById('oa-start')?.getClientRects().length);
 const readyWalk=()=>page.waitForFunction(()=>document.getElementById('campus-portal').hidden&&!document.getElementById('oa-walk-tools').hidden&&!document.getElementById('pause').hidden&&!document.getElementById('loading-view').open&&!document.querySelector('.oa-curtain')&&!document.getElementById('world').classList.contains('preparing'));
 const state=()=>page.evaluate(()=>{const $=id=>document.getElementById(id),a=document.activeElement;return {focus:a?.id||a?.tagName,focusVisible:a?.matches(':focus-visible'),mute:$('mute').getAttribute('aria-label'),paused:!$('entry').hidden,guide:$('guide-dialog').open,portal:!$('campus-portal').hidden,loading:$('loading-view').open};});
 const check=(name,ok,before,after)=>{r.checks.push({name,ok:!!ok,before,after});console.log(name,ok,JSON.stringify(after));if(fixed)assert(ok,name);};
 const key=async(id,k)=>{await page.keyboard.press('Tab');await page.locator('#'+id).focus();const before=await state();assert.equal(before.focus,id);await page.keyboard.press(k);return [before,await state()];};
 await page.goto(pathToFileURL(path.resolve(file)).href+'?lite=1',{waitUntil:'commit'});await readyMap();await page.locator('#oa-start').click();await readyWalk();
 let [a,b]=await key('mute','Space');check('Space toggles focused Sound once',a.mute!==b.mute&&!b.paused,a,b);
 [a,b]=await key('mute','Enter');check('Enter toggles focused Sound once',a.mute!==b.mute&&!b.paused,a,b);
 [a,b]=await key('pause','Space');check('Space opens focused walking Menu',b.paused&&!b.guide&&!b.portal,a,b);
 if(b.paused){await page.locator('#enter').focus();await page.keyboard.press('Enter');await readyWalk();}
 [a,b]=await key('pause','Enter');check('Enter still opens walking Menu',b.paused,a,b);
 await page.locator('#entry').waitFor({state:'visible'});await page.locator('#enter').focus();await page.keyboard.press('Enter');await readyWalk();
 [a,b]=await key('oa-guide','Space');check('Space opens focused Guide',b.guide,a,b);
 if(b.guide){await page.keyboard.press('KeyG');await readyWalk();}
 [a,b]=await key('oa-guide','Enter');check('Enter still opens Guide',b.guide,a,b);
 await page.locator('#guide-dialog').waitFor({state:'visible'});await page.keyboard.press('KeyG');await readyWalk();
 [a,b]=await key('pause','Enter');check('Enter still opens Menu after Guide',b.paused,a,b);
 await page.locator('#enter').focus();await page.keyboard.press('Enter');await readyWalk();r.pass=r.checks.every(c=>c.ok);assert.deepEqual(r.errors,[]);
}catch(e){r.failure=e.stack;r.pass=false;console.error(e.message);process.exitCode=1;}finally{fs.writeFileSync(out,JSON.stringify(r,null,2)+'\n');await browser.close();}})().catch(e=>{console.error(e);process.exitCode=2});
