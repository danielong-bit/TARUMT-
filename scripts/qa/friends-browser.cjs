// Run with Playwright and Chromium. Uses the real release, server and WebRTC.
// CHROMIUM_PATH=/path/to/chromium node scripts/qa/friends-browser.cjs [--meet | --walk] [--reconnect] [--server-audio]
// Set CAMPUS_TEST_ORIGIN to check your HTTPS deployment instead of localhost.
// On a restricted network supply a working test relay via CAMPUS_ICE_SERVERS.
const {chromium}=require('playwright');
const {once}=require('node:events');
const assert=require('node:assert/strict');

async function receivedAudio(page){
 return page.evaluate(async()=>{
  const audio=document.querySelector('audio[data-friend]');
  let analyser=window.campusTestMeter;
  if(!analyser&&(!audio?.srcObject||audio.paused))throw Error('Remote audio is unavailable');
  const context=analyser?null:new AudioContext();
  try{
   if(context){
    await context.resume();
    const source=context.createMediaStreamSource(audio.srcObject);
    analyser=context.createAnalyser();source.connect(analyser);
   }
   const samples=new Float32Array(analyser.fftSize);
   let peak=0;
   for(let i=0;i<90&&peak<.003;i++){
    await new Promise(r=>setTimeout(r,40));
    analyser.getFloatTimeDomainData(samples);
    peak=Math.max(peak,...samples);
   }
   return peak;
  }finally{await context?.close();}
 });
}

