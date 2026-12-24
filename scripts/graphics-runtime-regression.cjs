// Real WebGL context loss and restoration in an isolated QA browser.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),fs=require('node:fs');
(async()=>{
 const file=path.resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html'),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:640,height:360},reducedMotion:'reduce'}),errors=[],warnings=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text());if(e.type()==='warning')warnings.push(e.text());});page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
  await page.context().setOffline(true);page.setDefaultTimeout(120000);
  await page.goto(pathToFileURL(file).href+'?qa=1&fast=1&lite=1');await page.waitForFunction(()=>window.__audit?.renderer);
  await page.evaluate(()=>document.getElementById('enter').click());await page.waitForFunction(()=>!window.__campus.state().paused);
  const before=await page.evaluate(()=>{const s=window.__campus.state();return {x:s.x,y:s.y,z:s.z,frame:s.frame};});
  await page.waitForFunction(f=>window.__campus.state().frame>f+2,before.frame,{polling:250});
  await page.evaluate(()=>{const gl=window.__audit.renderer.getContext(),ext=gl.getExtension('WEBGL_lose_context');if(!ext)throw Error('WEBGL_lose_context unavailable');window.__testLoss=ext;ext.loseContext();});
  await page.waitForFunction(()=>window.__audit.renderer.getContext().isContextLost()&&window.__campus.state().paused);
  const lost=await page.evaluate(()=>{const s=window.__campus.state();return {paused:s.paused,frame:s.frame,lost:window.__audit.renderer.getContext().isContextLost()};});
  await page.evaluate(()=>window.__testLoss.restoreContext());await page.waitForFunction(()=>!window.__audit.renderer.getContext().isContextLost(),null,{polling:250});
  await page.waitForFunction(f=>window.__campus.state().frame>f,lost.frame,{polling:250});
  await page.evaluate(()=>document.getElementById('enter').click());await page.waitForFunction(()=>!window.__campus.state().paused);
  await page.keyboard.down('w');try{await page.waitForFunction(p=>{const s=window.__campus.state();return Math.hypot(s.x-p.x,s.z-p.z)>.1;},before,{polling:250,timeout:60000});}finally{await page.keyboard.up('w');}
  const restored=await page.evaluate(()=>{const s=window.__campus.state();return {x:s.x,y:s.y,z:s.z,frame:s.frame,paused:s.paused,lost:window.__audit.renderer.getContext().isContextLost(),drawCalls:s.drawCalls};});
  assert(!restored.paused&&!restored.lost&&restored.drawCalls>0);assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  const problems=warnings.filter(w=>/INVALID_(?:OPERATION|VALUE|ENUM)|WebGL:.*sync|not a WebGLSync/i.test(w));assert.deepEqual(problems,[]);
  const result={before,lost,restored,errors,warnings,requests};console.log(JSON.stringify(result,null,2));if(process.env.PROOF)fs.writeFileSync(process.env.PROOF,JSON.stringify(result,null,2)+'\n');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
