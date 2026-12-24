// Real overview controls -> live automatic journey, pause/resume and manual cancel.
// Does not advance simulation with QA step() or directly invoke follow().
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),fs=require('node:fs');
(async()=>{
 const file=path.resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html'),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:640,height:360},reducedMotion:'reduce'}),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
  await page.context().setOffline(true);page.setDefaultTimeout(180000);
  const click=id=>page.locator('#oa-'+id).click(),state=()=>page.evaluate(()=>{const s=window.__campus.state();return {x:s.x,z:s.z,y:s.y,frame:s.frame,paused:s.paused,automatic:s.automaticWalking,support:s.supportId};});
  await page.goto(pathToFileURL(file).href+'?qa=1&overview=1&fast=1&lite=1');
  async function route(from,to){
   await click('tour');await click('tool-nav');await page.locator('#oa-from').selectOption(from);await page.locator('#oa-to').selectOption(to);await click('follow');
   await page.locator('#campus-portal').waitFor({state:'hidden'});await page.waitForFunction(()=>window.__campus?.state().automaticWalking);
  }
  await route('heritage','swimming-pool');const launch=await state(),started=Date.now();
  await page.keyboard.press('b');await page.locator('#campus-portal').waitFor({state:'visible'});const paused=await state();assert(paused.paused);assert(paused.automatic);
  await click('tour');await click('go-resume');await page.locator('#campus-portal').waitFor({state:'hidden'});await page.waitForFunction(()=>!window.__campus.state().paused&&window.__campus.state().automaticWalking);
  await page.waitForFunction(()=>!window.__campus.state().automaticWalking,null,{polling:250,timeout:180000});const arrived=await state();
  const destination=await page.evaluate(()=>window.__campus.arrivals().find(n=>n.key==='swimming-pool'));assert(Math.hypot(arrived.x-destination.x,arrived.z-destination.z)<.005);assert.equal(arrived.support,destination.supportId);
  const elapsedMs=Date.now()-started;console.log('arrived',arrived,elapsedMs);
  await page.keyboard.press('b');await page.locator('#campus-portal').waitFor({state:'visible'});
  await route('swimming-pool','heritage');const reverseStart=await state();await page.keyboard.down('w');
  try{await page.waitForFunction(()=>!window.__campus.state().automaticWalking,null,{polling:250,timeout:30000});}finally{await page.keyboard.up('w');}
  const cancelled=await state();assert(!cancelled.automatic);assert(!cancelled.paused);
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  const result={launch,paused,arrived,elapsedMs,reverseStart,cancelled,errors,requests};console.log(JSON.stringify(result,null,2));if(process.env.PROOF)fs.writeFileSync(process.env.PROOF,JSON.stringify(result,null,2)+'\n');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
