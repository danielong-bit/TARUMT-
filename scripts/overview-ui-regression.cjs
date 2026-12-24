// Exercise the offline overview's visible controls on desktop and touch phone.
// CHROMIUM_PATH=/path/to/chrome PROOF_DIR=/tmp/proof node scripts/overview-ui-regression.cjs play/index.html
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const file=path.resolve(process.argv[2]||'play/index.html'),out=path.resolve(process.env.PROOF_DIR||'proof/overview-ui');
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const reports=[];
 try{
  for(const mobile of [false,true]){
   const name=mobile?'mobile':'desktop',viewport=mobile?{width:393,height:852}:{width:1440,height:900},page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
   const errors=[],requests=[],checks=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
   await page.context().setOffline(true);page.setDefaultTimeout(120000);
   const click=id=>page.locator('#oa-'+id).click(),shown=id=>page.locator('#oa-'+id).isVisible(),screenshot=label=>page.screenshot({path:path.join(out,name+'-'+label+'.png')});
   await page.goto(pathToFileURL(file).href+'?lite=1');
   await page.locator('#oa-start').waitFor({state:'visible'});
   await screenshot('start');checks.push('overview loaded');
   await click('home');await click('day');await screenshot('day');checks.push('home and day lighting');
   await page.locator('#oa-query').fill('Library');await page.locator('.oa-result').first().click();
   assert(await shown('walk'));checks.push('search and location card');await screenshot('library');
   await click('nav-to');assert(await shown('from'));assert(await shown('to'));assert(await page.locator('#oa-follow').isEnabled());
   const original=await page.locator('#oa-from').inputValue();await click('swap');assert.equal(await page.locator('#oa-to').inputValue(),original);checks.push('route navigation and swap');await screenshot('route');
   await click('close');await click('tour');await click('tool-weather');await click('t2');assert.match(await page.locator('.oa-clock b').innerText(),/18:45/);checks.push('weather presets');
   await click('close');await click('tour');await click('tool-editor');await click('n0');assert(await shown('draft'));await click('save');await click('undo');assert.equal(await shown('draft'),false);await click('load');assert(await shown('draft'));await click('reset');await click('save');assert.equal(await shown('draft'),false);checks.push('draft edit, undo, persistence and reset');
   await click('close');await click('tour');await click('tool-album');await page.locator('.oa-gallery button').first().waitFor({state:'visible'});checks.push('stock campus album');
   await click('close');await click('more');await click('stats');assert.match(await page.locator('#oa-panel').innerText(),/地图地点/);checks.push('campus data');
   await click('close');await click('more');await click('fix');
   const dialog=page.locator('dialog.oa-dialog[open]');await dialog.waitFor();
   const canvas=dialog.locator('canvas');await canvas.waitFor();await page.waitForFunction(()=>document.querySelector('dialog.oa-dialog[open] canvas')?.width>300);
   await canvas.click();await dialog.locator('textarea').fill('QA offline correction');await dialog.locator('#oa-feedback-local').click();
   await dialog.getByText('已保存到本机',{exact:true}).waitFor();await dialog.locator('#oa-feedback-done').click();
   await click('stats');await click('list');
   await dialog.getByText('QA offline correction',{exact:true}).waitFor();
   const record=dialog.locator('.oa-record').filter({hasText:'QA offline correction'});
   await record.getByText('删除',{exact:true}).click();await record.getByText('确认删除',{exact:true}).click();
   await dialog.getByText('这台设备还没有纠错记录').waitFor();await dialog.locator('#oa-feedback-close').click();checks.push('offline correction save and delete');
   await click('close');await click('start');await page.locator('#campus-portal').waitFor({state:'hidden',timeout:180000});await screenshot('walk');checks.push('walk from main gate');
   // The production package must not expose QA internals.
   assert.equal(await page.evaluate(()=>typeof window.__campus),'undefined');
   reports.push({name,checks,errors,requests});console.log(name,JSON.stringify({checks,errors,requests}));await page.close();
  }
 }finally{fs.writeFileSync(path.join(out,'ui-summary.json'),JSON.stringify(reports,null,2)+'\n');await browser.close();}
 if(reports.some(r=>r.errors.length||r.requests.length))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=2;});
