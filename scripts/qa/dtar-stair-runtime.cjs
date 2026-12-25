// Actual packed QA browser acceptance for the DTAR stair corner / south toe.
// Build TAR_QA=1, never release the QA file. DTAR_BASELINE=1 verifies the old
// reproducible defect; default requires both fixed player approaches.
// Usage: NODE_PATH=... CHROMIUM_PATH=... node scripts/qa/dtar-stair-runtime.cjs QA.html output-dir
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const file=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]||'/tmp/dtar-stair-runtime');
const viewport={width:480,height:300},baseline=process.env.DTAR_BASELINE==='1',lite=process.env.LITE!=='0';
(async()=>{
 fs.mkdirSync(out,{recursive:true});const report={file:path.basename(file),viewport,lite,baseline,errors:[],moves:[]};
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport,reducedMotion:'reduce'});page.on('pageerror',e=>report.errors.push(e.message));await page.context().setOffline(true);
  await page.goto(pathToFileURL(file).href+'?qa=1&stills=1&fast=1&autostart=1&look=original'+(lite?'&lite=1':''),{waitUntil:'domcontentloaded',timeout:240000});
  await page.waitForFunction(()=>window.__campus?.move,null,{timeout:240000});
  const corner=await page.evaluate(()=>{
   const q=window.__campus,at=()=>{const p=q.state();return {x:p.x,y:p.y,z:p.z,support:p.supportId}};
   const teleported=q.teleport(58.413,-10.095,'ground'),before=at();
   q.move(.05,-.05);const after=at();q.move(0,-.05);return {teleported,before,after,next:at()};
  });
  report.corner=corner;assert(corner.teleported);const rise=corner.after.y-corner.before.y;
  if(baseline){assert(rise>.33);assert.equal(corner.after.support,'dtar-exit-south-step-4');}
  else{assert(rise<=.23501);assert.equal(corner.after.support,'dtar-exit-south-step-5');assert.equal(corner.next.support,'dtar-exit-south-step-4');}
  const routes=[{id:'south-center',x:59.97,z:-9.35,dz:-.06,count:100},{id:'north-center',x:59.97,z:-40.29,dz:.06,count:90}];
  if(!baseline)for(const x of [59.37,60.57])routes.push({id:'south-offset-'+x,x,z:-8.09,dz:-.06,count:110});
  for(const r of routes){
   const motion=await page.evaluate(r=>{
    const q=window.__campus,at=()=>{const p=q.state();return {x:p.x,y:p.y,z:p.z,support:p.supportId}};
    const teleported=q.teleport(r.x,r.z,'ground'),start=at(),seen=new Set([start.support]);let last=start,peak=0,maxDrift=0;
    for(let i=0;i<r.count;i++){q.move(0,r.dz);const p=at();seen.add(p.support);peak=Math.max(peak,Math.abs(p.y-last.y));maxDrift=Math.max(maxDrift,Math.hypot(p.x-r.x,p.z-(r.z+(i+1)*r.dz)));last=p;}
    const end=last;for(let i=0;i<r.count;i++){q.move(0,-r.dz);const p=at();peak=Math.max(peak,Math.abs(last.y-p.y));last=p;}
    return {teleported,start,end,returned:last,peak,maxDrift,supports:[...seen]};
   },r);
   report.moves.push({...r,...motion});assert(motion.teleported);
   if(r.id==='south-center'&&baseline){assert.equal(motion.end.support,'ground');assert(Math.abs(motion.end.z+9.77)<.002);}
   else{assert.equal(motion.end.support,'dtar-hall-floor');assert.equal(motion.supports.filter(s=>s.includes('-step-')).length,5);assert(motion.maxDrift<.004);assert(motion.peak<.22);assert.equal(motion.returned.support,'ground');assert(Math.hypot(motion.returned.x-r.x,motion.returned.z-r.z)<.004);}
  }
  if(process.env.DTAR_SHOT==='1'){
   const image=await page.evaluate(({width,height})=>{
    const q=window.__campus;q.still(59.97,-8.65,0,-.19,0,width,height,'ground');q.step(25);return document.querySelector('#world canvas').toDataURL('image/jpeg',.88);
   },viewport);
   assert(image.startsWith('data:image/jpeg;base64,')&&image.length>4000);
   fs.writeFileSync(path.join(out,'dtar-south.jpg'),Buffer.from(image.split(',')[1],'base64'));report.shot='dtar-south.jpg';
  }
  assert.deepEqual(report.errors,[]);report.pass=true;
 }catch(e){report.pass=false;report.error=e.message;process.exitCode=1;console.error(e);}
 finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();}
 console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
