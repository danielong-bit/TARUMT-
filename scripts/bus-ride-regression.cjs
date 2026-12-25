// Actual campus bus and board/exit controls in the packed world, with QA clock
// acceleration only for the complete existing loop. Renderer is used at boarding,
// moving in the cabin, and after the support-checked exit.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),fs=require('node:fs');
(async()=>{
 const lifeOff=process.env.BUS_LIFE_OFF==='1',file=path.resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html'),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:Number(process.env.BUS_WIDTH)||800,height:Number(process.env.BUS_HEIGHT)||500},reducedMotion:'reduce'}),errors=[],requests=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error('Page error:',e.message);});page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
  await page.context().setOffline(true);page.setDefaultTimeout(240000);
  await page.goto(pathToFileURL(file).href+'?qa=1&stills=1&fast=1'+(process.env.LITE==='0'?'':'&lite=1')+(lifeOff?'&life=0':''));await page.waitForFunction(()=>window.__campus?.busStep);
  await page.evaluate(()=>document.getElementById('enter').click());
  const initial=await page.evaluate(()=>{
   const q=window.__campus;
   const stop=q.arrivals().find(a=>a.key==='bus-bay-2');
   if(!stop?.ready||!q.teleport(stop.x,stop.z,stop.supportId))throw Error('No verified boarding platform');
   q.freeze(true);q.view(stop.yaw,stop.pitch);return {x:stop.x,z:stop.z,support:stop.supportId};
  });console.log('boarding platform',initial);
  // Request while waiting, then verify only the open-door action boards.
  if(lifeOff){
   const inactive=await page.evaluate(()=>{const q=window.__campus,b=document.getElementById('campus-bus-action');q.busStep(10);const s=q.state();return {button:b.textContent,hidden:b.hidden,disabled:b.disabled,preference:document.getElementById('living-campus').checked,bus:s.campusBus.enabled,people:s.campusLife.enabled,cats:s.campusCats.visible};});
   assert.deepEqual(inactive,{button:'Bay 2 · Request boarding · U',hidden:false,disabled:false,preference:false,bus:false,people:false,cats:0});
  }
  const request=await page.evaluate(()=>{const b=document.getElementById('campus-bus-action');window.__campus.busStep(1);if(b.textContent.includes('Request boarding')){b.click();return window.__campus.state().campusBus.stopRequested;}return null;});assert.notEqual(request,false);
  const before=await page.evaluate(()=>{const q=window.__campus;for(let i=0;i<1000;i++){q.busStep(1);if(!document.getElementById('campus-bus-action').hidden&&!document.getElementById('campus-bus-action').disabled&&document.getElementById('campus-bus-action').textContent.startsWith('Board TAR UMT bus'))return q.state().campusBus;}throw Error('Bus never presented the board button '+JSON.stringify(q.state().campusBus));});
  if(lifeOff){const prefs=await page.evaluate(()=>({life:document.getElementById('living-campus').checked,people:window.__campus.state().campusLife.enabled,bus:window.__campus.state().campusBus.enabled,cats:window.__campus.state().campusCats.visible}));assert.deepEqual(prefs,{life:false,people:false,bus:true,cats:0});}
  assert(before.door>.8&&before.speed===0);await page.evaluate(()=>{window.__campus.view(Math.PI/2,0);window.__campus.step(16);});if(process.env.PROOF_DIR)await page.screenshot({path:path.join(process.env.PROOF_DIR,'bus-exterior.png')});assert.match(await page.locator('#campus-bus-action').innerText(),/Board TAR UMT bus/);
  const collision=await page.evaluate(()=>{const q=window.__campus,s=q.state().campusBus,sin=Math.sin(s.yaw),cos=Math.cos(s.yaw),x=s.x-3*cos,z=s.z+3*sin;if(!q.teleport(x,z,'ground'))throw Error('Bus flank probe blocked by unexpected static geometry');q.move(4*cos,-4*sin);const p=q.state(),side=(p.x-s.x)*cos-(p.z-s.z)*sin,platform=q.arrivals().find(a=>a.key==='bus-bay-2');if(!q.teleport(platform.x,platform.z,platform.supportId))throw Error('Cannot return to platform');q.busStep(1);return side;});assert(collision< -1.46,`player clipped bus side: ${collision}`);
  const modifiers=await page.evaluate(()=>{const before=window.__campus.state().busRiding;return ['ctrlKey','metaKey','altKey','shiftKey'].map(k=>{const e=new KeyboardEvent('keydown',{code:'KeyU',bubbles:true,cancelable:true,[k]:true});document.dispatchEvent(e);return e.defaultPrevented||window.__campus.state().busRiding!==before;});});assert.deepEqual(modifiers,[false,false,false,false]);
  await page.evaluate(()=>{document.getElementById('campus-bus-action').click();window.__campus.step(16);});
  const boarded=await page.evaluate(()=>{const s=window.__campus.state();return {riding:s.busRiding,support:s.supportId,x:s.x,y:s.y,z:s.z,bus:s.campusBus};});
  assert(boarded.riding&&boarded.bus.passenger);assert.equal(boarded.support,'campus-bus-passenger');console.log('boarded',boarded);
  if(process.env.PROOF_DIR)await page.screenshot({path:path.join(process.env.PROOF_DIR,'bus-queue.png')});
  const journey=await page.evaluate(()=>{const q=window.__campus;for(let i=0;i<1100;i++){q.busStep(1);if(q.state().campusBus.speed>2){q.step(16);const s=q.state();return {x:s.x,z:s.z,bus:s.campusBus,riding:s.busRiding,era:s.target};}}throw Error('Bus did not depart');});
  assert(journey.riding&&journey.bus.speed>2&&journey.bus.door===0);
  // Exercise the settings handler while moving. It must turn off pedestrians
  // and cats without hiding the occupied shuttle or breaking its exit action.
  if(lifeOff){const prefs=await page.evaluate(()=>{const life=document.getElementById('living-campus');life.checked=true;life.dispatchEvent(new Event('change'));life.checked=false;life.dispatchEvent(new Event('change'));const s=window.__campus.state();return {life:life.checked,people:s.campusLife.enabled,bus:s.campusBus.enabled,cats:s.campusCats.visible};});assert.deepEqual(prefs,{life:false,people:false,bus:true,cats:0});}
if(process.env.PROOF_DIR)await page.screenshot({path:path.join(process.env.PROOF_DIR,'bus-cabin.png')});
  await page.evaluate(()=>{window.__campus.switchTimeline();document.getElementById('campus-bus-action').click();});
  assert(await page.evaluate(()=>window.__campus.state().busExitRequested));assert.equal(await page.evaluate(()=>window.__campus.state().target),0);
  const disembarked=await page.evaluate(()=>{const q=window.__campus;let maxGap=0,steps=0;
   for(let i=0;i<3000;i++){q.busStep(1);steps++;const s=q.state();if(!s.busRiding){q.step(16);return {steps,maxGap,x:s.x,z:s.z,y:s.y,support:s.supportId,bus:s.campusBus,riding:s.busRiding};}maxGap=Math.max(maxGap,Math.hypot(s.x-s.campusBus.x,s.z-s.campusBus.z));}
   throw Error('No exit at next stop');
  });
  assert(!disembarked.riding&&!disembarked.bus.passenger);assert.equal(disembarked.support,initial.support);assert(Math.hypot(disembarked.x-initial.x,disembarked.z-initial.z)<.002);assert(disembarked.bus.door>.8&&disembarked.bus.speed===0);if(lifeOff){const prefs=await page.evaluate(()=>({life:document.getElementById('living-campus').checked,people:window.__campus.state().campusLife.enabled,bus:window.__campus.state().campusBus.enabled,cats:window.__campus.state().campusCats.visible}));assert.deepEqual(prefs,{life:false,people:false,bus:false,cats:0});}assert(disembarked.maxGap<3.2);
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);const result={lifeOff,initial,request,before,boarded,journey,disembarked,collision,modifiers,errors,requests};console.log(JSON.stringify(result,null,2));if(process.env.PROOF_DIR)fs.writeFileSync(path.join(process.env.PROOF_DIR,'bus-ride.json'),JSON.stringify(result,null,2)+'\n');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
