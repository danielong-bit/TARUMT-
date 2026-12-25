// Actual offline WebGL from QA build (not a reconstruction render). Use:
// TAR_QA=1 npm run build && npm run pack; CHROMIUM_PATH=/usr/bin/chromium
// NODE_PATH=/path/to/node_modules node scripts/yum-service-proof.cjs release/TAR-UMT-The-Campus-After.html /tmp/yum-proof
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const file=path.resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html');
const out=path.resolve(process.argv[3]||'/tmp/yum-service-proof');
const viewport={width:Number(process.env.YUM_WIDTH)||1000,height:Number(process.env.YUM_HEIGHT)||640},errors=[];
const screenshots=process.env.YUM_SHOTS!=='0';
// Synchronous canvas read-back avoids a separate compositor screenshot on software WebGL.
async function captureCanvas(page,name){
 const image=await page.evaluate(()=>document.querySelector('#world canvas').toDataURL('image/jpeg',.88));
 assert(image.startsWith('data:image/jpeg;base64,')&&image.length>4000,'Empty WebGL canvas capture');
 fs.writeFileSync(path.join(out,name),Buffer.from(image.split(',')[1],'base64'));
}
const result={file:path.basename(file),viewport,errors};
const wait=async(p,fn)=>p.waitForFunction(fn,null,{timeout:180000});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 fs.mkdirSync(out,{recursive:true});
 try{
  const page=await browser.newPage({viewport});page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
  await page.context().setOffline(true);page.setDefaultTimeout(180000);
  await page.goto(pathToFileURL(file).href+'?qa=1&stills=1&lite=1&fast=1&autostart=1&look=original',{timeout:180000});
  await wait(page,()=>window.__campus?.state&&window.__campus.state().campusLife.model==='ready');
  await page.evaluate(({width,height})=>{const q=window.__campus;q.lens(70);q.still(-55.48,-18.46,Math.atan2(2.8,-2.36),-.04,0,width,height,'yum-rear');q.step(25);},viewport);
  const get=()=>page.evaluate(()=>window.__campus.state());
  const scene=await get();
  console.log('Block L visible',JSON.stringify(scene.campusLife.visibleActors),JSON.stringify(scene.campusLife.foodService));
  assert.equal(scene.campusLife.foodService.visible,2);
  assert.equal(scene.campusLife.activityStations.filter(a=>a.kind==='queue').length,4);
  assert(scene.campusLife.visibleActors.filter(a=>a.role==='queue').length>=2);
  result.initial={foodService:scene.campusLife.foodService,queue:scene.campusLife.visibleActors.filter(a=>a.role==='queue')};
  if(screenshots)await captureCanvas(page,'yum-queue-actual.jpg');
  // From a bypass position, walk toward a rendered last-in-line customer.
  const tail=result.initial.queue.filter(a=>a.position===1||a.x>-56.6).at(0);
  assert(tail,'Rear queue customer not rendered in normal afternoon');
  await page.evaluate(({z,viewport})=>{const q=window.__campus;q.still(-55.48,z,Math.PI/2,0,0,viewport.width,viewport.height,'yum-rear');q.step(16);},{z:tail.z,viewport});
  const before=await get();assert(Math.abs(before.x+55.48)<.01);
  await page.keyboard.down('w');await page.evaluate(()=>{for(let i=0;i<9;i++)window.__campus.step(55);});await page.keyboard.up('w');
  const contacted=await get();const distance=Math.hypot(contacted.x-tail.x,contacted.z-tail.z);
  result.contact={before:[before.x,before.z],after:[contacted.x,contacted.z],tail:[tail.x,tail.z],distance};
  assert(contacted.x<before.x-.03,'Expected player walk to advance until contact');
  assert(distance>=.65-.002&&distance<1.0,'Player should stop short of visible queue: '+distance);
  await page.keyboard.down('s');await page.evaluate(()=>{for(let i=0;i<6;i++)window.__campus.step(55);});await page.keyboard.up('s');
  const escaped=await get();assert(escaped.x>contacted.x+.15,'Player could not back away from queue');
  result.escape=[escaped.x,escaped.z];
  await page.evaluate(({width,height})=>{const q=window.__campus;q.still(-55.48,-9.04,Math.atan2(2.8,1.65),-.02,0,width,height,'yum-rear');q.step(25);},viewport);
  if(screenshots)await captureCanvas(page,'yum-worker-actual.jpg');
  const after=await page.evaluate(({width,height})=>{const q=window.__campus;q.still(-55.48,-18.46,Math.atan2(2.8,-2.36),-.04,1,width,height,'yum-rear');q.step(25);return q.state();},viewport);
  assert(!after.campusLife.foodService.visible&&!after.campusLife.visibleActors.some(a=>a.role==='queue'));
  result.afterEra={foodService:after.campusLife.foodService,visibleQueue:after.campusLife.visibleActors.filter(a=>a.role==='queue').length};
  assert.equal(errors.length,0,errors.join('\n'));result.pass=true;
 }catch(e){result.pass=false;result.error=String(e?.stack||e);throw e;}
 finally{fs.writeFileSync(path.join(out,'yum-service-proof.json'),JSON.stringify(result,null,2));await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
