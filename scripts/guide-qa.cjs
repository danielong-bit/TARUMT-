const {chromium}=require('playwright'),{resolve}=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const receipts=[];
 for(const touch of [false,true]){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--single-process','--no-zygote']});
  const context=await browser.newContext({viewport:touch?{width:390,height:844}:{width:1280,height:800},hasTouch:touch,isMobile:touch});
  await context.setOffline(true);const p=await context.newPage(),errors=[],http=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))http.push(r.url())});
  await p.goto('file://'+resolve(process.argv[2])+'?qa=1&fast=1&lite=1');
  await p.waitForFunction(()=>window.__campus, null,{polling:250});
  await (touch?p.locator('#enter').tap():p.locator('#enter').click());
  if(!touch)await p.waitForFunction(()=>!!document.pointerLockElement);
  const before=await p.evaluate(()=>{const q=window.__campus.state();return [q.x,q.z]});
  if(touch)await p.locator('#campus-guide').tap();else await p.keyboard.press('g');
  assert.equal(await p.locator('#guide-dialog').isVisible(),true);
  assert.ok(await p.locator('#guide-stops li').count()>=8);
  assert.ok(await p.evaluate(()=>{const q=document.querySelector('#guide-dialog');const b=q.getBoundingClientRect();return b.width<=innerWidth&&b.height<=innerHeight&&b.x>=0&&b.y>=0&&window.__campus.state().paused}));
  await (touch?p.getByRole('button',{name:'Resume'}).tap():p.getByRole('button',{name:'Resume'}).click());
  await p.locator('#guide-dialog').waitFor({state:'hidden'});
  const after=await p.evaluate(()=>{const q=window.__campus.state();return [q.x,q.z]});
  assert.deepEqual(after,before);assert.deepEqual(errors,[]);assert.deepEqual(http,[]);
  receipts.push({touch,mapReady:true,reopenedSamePosition:true,stops:await p.locator("#guide-stops li").count()});await browser.close();
 }
 console.log(JSON.stringify(receipts));
})().catch(e=>{console.error(e);process.exit(1);});
