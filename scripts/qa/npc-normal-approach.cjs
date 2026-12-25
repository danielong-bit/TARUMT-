// Actual scheduled Rimba walker, ordinary keyboard walking after named guide arrival.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const [file,out]=process.argv.slice(2),report={sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),mode:'QA legal staging; real named guide, actual keyboard and rendered simulation',errors:[]};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:480,height:300},reducedMotion:'reduce'});await page.context().setOffline(true);page.on('pageerror',e=>report.errors.push(e.message));page.setDefaultTimeout(240000);
  await page.goto(pathToFileURL(path.resolve(file)).href+'?qa=1&stills=1&fast=1&lite=1&autostart=1&look=original',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__campus?.state&&window.__campus.state().campusLife.model==='ready');
  const stage=await page.evaluate(()=>{
   const q=window.__campus,n=q.arrivals().find(a=>a.key==='rimba');if(!n?.ready)throw Error('Rimba unavailable');
   q.freeze(true);if(!q.teleport(-114,18.3,'ground'))throw Error('staging blocked');q.view(0,.045);q.resized(320,200);q.step(16);
   const renderer=window.__audit.renderer,render=renderer.render; renderer.render=()=>{};
   try{for(let i=0;i<900;i++){for(const a of q.state().campusLife.visibleActors.filter(a=>a.location==='Rimba walk'&&a.role==='walk')){
    if(Math.hypot(a.x-n.x,a.z-n.z)<=.42&&a.distance>2.35)return {id:a.id,steps:i,arrival:n,candidate:a};}
    q.step(55);
   }throw Error('No scheduled Rimba walker within bounded scan');}finally{renderer.render=render;}
  }); report.staging=stage;
  const setup=await page.evaluate(id=>{
   const q=window.__campus;document.querySelector('#oa-guide').click();const guide=document.querySelector('#guide-dialog'),directory=guide.querySelector('.atlas-index');if(directory?.getAttribute('aria-expanded')!=='true')directory?.click();
   const b=guide.querySelector('[data-guide-travel="rimba"]');if(!guide.open||!b||b.disabled)throw Error('normal guide unavailable');b.click();
   q.resized(320,200);q.step(16);for(let i=0;i<25;i++)q.step(55);
   const s=q.state(),a=s.campusLife.visibleActors.find(v=>v.id===id);if(!a)throw Error('actor not visible');
   const yaw=Math.atan2(s.x-a.x,s.z-a.z);q.view(yaw,.03);
   return {x:s.x,y:s.y,z:s.z,support:s.supportId,bodyHeight:s.height,yaw,actor:a};
  },stage.id);report.setup=setup;
  await page.keyboard.down('w');
  const trajectory=await page.evaluate(id=>{const q=window.__campus,rows=[];for(let i=0;i<42;i++){q.step(40);const s=q.state(),a=s.campusLife.visibleActors.find(v=>v.id===id);rows.push({i,x:s.x,y:s.y,z:s.z,support:s.supportId,actor:a?{x:a.x,y:a.y,z:a.z,distance:Math.hypot(s.x-a.x,s.z-a.z),vertical:Math.abs(s.y-a.y),action:a.action,yielding:a.yielding}:null});}return rows;},stage.id);
  await page.keyboard.up('w');await page.evaluate(()=>window.__campus.step(16));report.trajectory=trajectory;
  const legal=trajectory.filter(r=>r.actor&&r.actor.vertical<.75);
  report.minDistance=legal.length?Math.min(...legal.map(r=>r.actor.distance)):null;
  report.samples=legal.length;report.travel=Math.hypot(trajectory.at(-1).x-setup.x,trajectory.at(-1).z-setup.z);
  if(process.env.NPC_EXPECT==='fixed'){
   assert(report.samples===42&&report.minDistance>=.65-1e-6,'ordinary walking still overlaps body: '+report.minDistance);
   assert(report.travel>3.0,'ordinary walking stopped or deadlocked: '+report.travel);
   assert(trajectory.every(r=>r.support===setup.support),'ordinary approach lost ground support');
   assert.deepEqual(report.errors,[]);
  }
  report.pass=!report.errors.length;
  console.log(JSON.stringify({setup,travel:report.travel,minDistance:report.minDistance,samples:report.samples,errors:report.errors}));
 }catch(e){report.failure=e.stack;report.pass=false;console.error(e.message);process.exitCode=1;}finally{fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=2});
