// Private QA: sample the real cinematic camera across both eras/cuts.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),fs=require('node:fs');
(async()=>{
 const file=path.resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html'),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:640,height:360}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  await page.context().setOffline(true);page.setDefaultTimeout(180000);
  await page.goto(pathToFileURL(file).href+'?qa=1&stills=1&fast=1&lite=1');await page.waitForFunction(()=>window.__campus?.capture);
  const frames=[];for(const t of Array.from({length:61},(_,i)=>i===60?19.99:i/3)){
   const s=await page.evaluate(t=>{const q=window.__campus;q.capture(t);const s=q.state();return {t,x:s.x,y:s.y,z:s.z,yaw:s.yaw,pitch:s.pitch,era:s.timeline,support:s.supportId};},t);
   assert([s.x,s.y,s.z,s.yaw,s.pitch].every(Number.isFinite));frames.push(s);
  }
  assert(frames.some(s=>s.era==='present')&&frames.some(s=>s.era==='after'));assert(frames.some(s=>s.support.startsWith('arena.')));
  assert.deepEqual(errors,[]);const result={samples:frames.length,frames,errors};if(process.env.PROOF)fs.writeFileSync(process.env.PROOF,JSON.stringify(result,null,2)+'\n');console.log('Cinematic QA sampled',frames.length,'frames, no errors.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
