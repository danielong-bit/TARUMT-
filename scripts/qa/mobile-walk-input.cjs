// Real mobile pointer input against a packed QA game; no product-only hook.
// QA freeze only makes the physics frames reproducible. Touches are dispatched
// at rendered control coordinates through Chromium's actual input system.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const file=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]||'/tmp/tarumt-mobile-walk');
const report={file:path.basename(file),steps:[],errors:[],pass:false};
const log=(name,detail='')=>console.log(name,detail);
function distance(a,b){return Math.hypot(a.x-b.x,a.z-b.z);}
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  const session=await page.context().newCDPSession(page);
  page.on('pageerror',e=>report.errors.push(e.message));await page.context().setOffline(true);page.setDefaultTimeout(240000);
  await page.goto(pathToFileURL(file).href+'?qa=1&stills=1&fast=1&lite=1&autostart=1&look=original',{waitUntil:'domcontentloaded',timeout:240000});
  await page.waitForFunction(()=>window.__campus?.state,null,{timeout:240000});log('QA state ready');
  await page.waitForFunction(()=>!document.getElementById('touch').hidden&&!window.__campus.state().paused,null,{timeout:60000});log('Touch controls ready');
  await page.evaluate(()=>{const q=window.__campus,stop=q.arrivals().find(a=>a.key==='gate-1');if(!stop.ready||!q.teleport(stop.x,stop.z,stop.supportId))throw Error('Gate1 no ready support');q.freeze(true);q.view(stop.yaw,stop.pitch??0);q.resized(320,200);q.step(25);});
  log('Gate1 staged');
  const state=()=>page.evaluate(()=>{const q=window.__campus.state(),knob=document.querySelector('#stick i');return {x:q.x,z:q.z,y:q.y,support:q.supportId,yaw:q.yaw,pitch:q.pitch,crouched:q.crouched,target:q.target,paused:q.paused,knob:knob.style.transform};});
  const advance=n=>page.evaluate(n=>{for(let i=0;i<n;i++)window.__campus.step(55);},n);
  const hit=async(id)=>{const r=await page.locator('#'+id).boundingBox();assert(r&&r.width>0&&r.height>0,id+' unavailable');return {x:r.x+r.width/2,y:r.y+r.height/2,width:r.width,height:r.height};};
  const touch=(type,points)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(({id,x,y})=>({id,x,y,radiusX:3,radiusY:3,force:1}))});
  // Actual touch taps must not double-toggle brief crouch or menu state.
  const a=await state();assert(!a.crouched);await page.locator('#low').tap();assert((await state()).crouched);await page.locator('#low').tap();assert(!(await state()).crouched);
  report.steps.push({name:'Crouch twice by actual touch',pass:true});log('Crouch passed');
  // Hit-test actual centers, including landscape; no hidden or overlapping actions.
  const layouts=[];
  for(const [width,height] of [[320,675],[390,844],[844,390]]){
   await page.setViewportSize({width,height});await page.waitForFunction(w=>innerWidth===w,width);
   const rows=await page.evaluate(()=>['stick','shift','low','oa-guide','oa-back','oa-time','oa-shoot-walk','oa-report','mute','pause'].map(id=>{
    const e=document.getElementById(id),r=e.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return {id,x:r.x,y:r.y,w:r.width,h:r.height,top:top?.id??null,hittable:top===e||e.contains(top)};
   }));
   for(const r of rows)assert(r.hittable&&r.w>=44&&r.h>=44&&r.x>=0&&r.y>=0&&r.x+r.w<=width+.5&&r.y+r.h<=height+.5,JSON.stringify({width,height,r}));
   layouts.push({width,height,rows});
  }
  report.steps.push({name:'Mobile portrait and landscape controls hit-test',layouts,pass:true});log('Layouts passed');
  await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>innerWidth===390);
  const stick=await hit('stick'),start=await state();const finger={id:1,x:stick.x,y:stick.y-32};
  await touch('touchStart',[finger]);await advance(12);const moved=await state();log('Joystick moved',moved);assert(distance(start,moved)>.2,'Joystick did not actually walk');assert(moved.knob,'Joystick knob did not move');
  // Simultaneous second finger drags the naturally rendered scene.
  const lookPoint={id:2,x:285,y:380};
  await touch('touchStart',[finger,lookPoint]);await touch('touchMove',[finger,{...lookPoint,x:lookPoint.x+55,y:lookPoint.y+18}]);await advance(8);
  const multitouch=await state();log('Multitouch moved',multitouch);assert(Math.abs(multitouch.yaw-moved.yaw)>.06,'second finger failed to look');assert(distance(moved,multitouch)>.15,'movement stalled while looking');
  await touch('touchCancel',[]);await advance(20);const settled=await state();await advance(12);const still=await state();assert(!settled.knob&&!still.knob&&distance(settled,still)<.01,'cancel left player moving');
  report.steps.push({name:'Real multi-touch walk, look and cancel',start,moved,multitouch,settled,still,pass:true});log('Multitouch passed');
  // A menu opening while walking clears one or two active pointer captures.
  const beforeMenu=await state();const nowStick=await hit('stick'),pause=await hit('pause');
  await page.evaluate(()=>{window.__mobileMenuEvents=[];for(const type of ['pointerdown','pointerup','pointercancel','click'])document.addEventListener(type,e=>window.__mobileMenuEvents.push({type,target:e.target.id,pointerType:e.pointerType,isPrimary:e.isPrimary}),true);});
  const one={id:3,x:nowStick.x,y:nowStick.y-30},two={id:4,x:pause.x,y:pause.y};
  await touch('touchStart',[one]);await advance(8);await touch('touchStart',[one,two]);await touch('touchEnd',[]);
  const menuTrace=await page.evaluate(()=>window.__mobileMenuEvents);report.menuTrace=menuTrace;log('Menu input trace',menuTrace);
  await page.waitForFunction(()=>window.__campus.state().paused,null,{timeout:15000});
  const paused=await state();assert(!paused.knob,'pause retained joystick knob');
  await page.locator('#enter').tap();await advance(20);const resumed=await state();await advance(12);const after=await state();assert(!after.knob&&distance(resumed,after)<.01&&!after.paused,'resume continued old walking input');
  report.steps.push({name:'Menu while holding joystick; resume is stationary',beforeMenu,paused,resumed,after,pass:true});log('Menu passed');
  await page.locator('#oa-guide').tap();await page.locator('#guide-dialog').waitFor({state:'visible'});await page.locator('#guide-dialog form button').tap();await page.waitForFunction(()=>!document.getElementById('guide-dialog').open);
  report.steps.push({name:'Actual mobile guide open and resume',pass:true});
  assert.deepEqual(report.errors,[]);report.pass=true;
 }catch(e){report.error=String(e?.stack||e);console.error(e);process.exitCode=1;}
 finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();}
 console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exitCode=2;});
