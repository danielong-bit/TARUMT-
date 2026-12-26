// Reproducible, actual packed QA application (TAR_QA=1 npm run build && npm run pack).
// Run only against a separately named QA HTML, never publish that debug build.
// CHROMIUM_PATH=/tmp/chromium PROOF_DIR=/tmp/tarumt-campus-tour node scripts/campus-tour-runtime-proof.cjs /path/qa.html
// Default uses normal film/shaders, fixed 40 ms actual game-controller steps,
// both eras and real WebGL captures from actual reached camera locations. This
// is not real-time performance measurement; use perf-browser-profile.cjs for FPS.
// Optional: FAST=1 (reduced QA film only), LITE=1, ERAS=0 or 1, SHOTS=0, TERMINAL_SHOTS=1,
// START_OVERVIEW=1 (user-facing overview entry), EXTENDED_CITC=1 (director cut), GPU=hardware, REALTIME=1
// (separate normal RAF run of the new tour; no controller stepping or FPS claim).
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const file=path.resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html'),out=path.resolve(process.env.PROOF_DIR||'/tmp/tarumt-campus-tour');
const viewport={width:Number(process.env.SHOT_WIDTH||1000),height:Number(process.env.SHOT_HEIGHT||625)},timeout=Number(process.env.QA_TIMEOUT||360000);
const fast=process.env.FAST==='1',lite=process.env.LITE==='1',software=process.env.GPU!=='hardware',overview=process.env.START_OVERVIEW==='1',shots=process.env.SHOTS!=='0';
const terminalShots=process.env.TERMINAL_SHOTS==='1',extended=process.env.EXTENDED_CITC==='1',selected=extended?'extended-flight':'flight-start';
const eras=(process.env.ERAS||'0,1').split(',').map(Number);
if(!eras.length||new Set(eras).size!==eras.length||eras.some(x=>x!==0&&x!==1))throw Error('ERAS must be 0, 1 or 0,1');
const launch={headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage',...(software?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']:[])]};
const digest=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const query='?qa=1&stills=1'+(fast?'&fast=1':'')+(lite?'&lite=1':'')+(overview?'&overview=1':'');
const report={file,packedSHA256:digest(fs.readFileSync(file)),bytes:fs.statSync(file).size,viewport,softwareRequested:software,fast,lite,overview,extended,terminalShots,simulation:'fixed 40ms actual updateTour steps; no real-time FPS inference',shots,startedAt:new Date().toISOString(),errors:[],runs:[],alternates:[]};
fs.mkdirSync(out,{recursive:true});function save(){const target=path.join(out,'campus-tour-runtime-report.json');fs.writeFileSync(target+'.tmp',JSON.stringify(report,null,2)+'\n');fs.renameSync(target+'.tmp',target);}
// This runs in page context so the giant collider/landmark arrays in state()
// don't get serialized for every sample. Also keep actual rendered orientation.
function compactState(){const s=window.__campus.state(),get=id=>document.getElementById(id);return {x:s.x,y:s.y,z:s.z,yaw:s.yaw,pitch:s.pitch,renderYaw:s.renderYaw,renderPitch:s.renderPitch,eyeY:s.eyeY,flight:s.flight,flightMode:s.flightMode,tourKind:s.tourKind,tourSeconds:s.tourSeconds,tourDuration:s.tourDuration??Number(get('arena-tour-progress').max),paused:s.paused,support:s.supportId,target:s.target,blend:s.blend,weather:s.tourWeather,weatherMix:s.weatherMix,frame:s.frame,drawCalls:s.drawCalls,triangles:s.triangles,film:s.film,chapter:get('arena-tour-chapter')?.textContent,entryNotice:get('entry-help')?.textContent,glLost:window.__audit.renderer.getContext().isContextLost()};}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z),angle=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const sameXZ=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)<.002;
async function main(){
 const {createCampusTour,CAMPUS_TOUR_START,CAMPUS_TOUR_LANDING,CAMPUS_TOUR_DURATION,CAMPUS_TOUR_EXTENDED_DURATION,campusTourChapters}=await import('../src/campus-tour.mjs');
 const {FLIGHT_ROOF}=await import('../src/arena-flight.mjs');
 const {TOUR_DURATION}=await import('../src/arena-tour.mjs');
 const browser=await chromium.launch(launch);
 try{
  const page=await browser.newPage({viewport});page.setDefaultTimeout(timeout);
  page.on('pageerror',e=>report.errors.push('Page: '+e.message));page.on('console',e=>{if(e.type()==='error')report.errors.push('Console: '+e.text());});
  page.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push('Unexpected offline network request: '+r.url());});
  await page.context().setOffline(true);await page.goto(pathToFileURL(file).href+query,{timeout});
  if(overview){await page.waitForFunction(()=>document.querySelector('#oa-tour')&&!document.querySelector('#loading-view').open&&!document.querySelector('.oa-curtain')&&!document.querySelector('#campus-portal').hidden);await page.locator('#oa-tour').click();await page.locator('#oa-go-'+selected).click();await page.waitForFunction(()=>window.__campus?.state().flightMode==='tour'&&document.querySelector('#campus-portal').hidden);}
  else await page.waitForFunction(()=>window.__campus?.flightStep&&window.__audit?.mover&&!document.getElementById('flight-start').disabled);
  const state=()=>page.evaluate(compactState);
  const click=id=>page.evaluate(id=>{const b=document.getElementById(id);if(!b||b.disabled)throw Error('Missing/disabled QA control '+id);b.click();},id);
  report.renderer=await page.evaluate(()=>{const gl=window.__audit.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');return {renderer:gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER),vendor:gl.getParameter(ext?ext.UNMASKED_VENDOR_WEBGL:gl.VENDOR),version:gl.getParameter(gl.VERSION),hardwareConcurrency:navigator.hardwareConcurrency,devicePixelRatio,colliders:window.__campus.state().colliders.length};});save();
  async function heldFrame(era,readPixels=true){return page.evaluate(({era,readPixels})=>{
   const q=window.__campus,s=q.state(),button=document.getElementById('arena-tour-pause');
   if(s.flight==='air'&&button.getAttribute('aria-pressed')!=='true')button.click();
   // Align the gameplay camera smoother to the authored route angle at this
   // reached pose. No alternate camera, teleport or scene change is involved.
   q.view(s.yaw,s.pitch);
   let frames=0;do{q.step(55);frames++;}while(q.state().blend!==era&&frames<15);
   if(q.state().blend!==era)throw Error('Era failed to settle at held actual location');
   const c=document.querySelector('#world canvas'),image=readPixels?c.toDataURL('image/png'):null;
   if((readPixels&&!image.startsWith('data:image/png;base64,'))||c.width<=0||c.height<=0)throw Error('No real WebGL canvas');
   return {image,width:c.width,height:c.height,frames};
  },{era,readPixels});}
  async function capture(run,label,want,terminal){
   let s=await state();assert(!s.paused&&!s.glLost,`Unrenderable pose ${JSON.stringify(s)}`);
   const before={...s};let render=null;
   if(shots&&(!terminalShots||want===0||terminal)){
    const {image,...meta}=await heldFrame(run.era);s=await state();assert(distance(s,before)<.001&&Math.abs(s.tourSeconds-before.tourSeconds)<1e-6,'render hook advanced or repositioned held route');
    assert(Math.abs(s.eyeY-s.y-1.68)<.045,'camera is not eye height');assert(s.drawCalls>0,'No WebGL draw calls');
    if(Number.isFinite(s.renderYaw)&&Number.isFinite(s.renderPitch)){assert(angle(s.renderYaw,s.yaw)<.015,'Rendered heading differs from reached route pose');assert(Math.abs(s.renderPitch-s.pitch)<.015,'Rendered pitch differs from reached route pose');}
    const bytes=Buffer.from(image.split(',')[1],'base64'),name=`${run.era?2126:2026}-${label}.png`;
    assert(bytes.length>6000,'Canvas capture suspiciously small');fs.writeFileSync(path.join(out,name),bytes);render={...meta,file:name,sha256:digest(bytes),bytes:bytes.length};
    if(process.env.HUD_SHOTS==='1'){const name=`${run.era?2126:2026}-${label}-hud.png`;await page.screenshot({path:path.join(out,name)});render.hud=name;}
    if(s.flight==='air')await click('arena-tour-pause');
   }else if(want===0){await heldFrame(run.era,false);s=await state();if(s.flight==='air')await click('arena-tour-pause');}
   run.captures.push({label,want,pose:s,render});save();console.log('capture',run.era,label,s.tourSeconds,[s.x,s.y,s.z].map(v=>v.toFixed(2)).join(','),render?.file||'no screenshot');
  }
  // Captures are tied to actual route simulation at representative times,
  // rather than teleporting to target locations. Includes every chapter and a
  // second Arena Skyfield pose plus the touchdown frame.
  const baseCaptures=[[0,'01-gate1-opening'],[9.6,'02-arena-logo'],[22,'03-arena-facade'],[28.65,'03b-skyfield'],[35.3,'04-dtar'],[50.7,'05-library'],[57.2,'06-yumyum'],[70.2,'07-gate-return'],[83.3,'08-descent'],[CAMPUS_TOUR_DURATION,'08b-touchdown']];
  for(const [index,era] of eras.entries()){
   const run={era,pass:false,captures:[],fixedSteps:0,samples:[],marginFailures:[],marginFailureCount:0,ground:{samples:0,missing:0,minFeetAbove:null,minCameraAbove:null,belowTolerance:0,examples:[]},maxError:0,maxHeadingError:0,maxPitchError:0};report.runs.push(run);save();
   if(!overview||index>0)await click(selected);
   let s=await state();assert.equal(s.flightMode,'tour');assert.equal(s.flight,'air');assert.equal(s.tourKind,extended?'campus-extended':'campus');assert.equal(s.tourDuration,extended?CAMPUS_TOUR_EXTENDED_DURATION:CAMPUS_TOUR_DURATION);assert(sameXZ(s,CAMPUS_TOUR_START),`Default Guided Tour must start at Gate 1: ${JSON.stringify(s)}`);assert.equal(s.support,'ground');
   const {startY,padY}=await page.evaluate(({start,pad})=>{const {mover}=window.__audit,a={},b={};if(!mover.place(a,start)||!mover.place(b,pad))throw Error('Actual start/touchdown support unavailable');return {startY:a.y,padY:b.y};},{start:CAMPUS_TOUR_START,pad:CAMPUS_TOUR_LANDING});
   const tour=createCampusTour(startY,padY,{includeCITC:extended});
   if(extended&&index===0){await click('arena-tour-restart');s=await state();assert.equal(s.tourKind,'campus-extended');assert.equal(s.tourDuration,203);assert(sameXZ(s,CAMPUS_TOUR_START));}
   const captures=extended?[...baseCaptures.slice(0,6),[55,'06-yumyum-approach'],[57.2,'06b-yumyum'],[81.86,'07-west-campus'],[120,'08-citc-facade'],[126,'09-gate2'],[161.8,'10-return'],[190.9,'11-descent'],[tour.duration,'11b-touchdown']]:baseCaptures;
   run.start=s;run.startY=startY;run.padY=padY;
   // The same weather, speed and route for shot comparison between eras.
   await page.evaluate(era=>{for(const [k,v] of [['era',String(era)],['period','dusk'],['weather','wet'],['speed','1']]){const b=document.querySelector(`[data-env="${k}"][value="${v}"]`);if(!b)throw Error('Missing '+k+' control');b.click();}},era);
   // Exercise environment switches at the same reached start before resuming.
   await page.evaluate(()=>{const q=window.__campus;document.querySelector('[data-env=period][value=night]').click();document.querySelector('[data-env=weather][value=rain]').click();const t=q.state().tourWeather;if(t.period!=='night'||t.weather!=='rain')throw Error('Flight environment switch failed');document.querySelector('[data-env=period][value=dusk]').click();document.querySelector('[data-env=weather][value=wet]').click();});
   for(const [want,label] of captures){
    const seg=await page.evaluate(({want,terminal})=>{
     const q=window.__campus,a=window.__audit.mover,rows=[],margin=[],ground={samples:0,missing:0,minFeetAbove:null,minCameraAbove:null,belowTolerance:0,examples:[]},s0=q.state();let last=s0,steps=0,maxStep=0,marginFailureCount=0;
     // At the terminal marker, sample the real landed transition as well.
     // 5075 binary .04 increments can be a few picoseconds shy of 203.
     while(last.flight==='air'&&(terminal||last.tourSeconds+1e-7<want)){
      q.flightStep(1);const n=q.state();steps++;
      if(n.paused||n.tourSeconds<=last.tourSeconds||steps>2600)throw Error('Flight blocked/stalled at '+JSON.stringify({seconds:n.tourSeconds,x:n.x,y:n.y,z:n.z,paused:n.paused,notice:document.getElementById('entry-help').textContent}));
      if(!a.open(n.x,n.y,n.z,1.76))throw Error('Actual capsule overlap at '+JSON.stringify({seconds:n.tourSeconds,x:n.x,y:n.y,z:n.z}));
      const base=q.supportsAt(n.x,n.z).find(v=>v.id==='ground');ground.samples++;
      if(!base||!Number.isFinite(base.y)){ground.missing++;if(ground.examples.length<30)ground.examples.push({t:n.tourSeconds,x:n.x,z:n.z,reason:'ground support absent'});}
      else{const feet=n.y-base.y,eye=feet+1.68;ground.minFeetAbove=Math.min(ground.minFeetAbove??Infinity,feet);ground.minCameraAbove=Math.min(ground.minCameraAbove??Infinity,eye);if(feet<-.03){ground.belowTolerance++;if(ground.examples.length<30)ground.examples.push({t:n.tourSeconds,x:n.x,y:n.y,z:n.z,base:base.y,feet,eye});}}
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])if(!a.open(n.x+dx,n.y,n.z+dz,1.76)){marginFailureCount++;if(margin.length<80)margin.push({t:n.tourSeconds,x:n.x,y:n.y,z:n.z,dx,dz});break;}
      const d=Math.hypot(n.x-last.x,n.y-last.y,n.z-last.z);maxStep=Math.max(maxStep,d);
      rows.push([n.tourSeconds,n.x,n.y,n.z,n.yaw,n.pitch,n.flight]);last=n;
     }
     return {steps,rows,margin,maxStep,marginFailureCount,ground};
    },{want,terminal:want===tour.duration});
    run.fixedSteps+=seg.steps;run.marginFailures.push(...seg.margin);run.marginFailureCount+=seg.marginFailureCount;run.ground.samples+=seg.ground.samples;run.ground.missing+=seg.ground.missing;run.ground.belowTolerance+=seg.ground.belowTolerance;run.ground.examples.push(...seg.ground.examples);if(seg.ground.minFeetAbove!==null)run.ground.minFeetAbove=Math.min(run.ground.minFeetAbove??Infinity,seg.ground.minFeetAbove);if(seg.ground.minCameraAbove!==null)run.ground.minCameraAbove=Math.min(run.ground.minCameraAbove??Infinity,seg.ground.minCameraAbove);run.maxFixedStep=Math.max(run.maxFixedStep||0,seg.maxStep);
    for(const [t,x,y,z,yaw,pitch,phase] of seg.rows){const expected=tour.pose(t);run.maxError=Math.max(run.maxError,distance({x,y,z},expected));run.maxHeadingError=Math.max(run.maxHeadingError,angle(yaw,expected.yaw));run.maxPitchError=Math.max(run.maxPitchError,Math.abs(pitch-expected.pitch));run.samples.push([t,x,y,z,yaw,pitch,phase]);}
    assert(run.maxError<.005&&run.maxHeadingError<.01&&run.maxPitchError<.01,'Runtime differs from authored route');save();assert.equal(run.ground.belowTolerance,0,'Flight feet below actual ground support >3cm');assert(run.maxFixedStep<.55,'Excessive one-step jump');
    await capture(run,label,want,want===tour.duration);
   }
   s=await state();assert.equal(s.flight,'landed');assert.equal(s.tourSeconds,tour.duration);assert(sameXZ(s,CAMPUS_TOUR_LANDING));assert.equal(s.support,'ground');assert(Math.abs(s.y-padY)<.002);assert(run.fixedSteps>=Math.floor(tour.duration/.04)-1&&run.fixedSteps<=Math.ceil(tour.duration/.04)+1);
   const chapters=new Set(run.captures.map(p=>p.pose.chapter?.slice(0,2)));for(let i=1;i<=tour.chapters.length;i++)assert(chapters.has(String(i).padStart(2,'0'))||i===tour.chapters.length&&run.captures.at(-1).pose.flight==='landed',`No reached pose of chapter ${i}`);
   if(shots)assert.equal(run.captures.filter(p=>p.render).length,terminalShots?2:captures.length,'Unexpected count of native screenshots');
   // Check the ordinary player mover after landing; verify G opens/closes
   // the real map, using the actual keyboard handler rather than mocked UI.
   run.landing=await page.evaluate(()=>{const q=window.__campus,s=q.state(),dx=-Math.sin(s.yaw)*.05,dz=-Math.cos(s.yaw)*.05;let max=0;for(let k=1;k<=10;k++){const p=q.move(dx,dz);max=Math.max(max,Math.hypot(p.x-s.x-k*dx,p.z-s.z-k*dz));}for(let k=9;k>=0;k--){const p=q.move(-dx,-dz);max=Math.max(max,Math.hypot(p.x-s.x-k*dx,p.z-s.z-k*dz));}const key=()=>dispatchEvent(new KeyboardEvent('keydown',{code:'KeyG',bubbles:true}));key();const opened=document.getElementById('guide-dialog').open;key();return {maxDrift:max,mapOpened:opened,mapClosed:!document.getElementById('guide-dialog').open};});
   assert(run.landing.maxDrift<.003&&run.landing.mapOpened&&run.landing.mapClosed,'Walking/map unavailable after landing');
   run.pass=true;save();console.log('passed',era,run.fixedSteps,'fixed steps','max error',run.maxError,'margin failures',run.marginFailureCount);
  }
  if(eras.length===2&&shots){const [a,b]=report.runs;report.comparison=a.captures.map((p,i)=>({label:p.label,cameraDelta:distance(p.pose,b.captures[i].pose),yawDelta:angle(p.pose.yaw,b.captures[i].pose.yaw),pitchDelta:Math.abs(p.pose.pitch-b.captures[i].pose.pitch),samePixels:p.render&&b.captures[i].render?p.render.sha256===b.captures[i].render.sha256:null}));assert(report.comparison.every(p=>p.cameraDelta<.002&&p.yawDelta<.002&&p.pitchDelta<.002),'Era camera mismatch');}
  // Legacy guided tour and free flight remain independently available as
  // actual controls. Test legacy full controller replay and manual ascent.
  if(extended){
   for(const id of ['flight-start','extended-flight']){await click(id);let p=await state();assert(sameXZ(p,CAMPUS_TOUR_START));assert.equal(p.tourDuration,id==='flight-start'?95:203);await click('arena-tour-skip');p=await state();assert.equal(p.flight,'landed');assert(sameXZ(p,CAMPUS_TOUR_LANDING));assert.equal(p.support,'ground');report.alternates.push({mode:id+'-skip',pass:true,end:p});}
  }
  await click('legacy-flight');let s=await state();assert.equal(s.flightMode,'tour');assert.equal(s.tourKind,'arena');assert.equal(s.tourDuration,TOUR_DURATION);assert(sameXZ(s,FLIGHT_ROOF));assert.equal(s.support,FLIGHT_ROOF.id);const legacy={mode:'legacy',start:s};
  await page.evaluate(()=>{const q=window.__campus;for(let i=0;i<800&&q.state().flight==='air';i++){q.flightStep(1);if(q.state().paused)throw Error('Legacy flight blocked');}});s=await state();assert.equal(s.flight,'landed');assert(sameXZ(s,CAMPUS_TOUR_LANDING));legacy.end=s;legacy.pass=true;report.alternates.push(legacy);save();
  await click('manual-flight');s=await state();assert.equal(s.flightMode,'manual');assert(sameXZ(s,FLIGHT_ROOF));assert.equal(s.support,FLIGHT_ROOF.id);const manual={mode:'manual',start:s};
  await page.evaluate(()=>{const q=window.__campus;dispatchEvent(new KeyboardEvent('keydown',{code:'Space',bubbles:true}));q.flightStep(35);dispatchEvent(new KeyboardEvent('keyup',{code:'Space',bubbles:true}));});s=await state();assert.equal(s.flight,'air');assert(s.y>manual.start.y+2,'Manual ascent unavailable');manual.end=s;manual.pass=true;report.alternates.push(manual);save();
  // Separate visible overview timetable smoke. Freeze Date.now only during
  // this UI check to Dec 25 MYT; the actual tour used the unmodified clock.
  if(process.env.BUS_SMOKE!=='0'){
   const {BUS_SOURCE,BUS_ROUTE_SOURCE,BUS_SERVICE_SOURCE,resolveBusSchedule,nextScheduledDeparture}=await import('../src/overview/bus-schedule.mjs');
   const date=Date.parse('2026-12-25T12:00:00+08:00'),expected=resolveBusSchedule('today',date),next=nextScheduledDeparture({selection:'today',route:'wangsaMaju',direction:'outbound',now:date});
   assert.equal(expected.status,'no-service');assert.equal(next?.date,'2026-12-28');
   await page.evaluate(()=>document.getElementById('oa-back').click());
   await page.waitForFunction(()=>{const p=document.getElementById('campus-portal');return p&&!p.hidden&&document.getElementById('oa-more')&&!document.getElementById('loading-view').open&&!document.querySelector('.oa-curtain');});
   await page.evaluate(ms=>{window.__qaRealDateNow=Date.now;Date.now=()=>ms;},date);
   try{
    await page.locator('#oa-more').click();await page.locator('#oa-bus').click();
    const busPanel=()=>page.evaluate(()=>{const p=document.getElementById('oa-panel');const get=k=>p.querySelector('[data-bus="'+k+'"]')?.textContent;return {visible:!p.hidden&&p.getBoundingClientRect().width>0,text:p.innerText,clock:get('clock'),status:get('status'),next:get('next'),countdown:get('countdown'),route:p.querySelector('[data-bus=route]')?.value,links:[...p.querySelectorAll('a')].map(a=>a.href)};});
    const a=await busPanel();assert(a.visible&&/Campus shuttle timetable/.test(a.text)&&/2026-12-25/.test(a.clock)&&/No service/.test(a.status)&&/2026-12-28/.test(a.next)&&/Not a live ETA/.test(a.text));
    assert(!/[\u3400-\u9fff]/.test(a.text),'Bus panel must be English-only');assert(a.links.includes(expected.source)&&a.links.includes(BUS_SOURCE)&&a.links.includes(BUS_ROUTE_SOURCE)&&a.links.includes(BUS_SERVICE_SOURCE),'Official timetable links missing');
    if(shots)await page.screenshot({path:path.join(out,'bus-dec25-more-panel.png')});
    await page.locator('#oa-close').click();
    assert.equal(await page.locator('#oa-pins button[data-place="Bus Stop LRT Wangsa Maju"]').count(),0);
    const pin=page.locator('#oa-pins button[data-place="Bus Stops 1–5"]');assert.equal(await pin.count(),1,'Bus bays marker missing');
    // A marker can be outside the current map view after returning from the
    // roof. Activate its existing click handler (rather than faking panel DOM).
    const visible=await pin.isVisible();await pin.evaluate(p=>p.click());await page.locator('#oa-bus-times').click();const b=await busPanel();
    assert(b.visible&&b.route==='wangsaMaju'&&/2026-12-28/.test(b.next)&&!/[\u3400-\u9fff]/.test(b.text));
    if(shots)await page.screenshot({path:path.join(out,'bus-dec25-marker-panel.png')});
    report.busSmoke={method:'actual More menu and existing marker click; deterministic Dec25 MYT clock override only during this smoke',date:'2026-12-25',expectedNext:next.date,more:a,marker:b,markerVisibleBeforeActivation:visible,pass:true};save();
   }finally{await page.evaluate(()=>{Date.now=window.__qaRealDateNow;delete window.__qaRealDateNow;});}
  }
  assert.deepEqual(report.errors,[]);report.pass=true;report.finishedAt=new Date().toISOString();save();
  // Optional real-RAF mode is separate from deterministic acceptance. It uses
  // the same QA build without `stills`, never forces route time or frame count.
  if(process.env.REALTIME==='1'){
   const real=await browser.newPage({viewport});real.setDefaultTimeout(timeout);await real.context().setOffline(true);await real.goto(pathToFileURL(file).href+'?qa=1'+(lite?'&lite=1':''));await real.waitForFunction(()=>window.__campus&&!document.getElementById('flight-start').disabled);const t=Date.now();await real.evaluate(id=>document.getElementById(id).click(),selected);await real.waitForFunction(()=>window.__campus.state().flight==='landed',null,{timeout:Number(process.env.REALTIME_TIMEOUT||600000)});report.realtime={wallMs:Date.now()-t,end:await real.evaluate(compactState),method:'normal real-time RAF; no synthetic frame advancement; elapsed wall time, not benchmark FPS'};await real.close();save();
  }
 }catch(error){report.pass=false;report.failure=String(error.stack||error);save();throw error;}finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
