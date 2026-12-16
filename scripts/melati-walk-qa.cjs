const {chromium}=require('playwright'),{resolve}=require('node:path'),assert=require('node:assert/strict');
const mobile=process.argv[3]==='phone',src=resolve(process.argv[2]);
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-zygote','--single-process','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const c=await b.newContext({viewport:mobile?{width:390,height:844}:{width:1000,height:640},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1});
  await c.setOffline(true);
  const p=await c.newPage(),errors=[],http=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('request',r=>{if(/^https?:/.test(r.url()))http.push(r.url());});
  await p.goto('file://'+src+'?qa=1&lite=1&film=0',{timeout:90000});
  await p.waitForFunction(()=>!!window.__campus,null,{polling:300,timeout:90000});
  const read=()=>p.evaluate(()=>{const {frame,x,z,timeline,paused,soundSpace}=window.__campus.state();return {frame,x,z,timeline,paused,soundSpace,lock:!!document.pointerLockElement}});
  await (mobile?p.locator('#enter-melati').tap():p.locator('#enter-melati').click());
  const start=await read();assert.ok(!start.paused);
  const step=async n=>p.waitForFunction(k=>window.__campus.state().frame>=k,(await read()).frame+n,{polling:300,timeout:90000});
  if(mobile){
    const d=await c.newCDPSession(p),j=await p.locator('#stick').boundingBox(),s=await p.locator('#shift').boundingBox();
    const thumb={x:Math.round(j.x+j.width*.5),y:Math.round(j.y+j.height*.5-34),id:1},shift={x:Math.round(s.x+s.width*.5),y:Math.round(s.y+s.height*.5),id:2};
    await d.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[thumb]});
    await step(6);
    await d.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[thumb,shift]});
    await step(4);
    await d.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{
    assert.ok(start.lock);
    await p.keyboard.down('w');await step(6);
    await p.keyboard.press('t');await step(4);
    await p.keyboard.up('w');
  }
  const end=await read(),metres=Math.hypot(end.x-start.x,end.z-start.z);
  assert.ok(metres>.3,'no walking input took effect');assert.equal(end.timeline,'after');assert.ok(!end.paused);assert.equal(end.soundSpace.surface,'roofed-concrete');assert.ok(end.soundSpace.roof>.94);
  await p.waitForFunction(()=>{const q=window.__campus.state();return q.blend>.999&&q.soundSpace?.train===0;},null,{polling:300,timeout:90000});
  const settled=await read();
  await (mobile?p.locator('#pause').tap():p.keyboard.press('Escape'));assert.ok((await read()).paused);
  assert.deepEqual(errors,[]);assert.deepEqual(http,[]);
  console.log(JSON.stringify({mobile,start,end,settled,metres,errors,http}));
 } finally {await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
