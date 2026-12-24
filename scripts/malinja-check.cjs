// Run against a TAR_QA=1 packed HTML. Chromium and Playwright are only
// required for the development test, never to open the exported game.
const {chromium}=require('playwright');
const path=require('node:path');
const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
 const {MALINJA_YUM}=await import('../src/malinja-route.mjs');
 const file=path.resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html');
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,
  args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:960,height:540}}),errors=[];
  page.setDefaultTimeout(260000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Network '+r.url())});
  await page.context().setOffline(true);
  await page.goto(require('node:url').pathToFileURL(file).href+'?qa=1&stills=1&fast=1');
  await page.waitForFunction(()=>window.__campus&& !document.querySelector('#enter-citc-street').disabled);
  const result=await page.evaluate(points=>{
   const q=window.__campus,click=id=>document.getElementById(id).click();
   const blocked=q.arrivals().filter(n=>!n.ready).map(n=>n.key);
   click('enter-citc-street');
   const start=q.state();
   if(start.paused||Math.hypot(start.x-points[0][0],start.z-points[0][1])>.001)throw Error('Failed to spawn on the street');
   let steps=0,highestStep=0;
   const ends=[];
   for(const way of [points,[...points].reverse()]){
    for(let i=1;i<way.length;i++){
     const [a,b]=way[i-1],[x,z]=way[i],n=Math.ceil(Math.hypot(x-a,z-b)/.051);
     for(let j=1;j<=n;j++){
      const before=q.state();
      q.move((x-a)/n,(z-b)/n);
      const now=q.state();
      if(Math.hypot(now.x-a-(x-a)*j/n,now.z-b-(z-b)*j/n)>.003)throw Error('Walk blocked at '+[now.x,now.z]);
      highestStep=Math.max(highestStep,Math.abs(now.y-before.y));steps++;
     }
    }
    ends.push(q.state().supportId);
   }
   const hint=document.getElementById('malinja-hint');
   const nav=!hint.hidden;
   const key=()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyN'}));
   key();const hides=hint.hidden;key();
   return {blocked,steps,ends,highestStep,nav:nav&&hides&&!hint.hidden,route:!!document.querySelector('#guide-svg .malinja')};
  },MALINJA_YUM);
  console.log('Walk',result);
  assert.deepEqual(result.blocked,[]);assert.deepEqual(result.ends,['yum-south','ground']);
  assert(result.steps>7000&&result.highestStep<.18&&result.nav&&result.route);
  const flight=await page.evaluate(()=>{
   const q=window.__campus;
   function launch(id){
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP'}));
    document.getElementById(id).click();q.step(16);
    const {flightMode,tourWeather,tourAfterglow,trackReflection,x,z}=q.state();
    return {flightMode,tourWeather,tourAfterglow,trackReflection,x,z};
   }
   const manual=launch('manual-flight'),tour=launch('legacy-flight'),campus=launch('flight-start');
   document.querySelector('[data-env=period][value=night]').click();
   document.querySelector('[data-env=weather][value=rain]').click();
   const custom=q.state().tourWeather;
   document.getElementById('tour-env-reset').click();
   return {manual,tour,campus,custom,reset:q.state().tourWeather,film:q.state().film};
  });
  console.log('Flights',flight);
  assert.equal(flight.manual.flightMode,'manual');assert.equal(flight.tour.flightMode,'tour');
  assert.equal(flight.tour.tourAfterglow,1);
  assert.equal(flight.campus.flightMode,'tour');
  const {CAMPUS_TOUR_START}=await import('../src/campus-tour.mjs');
  assert(Math.hypot(flight.campus.x-CAMPUS_TOUR_START.x,flight.campus.z-CAMPUS_TOUR_START.z)<.001);
  assert.equal(flight.custom.period,'night');assert.equal(flight.custom.weather,'rain');
  assert.equal(flight.reset.period,'dusk');assert.equal(flight.reset.weather,'wet');
  if(flight.film)assert(flight.tour.trackReflection&&flight.manual.trackReflection);
  assert.deepEqual(errors,[]);
  if(process.env.PROOF)fs.writeFileSync(process.env.PROOF,JSON.stringify({result,flight,errors},null,2));
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
