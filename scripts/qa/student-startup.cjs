// CHROMIUM_PATH=/path/to/chromium node scripts/qa/student-startup.cjs before.glb after.glb ...
// Cold, isolated profiles on one loopback server per trial. Compare GLBs on
// this checkout. CAMPUS_ROOT picks a release and CAMPUS_SERVER can override
// just the server script so the packed page stays constant between trials.
const {chromium}=require('playwright');
const {readFileSync,writeFileSync}=require('node:fs');
const {once}=require('node:events');
const assert=require('node:assert/strict');
const {basename,resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const root=resolve(process.env.CAMPUS_ROOT||'.');
const serverPath=process.env.CAMPUS_SERVER||resolve(root,'scripts/serve-campus.mjs');

async function trial(filename){
 const {campusServer}=await import(pathToFileURL(serverPath));
 const base=readFileSync(resolve(root,'play/index.html'),'utf8');
 const embedded=readFileSync(resolve(root,'src/assets/student-yuri.glb')).toString('base64');
 const model=readFileSync(filename);
 assert.ok(base.includes(embedded),'Build and pack first');
 const html=base.replace(embedded,()=>model.toString('base64'));
 const server=campusServer(html,null,model).listen(0,'127.0.0.1');
 await once(server,'listening');
 const mbps=Number(process.env.MBPS||5),latency=80;
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
   args:['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  // Diagnostic run only. Reading pixels back from GL stalls the GPU and
  // invalidates timings, so report counters instead of times in this mode.
  if(process.env.FRAME){
   await page.addInitScript(()=>{
    // Keep the native performance timeline, animation and network clocks.
    const RealDate=Date,instant=RealDate.parse('2026-12-27T06:00:00Z');
    window.Date=class extends RealDate{
     constructor(...args){super(...(args.length?args:[instant]));}
     static now(){return instant;}
    };
    performance.setResourceTimingBufferSize(3000);
    const proto=WebGL2RenderingContext.prototype;
    let links=0,draws=0;
    for(const key of ['linkProgram','drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','fenceSync']){
     const call=proto[key];
     proto[key]=function(...args){
      if(key==='linkProgram')links++;
      if(key.startsWith('draw'))draws++;
      if(key==='fenceSync'&&!window.qaFrame&&performance.getEntriesByName('campus-walking-shaders-ready','mark').length){
       window.qaFrame={links,draws,width:this.drawingBufferWidth,height:this.drawingBufferHeight,png:this.canvas.toDataURL()};
      }
      return call.apply(this,args);
     };
    }
   });
  }
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency,downloadThroughput:mbps*125000,uploadThroughput:125000});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('Couldn’t load texture'))errors.push(m.text().slice(0,130));});
  await page.addInitScript(()=>{
   document.addEventListener('close',e=>{
    if(e.target.id==='loading-view')performance.mark('qa-ready');
   },true);
  });
  page.setDefaultTimeout(240000);
  await page.goto('http://127.0.0.1:'+server.address().port+'/#public',{waitUntil:'commit'});
  await page.locator('#fr-public').waitFor();
  await page.locator('#loading-view').waitFor({state:'hidden'});
  await page.tap('#fr-public');
  await page.waitForSelector('#fr-open');
  await page.waitForFunction(()=>!document.querySelector('#loading-view').open&&!document.querySelector('.oa-curtain'));
  const result=await page.evaluate(()=>{
   const doc=performance.getEntriesByType('navigation')[0];
   const models=performance.getEntriesByType('resource').filter(r=>r.name.includes('/campus-assets/student-'));
   if(models.length!==1)throw Error('Expected one student model request, got '+models.length);
   const [glb]=models;
   const mark=name=>Math.round(performance.getEntriesByName(name,'mark')[0]?.startTime);
   return {modelBytes:glb.encodedBodySize,pageBytes:doc.encodedBodySize,docEnd:Math.round(doc.responseEnd),
    modelEnd:Math.round(glb.responseEnd),modelMs:Math.round(glb.responseEnd-glb.startTime),
    geometry:mark('campus-walking-geometry-ready'),actors:mark('campus-actors-ready'),
    shaders:mark('campus-walking-shaders-ready'),frame:mark('campus-walking-frame-submitted-and-warmup-drained'),
    ready:mark('qa-ready'),gate:Math.round(performance.now()),room:document.querySelector('#fr-open').textContent};
  });
  if(process.env.TRACE)console.log(await page.evaluate(()=>performance.getEntriesByType('mark').map(e=>[e.name,Math.round(e.startTime)])));
  if(process.env.SHOT)await page.screenshot({path:process.env.SHOT});
  assert.ok(result.modelBytes>0&&result.ready>0&&result.gate>=result.ready);
  assert.match(result.room,/Campus/);
  assert.deepEqual(errors,[]);
  if(process.env.FRAME){
   const {png,...counts}=await page.evaluate(()=>window.qaFrame);
   assert.ok(counts.links>0&&counts.draws>0&&png.startsWith('data:image/png;base64,'));
   writeFileSync(process.env.FRAME,Buffer.from(png.split(',')[1],'base64'));
   console.log(JSON.stringify({...counts,room:result.room}));
  }else console.log(JSON.stringify({file:basename(filename),mbps,latency,...result}));
 }finally{await browser?.close();server.shutdown();}
}
(async()=>{
 delete process.env.CAMPUS_PUBLIC_ORIGIN;
 process.env.CAMPUS_ICE_SERVERS='[]';
 const list=process.argv.slice(2);
 for(const file of list.length?list:[resolve(root,'src/assets/student-yuri.glb')])await trial(file);
})().catch(e=>{console.error(e);process.exitCode=1;});
