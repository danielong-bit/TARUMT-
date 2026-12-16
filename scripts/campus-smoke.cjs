const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const prod=process.env.PRODUCTION==='1';
const options={executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,
 args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']};
(async()=>{
 const b=await chromium.launch(options);
 try{
  const p=await b.newPage({viewport:{width:960,height:540}}),errors=[],net=[];
  p.setDefaultTimeout(150000); await p.context().setOffline(true);
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,200))});
  p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,400));console.log(m.text().slice(0,230));}});
  p.on('request',r=>{if(/^https?:/.test(r.url()))net.push(r.url())});
  await p.goto('file://'+path.resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html')+'?lite=1'+(prod?'':'&qa=1&stills=1&fast=1'));
  await p.waitForFunction(()=>!document.querySelector('#roof-start').disabled);
  let report={prod};
  if(prod){
   assert.equal(await p.evaluate(()=>typeof window.__campus),'undefined');
   await p.waitForTimeout(1400);
   if(process.env.COVER)await p.screenshot({path:process.env.COVER});
   const activation=await p.evaluate(()=>{
     document.querySelector('#play-film').click();
     return document.body.classList.contains('in-film')&&document.getElementById('entry').hidden;
   });assert(activation);
   await p.waitForFunction(()=>!document.body.classList.contains('in-film'));
   report.filmReturned=true;
   await p.evaluate(()=>document.querySelector('#roof-start').click());
   await p.waitForFunction(()=>document.getElementById('entry').hidden);
   await p.keyboard.press('t');await p.keyboard.down('w');await p.waitForTimeout(1600);await p.keyboard.up('w');
  }else{
   const {framePose}=await import('../src/trailer-route.mjs');
   const frames=Array.from({length:480},(_,i)=>framePose(i/24));
   report=await p.evaluate(frames=>{
    const q=window.__campus;const failures=q.arrivals().filter(n=>!n.ready);
    let checked=0,roof=0;
    for(const {x,z,cut} of frames){
     const id=cut===1?q.supportsAt(x,z).find(k=>k.id.startsWith('arena.rim.')||k.id==='arena.sky-field')?.id:'ground';
     if(!id||!q.teleport(x,z,id))throw Error('Blocked at frame '+checked+' '+x+' '+z);
     if(cut===1)roof++;
     checked++;
    }
    document.querySelector('#roof-start').click();
    const start=q.state();
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyT'}));
    for(let i=0;i<5;i++)q.step(50);
    window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
    const end=q.state();
    return {arrivals:q.arrivals().length,failures,checked,roof,started:start.started,support:start.supportId,walk:Math.hypot(end.x-start.x,end.z-start.z),epoch:end.timeline};
   },frames);
   console.log(report);assert(report.started&&report.walk>.19&&report.epoch==='after'&&!report.failures.length);
  }
  await p.keyboard.press('g');
  await p.waitForFunction(()=>document.getElementById('guide-dialog').open);
  report.guide=await p.evaluate(()=>Array.from(document.querySelectorAll('[data-guide-travel]')).map(x=>x.dataset.guideTravel));
  assert(report.guide.includes('track-bend')&&report.guide.includes('arena-sign'));
  await p.evaluate(()=>document.querySelector('[data-guide-travel=arena-sign]').click());
  await p.waitForFunction(()=>!document.getElementById('guide-dialog').open&&document.getElementById('entry').hidden);
  if(!prod)assert.equal(await p.evaluate(()=>__campus.state().x),10.93);
  await p.keyboard.press('p');
  await p.waitForFunction(()=>!document.getElementById('entry').hidden);
  report.offlineRequests=net;report.errors=errors;report.paused=true;
  assert(!net.length&&!errors.length);
  if(process.env.PROOF)fs.writeFileSync(process.env.PROOF,JSON.stringify(report,null,2));
  console.log('PASS',report.guide.length,'map buttons');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
