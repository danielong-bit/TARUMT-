const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),{resolve}=require('node:path');
const file=resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html');
const mode=process.argv[3]||'desktop',mobile=mode==='phone',offlineBuild=mode==='production';
const url='file://'+file+(offlineBuild?'':'?qa=1&stills=1&fast=1');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--single-process','--no-zygote']});
 const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1});
 await context.setOffline(true);const p=await context.newPage(),errors=[],net=[],checks=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('request',r=>{if(/^https?:/.test(r.url()))net.push(r.url());});
 await p.goto(url,{waitUntil:'load',timeout:40000});await p.waitForFunction(()=>document.querySelector('#world canvas'),null,{polling:200});
 const test=(label,val)=>{assert.ok(val,label);checks.push(label);};
 const onto=(sel)=>mobile?p.locator(sel).tap():p.locator(sel).click();
 const fit=()=>p.evaluate(()=>{const d=document.documentElement;const rr=[...document.querySelectorAll('.entry-routes button')].map(b=>b.getBoundingClientRect());return d.scrollWidth<=innerWidth&&rr.every(r=>r.top>=0&&r.bottom<=innerHeight&&r.width>=90);});
 test('visible entry buttons fit immediately',await fit());
 if(mobile){
  await p.setViewportSize({width:844,height:390});test('landscape entry controls fit',await fit());await p.setViewportSize({width:390,height:844});
 }
 await onto('#enter-melati');
 const gate=await p.evaluate(()=>{const r=window.__campus?.state(),d=document.querySelector('#entry');return {x:r?.x,z:r?.z,film:r?.film,paused:!d.hidden,locked:!!document.pointerLockElement,diagnostic:typeof window.__campus};});
 assert.equal(gate.paused,false);checks.push('Gate 3 start opens via visible button');
 if(offlineBuild){test('no QA globals in production',gate.diagnostic==='undefined');}
 else {
  test('Gate 3 start is on the real separated approach',Math.abs(gate.x+286.1)<.01&&Math.abs(gate.z+115.3)<.01);
  if(!mobile)test('desktop Gate 3 click locks mouse and enables HDR film',gate.locked&&gate.film===true);
  else test('phone uses the direct low-cost path',gate.film===false);
 }
 await (mobile?p.locator('#shift').tap():p.keyboard.press('t'));
 test('timeline shift shows the Aftermath caption',await p.locator('#world-caption').textContent()==='THE AFTERMATH');
 if(!offlineBuild){
  const frame=await p.evaluate(()=>{
   const q=window.__campus;
   q.still(-286.1,-115.3,-2.402,.02,0,980,560);
   const a=q.state();const data=document.querySelector('canvas').toDataURL('image/jpeg',.91).split(',')[1];
   q.still(-286.1,-115.3,-2.402,.02,1,980,560);
   const b=q.state();return {a:[a.x,a.z,a.blend],b:[b.x,b.z,b.blend],data};
  });
  test('both timelines render the same Gate 3 location',frame.a[0]===frame.b[0]&&frame.a[1]===frame.b[1]&&frame.a[2]===0&&frame.b[2]===1);
  if(process.env.CAMPUS_GATE3)fs.writeFileSync(process.env.CAMPUS_GATE3,Buffer.from(frame.data,'base64'));
 }
 test('no console exceptions or HTTP requests',errors.length===0&&net.length===0);
 console.log(JSON.stringify({mode,checks,errors,net},null,2));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
