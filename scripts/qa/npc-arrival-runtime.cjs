// Actual local packed QA renderer + normal named guide button. The QA-only
// staging teleport sets a nearby legal viewing position, not the tested jump.
// NPC_BASELINE=1 reproduces the old overlap. Never release QA HTML publicly.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const file=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]||'/tmp/npc-arrival'),baseline=process.env.NPC_BASELINE==='1';
const viewport={width:480,height:300},errors=[];
(async()=>{
 fs.mkdirSync(out,{recursive:true});const report={file:path.basename(file),baseline,viewport,errors};
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport,reducedMotion:'reduce'});await page.context().setOffline(true);page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(240000);
  await page.goto(pathToFileURL(file).href+'?qa=1&stills=1&fast=1&lite=1&autostart=1&look=original',{waitUntil:'domcontentloaded',timeout:240000});
  await page.waitForFunction(()=>window.__campus?.state&&window.__campus.state().campusLife.model==='ready',null,{timeout:240000});
  const setup=await page.evaluate(()=>{
   const q=window.__campus,n=q.arrivals().find(a=>a.key==='rimba');
   if(!n?.ready)throw Error('Missing ready named Rimba arrival');
   q.freeze(true);if(!q.teleport(-114,18.3,'ground'))throw Error('Blocked Rimba staging position');
   q.view(0,.045);q.resized(320,200);q.step(16);
   const s=q.state(),nearDistance=a=>Math.hypot(a.x-n.x,a.z-n.z);
   return {arrival:n,staging:{x:s.x,y:s.y,z:s.z},actors:s.campusLife.visibleActors.filter(a=>a.location==='Rimba walk').map(a=>({...a,arrivalDistance:nearDistance(a)}))};
  });
  report.setup=setup;
  // At staging the nearby route continues naturally, outside its 2.35m
  // yielding radius. Bounded scan waits for a real scheduled walker to reach
  // the existing endpoint, about .314 units from the target (not a test spawn).
  const wait=await page.evaluate(noRender=>{
   const q=window.__campus,n=q.arrivals().find(a=>a.key==='rimba'),renderer=window.__audit.renderer,render=renderer.render;let closest=Infinity,seen=new Set();
   // Optional QA-only acceleration suppresses intermediate draws during the
   // scan, not any NPC movement/collision/time. Always restore real WebGL for
   // the tested live guide frame and screenshot.
   if(noRender)renderer.render=()=>{};
   try{for(let i=0;i<900;i++){
    const s=q.state(),actors=s.campusLife.visibleActors.filter(a=>a.location==='Rimba walk');
    for(const a of actors){const d=Math.hypot(a.x-n.x,a.z-n.z);closest=Math.min(closest,d);seen.add(a.id);
     if(d<=.42&&a.distance>2.35)return {steps:i,closest,seen:[...seen],candidate:{...a,arrivalDistance:d},intermediateDraws:!noRender};}
    q.step(55);
   }
   throw Error('No Rimba walker at arrival within bounded clock scan (closest '+closest+', ids '+[...seen]+')');
   }finally{if(noRender)renderer.render=render;}
  },process.env.NPC_SCAN_NO_RENDER==='1');
  report.wait=wait;
  const result=await page.evaluate(({viewport,id})=>{
   const q=window.__campus,n=q.arrivals().find(a=>a.key==='rimba');
   // Open the real walking guide and choose its authored Teleport button.
   document.querySelector('#oa-guide').click();
   const guide=document.querySelector('#guide-dialog');
   // The atlas opens in map mode; use its actual Places directory control.
   const directory=guide.querySelector('.atlas-index');if(directory?.getAttribute('aria-expanded')!=='true')directory?.click();
   const button=guide.querySelector('[data-guide-travel="rimba"]');
   if(!guide.open||!button||button.disabled||!button.getClientRects().length)throw Error('Normal guide arrival button unavailable');
   button.click();if(guide.open)throw Error('Guide failed to close after travel');
   q.resized(viewport.width,viewport.height);q.step(16);
   const get=()=>{const s=q.state(),actors=s.campusLife.visibleActors.filter(a=>a.id===id||a.location==='Rimba walk');return {x:s.x,y:s.y,z:s.z,support:s.supportId,eyeY:s.eyeY,actors,dialogue:s.studentDialogue,paused:s.paused};};
   const first=get(),image=document.querySelector('#world canvas')?.toDataURL('image/jpeg',.9);
   // Ordinary idle and actual player forward/back mover remain available.
   for(let i=0;i<25;i++)q.step(55);
   const settled=get();const start=q.state();q.move(0,.2);q.move(0,-.2);const back=q.state();
   return {n,first,settled,roundTrip:{drift:Math.hypot(back.x-start.x,back.z-start.z),support:back.supportId},image};
  },{viewport,id:wait.candidate.id});
  const {image,...meta}=result;report.result=meta;
  const {n,first,settled,roundTrip}=result;
  assert(Math.hypot(first.x-n.x,first.z-n.z)<1e-6&&first.support===n.supportId&&Math.abs(first.eyeY-first.y-1.68)<.03&&!first.paused);
  const firstActor=first.actors.find(a=>a.id===wait.candidate.id);
  assert(firstActor,'Walker must remain visible after valid reservation instead of vanishing');
  if(baseline)assert(firstActor.distance<.65,'Expected old transient body overlap below .65');
  else assert(firstActor.distance>=.72-1e-6,'First named arrival frame still overlaps actor: '+firstActor.distance);
  assert(settled.actors.some(a=>a.id===wait.candidate.id&&a.distance>=.65),'Walker must remain present at ordinary conversation distance');
  assert(roundTrip.drift<.003&&roundTrip.support===n.supportId);
  assert.deepEqual(errors,[]);if(process.env.NPC_SHOT==='1'){assert(image?.startsWith('data:image/jpeg;base64,')&&image.length>4000);fs.writeFileSync(path.join(out,'rimba-live-guide.jpg'),Buffer.from(image.split(',')[1],'base64'));}
  report.pass=true;
 }catch(e){report.pass=false;report.error=String(e?.stack||e);console.error(e);process.exitCode=1;}
 finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();}
 console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
