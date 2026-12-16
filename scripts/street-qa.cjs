const {chromium}=require('playwright'); const {resolve}=require('path');const url='file://'+resolve(process.argv[2])+'?qa=1&fast=1&film=0&lite=1';const assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--single-process','--no-zygote']});let results=[],errors=[],http=[];
for(const m of (process.argv[3]==='phone'?[true]:[false])){
 const p=await b.newPage({viewport:m?{width:390,height:844}:{width:1280,height:800},isMobile:m,hasTouch:m,deviceScaleFactor:1});p.on('pageerror',e=>errors.push(e.message));p.on('console',s=>{if(s.type()==='error')errors.push(s.text())});
 p.on('request',r=>{if(/^https?:/.test(r.url()))http.push(r.url())});await p.context().setOffline(true);await p.goto(url);await p.waitForFunction(()=>!!window.__campus,null,{polling:250,timeout:95000});assert.ok(await p.evaluate(()=>window.__campus.state().gateBlenderMounted),'Blender model did not mount');const read=()=>p.evaluate(()=>{const {x,z,timeline,paused}=window.__campus.state();return {x,z,timeline,paused,err:document.documentElement.scrollWidth>innerWidth,locked:!!document.pointerLockElement};});
 await (m?p.locator('#enter').tap():p.locator('#enter').click());let s=await read();assert.equal(s.paused,false);assert.ok(!s.err);if(!m)assert.equal(s.locked,true);
 if(m){
  await p.screenshot({path:'TAR-UMT-Gate1-Android.png'});
  const d=await p.context().newCDPSession(p),j=await p.locator('#stick').boundingBox();
  const touch={x:Math.round(j.x+j.width*.5),y:Math.round(j.y+j.height*.5-32),id:1};
  const frame=await p.evaluate(()=>window.__campus.state().frame);
  await d.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touch]});
  await p.waitForFunction(f=>window.__campus.state().frame>=f,frame+7,{polling:100,timeout:60000});
  await d.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  const advance=await read();
  assert.ok(Math.hypot(advance.x-s.x,advance.z-s.z)>.13,'mobile joystick did not move at Gate 1');
  s=advance;
 }
 if(!m){
  const frame=()=>p.evaluate(()=>window.__campus.state().frame);
  const n=await frame();
  await p.keyboard.down('w');await p.waitForFunction(f=>window.__campus.state().frame>=f,n+6,{polling:180,timeout:60000});await p.keyboard.up('w');
  const advance=await read();
  assert.ok(advance.x<s.x-.05 && advance.z<s.z-.05,'W moves down the rotated drive from the visible entry');
  s=advance;
 }
 await (m?p.locator('#shift').tap():p.keyboard.press('t'));let aft=await read();assert.ok(aft.timeline==='after'&&Math.hypot(aft.x-s.x,aft.z-s.z)<.65);
 await (m?p.locator('#shift').tap():p.keyboard.press('t'));assert.equal((await read()).timeline,'present');
 const drive=await p.evaluate(()=>{
  const api=window.__campus,p=[-19.04,53.38],angle=.559,c=Math.cos(angle),s=Math.sin(angle);
  const f=(x,z)=>[p[0]+(x-p[0])*c+(z-p[1])*s,p[1]-(x-p[0])*s+(z-p[1])*c];
  return [-23.5,-14.55].map(x=>{
   const from=f(x,80),to=f(x,46);const ok=api.teleport(...from);
   api.move(to[0]-from[0],to[1]-from[1]);const a=api.state();
   return {ok,delta:Math.hypot(a.x-to[0],a.z-to[1])};
  });
 });
 assert.ok(drive.every(x=>x.ok&&x.delta<.01));
 if(!m){await p.keyboard.press('Escape');assert.ok((await read()).paused);}
 results.push({mode:m?'390px Android emulation':'1280px desktop',switching:true,offline:true,bothLanes:drive});
 }assert.deepEqual(errors,[]);assert.deepEqual(http,[]);console.log(JSON.stringify({results,errors,http}));await b.close();})().catch(e=>{console.error(e);process.exit(1)});
