// Use a QA build of the actual single-file game:
// TAR_QA=1 npm run build && npm run pack
// CHROMIUM_PATH=/usr/bin/chromium NODE_PATH=/path/to/node_modules node scripts/yum-service-proof.cjs release/TAR-UMT-The-Campus-After.html /tmp/yum-proof
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const file=path.resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html');
const out=path.resolve(process.argv[3]||'/tmp/yum-service-proof');
const viewport={width:1280,height:720},errors=[];
const result={file:path.basename(file),viewport,errors,views:[]};
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport,serviceWorkers:'block'});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
  page.setDefaultTimeout(180000);
  // Managed Chromium may disable file: URLs. Fulfil just the navigation
  // from the local pack. No request hits a server, even on localhost.
  const url='http://127.0.0.1/game?qa=1&stills=1&lite=1&fast=1&autostart=1&look=original';
  await page.context().route('**/*',route=>{
   const request=route.request();
   if(request.isNavigationRequest()&&request.url()===url)
    return route.fulfill({path:file,contentType:'text/html; charset=utf-8'});
   errors.push('Unexpected external request: '+request.url());
   return route.abort();
  });
  await page.goto(url);
  await page.waitForFunction(()=>window.__campus?.state().campusLife.model==='ready');
  const get=()=>page.evaluate(()=>{
   const {x,z,supportId,campusLife,timeline}=window.__campus.state();
   return {x,z,supportId,campusLife,timeline};
  });
  async function shot(name,x,z,yaw,pitch,lens,floor='yum-rear'){
   await page.evaluate(({x,z,yaw,pitch,lens,floor,width,height})=>{
    const q=window.__campus;
    q.lens(lens);
    q.still(x,z,yaw,pitch,0,width,height,floor);
   },{x,z,yaw,pitch,lens,floor,...viewport});
   const state=await get();
   assert.equal(state.supportId,floor);
   // The QA renderer preserves its drawing buffer. Read it directly so
   // transient story, dialogue and keyboard prompts never cover the scene.
   const image=await page.evaluate(()=>window.__audit.renderer.domElement.toDataURL('image/png'));
   assert(image.startsWith('data:image/png;base64,'));
   fs.writeFileSync(path.join(out,'yum-'+name+'-actual.png'),Buffer.from(image.split(',')[1],'base64'));
   result.views.push({name,x,z,yaw,pitch,lens,floor});
   console.log('Captured',name);
   return state;
  }
  const queueYaw=Math.atan2(2.8,-2.36);
  const scene=await shot('queue',-55.48,-18.46,queueYaw,-.04,70);
  const {visibleActors,activityStations,foodService}=scene.campusLife;
  const queue=visibleActors.filter(a=>a.role==='queue');
  assert.equal(foodService.visible,2);
  assert.equal(activityStations.filter(a=>a.kind==='queue').length,4);
  assert(queue.length>=2);
  result.initial={foodService,queue};
  await shot('worker',-55.48,-9.04,Math.atan2(2.8,1.65),-.02,70);
  await shot('hall',-49.75,3.24,.18,-.07,62,'yum-hall');
  await shot('kiosk',-55.48,-16.86,-.70,-.07,59);
  await shot('tables',-49.75,-18.46,2.775,-.12,54);
  await shot('entry',-42.48,17.45,.69,.115,64,'yum-foyer');

  // Keep real keyboard movement and queue collision. Only these uncaptured
  // frames use a smaller drawing buffer to save software rendering time.
  const tail=queue.find(a=>a.x>-56.6);
  assert(tail,'Rear queue customer not rendered in normal afternoon');
  await page.evaluate(z=>{
   const q=window.__campus;
   q.still(-55.48,z,Math.PI/2,0,0,375,240,'yum-rear');
   q.step(16);
  },tail.z);
  const before=await get();
  assert(Math.abs(before.x+55.48)<.01);
  assert(before.campusLife.visibleActors.some(a=>a.role==='queue'&&a.id===tail.id));
  async function walk(key,steps){
   await page.keyboard.down(key);
   try{
    await page.evaluate(n=>{for(let i=0;i<n;i++)window.__campus.step(55);},steps);
   }finally{await page.keyboard.up(key);}
   return get();
  }
  const contacted=await walk('w',5);
  const distance=Math.hypot(contacted.x-tail.x,contacted.z-tail.z);
  result.contact={before:[before.x,before.z],after:[contacted.x,contacted.z],tail:[tail.x,tail.z],distance};
  assert(contacted.x<before.x-.03,'Expected player walk to advance until contact');
  assert(distance>=.65-.002&&distance<1.0,'Player should stop short of visible queue: '+distance);
  const escaped=await walk('s',4);
  assert(escaped.x>contacted.x+.15,'Player could not back away from queue');
  result.escape=[escaped.x,escaped.z];
  await page.evaluate(yaw=>window.__campus.still(-55.48,-18.46,yaw,-.04,1,375,240,'yum-rear'),queueYaw);
  const after=await get();
  assert.equal(after.timeline,'after');
  assert(!after.campusLife.foodService.visible&&!after.campusLife.visibleActors.some(a=>a.role==='queue'));
  result.afterEra={foodService:after.campusLife.foodService,visibleQueue:after.campusLife.visibleActors.filter(a=>a.role==='queue').length};
  assert.equal(errors.length,0,errors.join('\n'));result.pass=true;
 }catch(e){result.pass=false;result.error=String(e?.stack||e);throw e;}
 finally{fs.writeFileSync(path.join(out,'yum-service-proof.json'),JSON.stringify(result,null,2));await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
