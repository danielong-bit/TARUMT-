// Exercise the actual overview -> guided flight handoff with a non-default look.
// CHROMIUM_PATH=/path/to/chrome node scripts/flight-entry-regression.cjs /path/to/qa.html
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),fs=require('node:fs');
(async()=>{
 const file=path.resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:960,height:540},reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  await page.context().setOffline(true);page.setDefaultTimeout(180000);
  await page.goto(pathToFileURL(file).href+'?qa=1&overview=1&stills=1&fast=1&lite=1');
  const click=id=>page.locator('#'+id).click();
  await click('oa-tour');await click('oa-tool-weather');await click('oa-t3');await click('oa-wx-mist');await click('oa-close');
  await click('oa-tour');await click('oa-go-flight-start');
  await page.waitForFunction(()=>window.__campus?.state().flightMode==='tour');
  const state=()=>page.evaluate(()=>{const q=window.__campus.state();return {weather:q.tourWeather,era:q.target,mode:q.flightMode};});
  const start=await state();assert.deepEqual(start.weather,{weather:'mist',period:'night',speed:1});assert.equal(start.mode,'tour');
  await click('tour-env-label');
  for(const [key,value] of [['weather','clear'],['period','day'],['speed','.75'],['era','1']])await page.locator(`[data-env="${key}"][value="${value}"]`).click();
  const changed=await state();assert.deepEqual(changed.weather,{weather:'clear',period:'day',speed:.75});assert.equal(changed.era,1);
  await click('tour-env-reset');const reset=await state();assert.deepEqual(reset.weather,start.weather);assert.equal(reset.era,0);
  await page.locator('[data-env="weather"][value="rain"]').click();await click('arena-tour-restart');
  const replay=await state();assert.deepEqual(replay.weather,start.weather);
  const result={start,changed,reset,replay,errors};console.log(JSON.stringify(result,null,2));assert.deepEqual(errors,[]);
  if(process.env.PROOF)fs.writeFileSync(process.env.PROOF,JSON.stringify(result,null,2)+'\n');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
