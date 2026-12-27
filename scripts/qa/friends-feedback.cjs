// CHROMIUM_PATH=/path/to/chromium node scripts/qa/friends-feedback.cjs [--public] [--era]
// Local public tests only. CAMPUS_TEST_ORIGIN=https://... uses a private room.
const {chromium}=require('playwright');
const {once}=require('node:events');
const assert=require('node:assert/strict');
const path=require('node:path');

// Use test audio rather than a person's microphone. The game still receives
// a MediaStream and runs its real analyser / AudioWorklet, HUD and transport.
function testMic(){
 let context,level;
 navigator.mediaDevices.getUserMedia=async()=>{
  if(!context){
   context=new AudioContext();
   const tone=context.createOscillator();
   level=context.createGain();level.gain.value=0;
   tone.connect(level);tone.start();
   window.inputLevel=v=>{level.gain.value=v;};
  }
  await context.resume();
  const output=context.createMediaStreamDestination();
  level.connect(output);return output.stream;
 };
}

async function main(){
 const pub=process.argv.includes('--public');
 let origin=process.env.CAMPUS_TEST_ORIGIN,server,browser,page;
 if(origin){
  const target=new URL(origin);
  assert.equal(target.protocol,'https:');assert.equal(target.href,target.origin+'/');
  assert.ok(!pub||['localhost','127.0.0.1'].includes(target.hostname));
  origin=target.origin;
 }else{
  const {releaseServer}=await import('../serve-campus.mjs');
  process.env.CAMPUS_ICE_SERVERS='[]';
  server=(await releaseServer(null)).listen(0,'127.0.0.1');await once(server,'listening');
  origin='http://127.0.0.1:'+server.address().port;
 }
 const errors=[];
 async function shot(name){
  if(process.env.SHOT_DIR)await page.screenshot({path:path.join(process.env.SHOT_DIR,name+'.png'),timeout:90000});
 }
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
   args:['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.url().includes('/campus-assets/')&&!r.ok())errors.push('Asset '+r.status());});
  page.setDefaultTimeout(90000);
  await page.addInitScript(testMic);
  await page.goto(origin+(pub?'/#public':'/'),{waitUntil:'commit'});
  await page.waitForSelector('#oa-query',{timeout:420000});
  await page.waitForSelector('#loading-view',{state:'hidden',timeout:420000});
  const initial=await page.evaluate(()=>performance.getEntriesByType('resource').filter(x=>/\/campus-assets\/(sound|preview)-/.test(x.name)).length);
  assert.equal(initial,0);
  console.log('Loaded without optional previews or ambient clips');
  if(!pub)await page.tap('#oa-friends');
  await page.fill('#fr-name','Alex');
  await page.tap(pub?'#fr-public':'#fr-connect');
  await page.waitForSelector(pub?'#fr-open':'#fr-number');
  if(!pub)await page.tap('#fr-walk');
  await page.waitForSelector('#fr-open');
  await page.waitForSelector('#loading-view',{state:'hidden'});
  // A real, separate socket. Do not opt in to voice on the second device.
  await page.evaluate(pub=>{
   const socket=new WebSocket(new URL('/api/friends',location.href.replace(/^http/,'ws')));
   window.other=socket;
   socket.onopen=()=>socket.send(JSON.stringify({type:pub?'public':'join',name:'Mei',code:document.getElementById('fr-number').textContent}));
   socket.onmessage=({data})=>{
    const msg=JSON.parse(data);
    if(msg.type==='state')window.currentEra=msg.players.find(p=>p.name==='Alex')?.pose?.era;
   };
  },pub);
  await page.waitForFunction(()=>window.currentEra===2026);
  await page.emulateMedia({reducedMotion:'no-preference'});
  if(pub){
   await page.tap('#fr-talk');await page.tap('#fr-relay');await page.tap('#fr-close');
  }
  const speaker=active=>page.waitForFunction(active=>['talk','mic','mute'].every(id=>
   document.getElementById('fr-'+id).classList.contains('speaking')===active),active);
  const level=v=>page.evaluate(v=>window.inputLevel(v),v);
  const say=text=>page.evaluate(text=>window.other.send(JSON.stringify({type:'chat',text})),text);
  await page.tap('#fr-talk');
  await page.waitForSelector('#fr-talk[aria-pressed="true"]');
  await speaker(false);await level(.15);await speaker(true);
  const motion=()=>page.evaluate(()=>getComputedStyle(document.querySelector('#fr-talk'),'::after').animationName);
  assert.equal(await motion(),'friend-mic-pulse');
  await say('See you at the library!');
  await page.waitForSelector('#fr-messages.new-message');
  for(const id of ['messages','chat','friends']){
   const selector=id==='friends'?'#oa-friends':'#fr-'+id;
   assert.equal(await page.locator(selector).evaluate(el=>getComputedStyle(el,'::after').backgroundColor),'rgb(255, 37, 72)');
  }
  await shot('speaking');
  await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await motion(),'none');
  await level(0);await speaker(false);assert.equal(await page.getAttribute('#fr-talk','aria-pressed'),'true');
  await shot('quiet');
  await level(.08);await speaker(true);
  await page.tap('#fr-talk');await speaker(false);
  assert.equal(await page.getAttribute('#fr-talk','aria-pressed'),'false');
  console.log(pub?'Server mic':'Direct mic','passed silence, speech, pulse, reduced motion and mute');
  await page.tap('#fr-open');await page.waitForSelector('#fr-chat.new-message');
  await page.tap('#fr-chat');
  assert.equal(await page.locator('.new-message').count(),0);
  await page.fill('#fr-text','See you there');await page.tap('#fr-send');
  await page.waitForFunction(()=>document.querySelector('#fr-log').textContent.includes('See you there'));
  await say('On my way');
  await page.waitForFunction(()=>document.querySelector('#fr-log').textContent.includes('On my way'));
  assert.equal(await page.locator('.new-message').count(),0);
  await page.tap('#fr-close');
  await say('I am here');await page.waitForSelector('#fr-messages.new-message');
  await page.tap('#fr-messages');assert.equal(await page.locator('.new-message').count(),0);
  await page.tap('#fr-close');
  console.log('Red dot on HUD, room tab and overview stays until chat opens; no own or already-read alerts');
  if(process.argv.includes('--era')){
   for(const year of [2126,2026]){
    await page.tap('#shift');
    await page.waitForFunction(year=>window.currentEra===year,year);
    await page.waitForSelector('#loading-view',{state:'hidden'});
    console.log('Other player received era',year);
   }
   await page.tap('#oa-guide');await page.tap('.atlas-ref-toggle');
   await page.waitForFunction(()=>document.querySelector('.atlas-reference img')?.naturalWidth>0);
   console.log('Official map loaded on demand');
   await page.tap('.atlas-reference [aria-label="Close official map"]');
   await page.tap('#guide-dialog header form button');
  }
  await page.evaluate(()=>window.other.close());
  await page.tap('#fr-open');await page.tap('#fr-leave');
  assert.deepEqual(errors,[]);
  console.log('Left cleanly');
 }catch(e){
  if(page&&!page.isClosed())await shot('failure').catch(()=>{});
  throw e;
 }finally{await browser?.close();server?.shutdown();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