async function check(){
 const {releaseServer}=await import('../serve-campus.mjs');
 // No external STUN calls during local tests unless explicitly configured.
 process.env.CAMPUS_ICE_SERVERS??='[]';
 let server,origin=process.env.CAMPUS_TEST_ORIGIN;
 if(origin){
  const target=new URL(origin);
  assert.equal(target.protocol,'https:');
  assert.equal(target.href,target.origin+'/','Supply only the HTTPS origin');
  origin=target.origin;
 }else{
  server=(await releaseServer(null)).listen(0,'127.0.0.1');
  await once(server,'listening');
  origin='http://127.0.0.1:'+server.address().port;
 }
 const publicRoom=process.argv.includes('--public');
 const reconnect=process.argv.includes('--reconnect');
 const relay=publicRoom||process.argv.includes('--server-audio');
 const errors=[],traffic=new Map();
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
   args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream',
    '--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  async function phone(width,height){
   const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
   const received={moves:0,stages:new Set(),models:0,ids:[],socketUrls:[],audio:0};
   p.on('response',r=>{
    if(r.url().includes('/campus-assets/student-')&&r.ok())received.models++;
   });
   traffic.set(p,received);
   p.on('websocket',socket=>{
    received.socketUrls.push(socket.url());
    socket.on('framereceived',({payload})=>{
     if(Buffer.isBuffer(payload)){received.audio++;return;}
     const data=JSON.parse(payload);
     if(data.type==='moves')received.moves++;
     if(data.type==='state')received.stages.add(data.stage);
     if(data.type==='welcome')received.ids.push(data.id);
    });
   });
   p.setDefaultTimeout(120000);
   p.on('pageerror',error=>errors.push(error.message));
   await p.goto(origin+(publicRoom&&width===390?'/#public':''),{waitUntil:'commit'});
   await p.locator('#oa-query').waitFor({timeout:600000});
   await p.locator('#loading-view').waitFor({state:'hidden',timeout:600000});
   assert.equal(await p.evaluate(()=>window.isSecureContext),true);
   return p;
  }
  const [a,b]=await Promise.all([phone(390,844),phone(328,650)]);
  const both=fn=>Promise.all([a,b].map(fn));
  const expectText=(p,selector,s,timeout=60000)=>p.waitForFunction(([selector,s])=>
   document.querySelector(selector)?.textContent.includes(s),[selector,s],{timeout});
  let code='';
  if(publicRoom){
   await a.waitForSelector('#fr-public');
   await b.tap('#oa-friends');
   await both(p=>p.tap('#fr-public'));
   await both(p=>p.waitForSelector('#fr-open'));
   await both(p=>expectText(p,'#fr-open','Campus '));
   await both(p=>p.waitForSelector('.friend-tag:not([hidden])'));
   await both(p=>p.tap('#fr-open'));
   await both(p=>expectText(p,'#fr-count','2/6'));
   assert.equal(await a.textContent('#fr-title'),await b.textContent('#fr-title'));
   for(const p of [a,b]){
    assert.ok(await p.locator('#fr-code-line').isHidden());
    assert.ok(await p.locator('#fr-mic').isHidden());
    assert.ok(await p.locator('#fr-relay').isVisible());
   }
   console.log('No code, two guests, shared campus, visible avatars and voice off passed');
   // On a live public campus never send test chat or speech to visitors.
   if(!server&&!['localhost','127.0.0.1'].includes(new URL(origin).hostname)){
    await both(p=>p.tap('#fr-leave'));
    assert.deepEqual(errors,[]);
    return;
   }
   await a.tap('.fr-silence');await b.tap('#fr-chat');
   await b.fill('#fr-text','Muted text');await b.tap('#fr-send');await expectText(b,'#fr-log','Muted text');
   await a.tap('.fr-silence');await b.tap('#fr-party');
  }else{
   await a.tap('#oa-friends');await a.fill('#fr-name','Dan');await a.tap('#fr-connect');
   await expectText(a,'#fr-people','Dan');
   code=await a.textContent('#fr-number');
   if(reconnect){
    await b.goto(origin+'/#room='+code,{waitUntil:'commit'});
    await b.waitForFunction(code=>document.querySelector('#fr-code').value===code,code);
   }else{
    await b.tap('#oa-friends');await b.tap('#fr-switch');await b.fill('#fr-code',code);
   }
   await b.fill('#fr-name','阿明');await b.tap('#fr-connect');
   await expectText(a,'#fr-people','阿明');await expectText(b,'#fr-people','Dan');
  }
  await both(async p=>{
   assert.equal(await p.locator('audio[data-friend]').count(),0);
   await p.tap('#fr-chat');
  });
  for(const [from,to,msg] of [[a,b,'Meet at Gate 1?'],[b,a,'好，一起去图书馆 <3']]){
   await from.fill('#fr-text',msg);await from.tap('#fr-send');await expectText(to,'#fr-log',msg);
  }
  console.log('Two isolated players exchanged room messages');
  if(publicRoom)assert.ok(!(await a.textContent('#fr-log')).includes('Muted text'));
  if(relay)await both(p=>p.evaluate(()=>{
   // Tap the actual remote playback mix before the speaker. Do not change
   // capture, networking, decoding or the browser's normal output.
   const connect=GainNode.prototype.connect;
   GainNode.prototype.connect=function(target,...rest){
    if(target===this.context.destination){
     window.campusTestMeter=this.context.createAnalyser();
     connect.call(this,window.campusTestMeter);
    }
    return connect.call(this,target,...rest);
   };
  }));
  async function serverVoice(p){
   if(!(await p.locator('#fr-relay').isVisible()))await p.tap('#fr-backup summary');
   await p.tap('#fr-relay');
   await expectText(p,'#fr-voice-info','Server audio');
   assert.equal(await p.getAttribute('#fr-mic','aria-pressed'),'false');
  }
  if(!publicRoom){await a.tap('#fr-mic');await b.tap('#fr-listen');}
  if(relay){
   if(process.argv.includes('--wait-for-failure'))await both(p=>expectText(p,'#fr-voice-info','Direct call failed'));
   await serverVoice(a);await serverVoice(b);
   await a.tap('#fr-mic');
  }
  await both(p=>expectText(p,'#fr-voice-info','1 connected'));
  assert.match(await b.textContent('#fr-voice-info'),/Mic off/);
  assert.ok(await receivedAudio(b)>.003);
  await b.tap('#fr-mic');
  const peaks=await both(receivedAudio);
  assert.ok(peaks.every(peak=>peak>.003));
  await a.tap('#fr-mic');await b.waitForTimeout(1800);
  const quiet=await receivedAudio(b);
  assert.ok(quiet<.003);
  await a.tap('#fr-mic');await b.waitForTimeout(800);
  assert.ok(await receivedAudio(b)>.003);
  if(relay)assert.ok([...traffic.values()].every(c=>c.audio>0));
  console.log(relay?'Server audio':'WebRTC','two-way remote peaks',peaks,'muted peak',quiet);
  if(reconnect){
   const draft='Back on campus';
   await b.fill('#fr-text',draft);
   await b.context().setOffline(true);
   await expectText(b,'#fr-voice-info','Reconnecting');
   assert.ok(await b.locator('#fr-send').isDisabled());
   assert.ok(await b.locator('#fr-mute').isHidden());
   await a.tap('#fr-party');await expectText(a,'#fr-people','Reconnecting');
   await b.context().setOffline(false);
   await expectText(b,'#fr-alert','Reconnected');
   assert.equal(await b.inputValue('#fr-text'),draft);
   assert.equal(await b.getAttribute('#fr-mic','aria-pressed'),'false');
   assert.equal(await b.locator('audio[data-friend]').count(),0);
   assert.equal(await b.textContent('#fr-number'),code);
   const {ids}=traffic.get(b);
   assert.equal(ids.length,2);assert.equal(ids[0],ids[1]);
   await a.tap('#fr-chat');
   assert.ok(!(await a.textContent('#fr-log')).includes(draft));
   await b.tap('#fr-send');await expectText(a,'#fr-log',draft);
   if(relay)await serverVoice(b);
   await b.tap('#fr-mic');await both(p=>expectText(p,'#fr-voice-info','1 connected'));
   assert.ok((await both(receivedAudio)).every(peak=>peak>.003));
   console.log('Offline, same player, unsent draft, manual mic restart and two-way audio passed');
  }
  for(const {socketUrls} of traffic.values()){
   assert.ok(socketUrls.length>0);
   for(const url of socketUrls)assert.equal(url,origin.replace(/^http/,'ws')+'/api/friends');
  }
  await both(async p=>{
   await p.tap('#fr-listen');await p.locator('audio[data-friend]').waitFor({state:'detached'});
   await p.tap('#fr-party');
  });
  const walking=process.argv.includes('--walk');
  if(!publicRoom&&(walking||process.argv.includes('--meet'))){
   await both(p=>p.tap('#fr-walk'));
   for(const next of ['Library','Yum Yum','Walk complete']){
    await both(p=>expectText(p,'#fr-open',next,1200000));
    console.log('Shared status on both clients',next,'movement frames',
     [...traffic.values()].map(client=>client.moves));
    if(next==='Library')await both(p=>p.waitForSelector('.friend-tag:not([hidden])'));
    await both(p=>p.tap('#fr-open'));
    if(!walking)break;
    if(next!=='Walk complete')await both(p=>p.tap('#fr-follow'));
   }
   for(const client of traffic.values()){
    assert.equal(client.models,1);
    // Both spawns can arrive in a single full checkpoint update at Gate 1.
    if(walking)assert.ok(client.moves>0);
    assert.deepEqual([...client.stages],walking?[0,1,2,3]:[0,1]);
   }
  }
  await b.tap('#fr-leave');await expectText(a,'#fr-count','1/6');
  await a.tap('#fr-leave');
  assert.deepEqual(errors,[]);
  console.log('Room closed without browser errors');
 }finally{await browser?.close();server?.shutdown();}
}
check().catch(error=>{console.error(error);process.exitCode=1;});
