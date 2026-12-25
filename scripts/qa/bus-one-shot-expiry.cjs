// Actual packaged QA world: one deliberate life-off bus request, no boarding.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const [file,out]=process.argv.slice(2),fixed=process.env.BUS_ONESHOT_EXPECT==='fixed',r={sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),fixed,errors:[]};
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:480,height:300},deviceScaleFactor:1,reducedMotion:'reduce'});await page.context().setOffline(true);page.setDefaultTimeout(240000);page.on('pageerror',e=>r.errors.push(e.message));
 await page.goto(pathToFileURL(path.resolve(file)).href+'?qa=1&stills=1&fast=1&lite=1&life=0');await page.waitForFunction(()=>window.__campus?.busStep);
 await page.evaluate(()=>document.getElementById('enter').click());
 r.result=await page.evaluate(()=>{
  const q=window.__campus,stop=q.arrivals().find(a=>a.key==='bus-bay-2'),b=document.getElementById('campus-bus-action');
  if(!stop?.ready||!q.teleport(stop.x,stop.z,stop.supportId))throw Error('No verified boarding platform');
  q.freeze(true);q.view(stop.yaw,stop.pitch);q.busStep(1);
  const snapshot=()=>{const s=q.state();return {enabled:s.campusBus.enabled,visible:s.campusBus.visible,requested:s.campusBus.stopRequested,dwell:s.campusBus.dwell,span:s.campusBus.stopSpan,stops:s.campusBus.stops,status:s.campusBus.status,door:s.campusBus.door,passenger:s.campusBus.passenger,pref:document.getElementById('living-campus').checked,life:s.campusLife.enabled,button:b.textContent,hidden:b.hidden,disabled:b.disabled};};
  const initial=snapshot();if(initial.enabled||initial.pref||initial.hidden||initial.disabled)throw Error('Life-off platform unavailable');
  b.click();const requested=snapshot();
  let arrival=null,iterations=0;for(let i=0;i<2000;i++){q.busStep(1);const s=snapshot();if(s.dwell>0&&s.span===30&&s.door>.8){arrival=s;iterations=i+1;break;}}
  if(!arrival)throw Error('Requested boarding hold not found');
  // Do not board; wait until the completed requested hold elapses, then
  // give the ordinary coach state several more ticks for any cleanup.
  const gate=q.arrivals().find(a=>a.key==='gate-1');if(!gate?.ready||!q.teleport(gate.x,gate.z,gate.supportId))throw Error('Cannot leave platform');for(let i=0;i<900;i++)q.busStep(1);
  const after=snapshot();
  if(!q.teleport(stop.x,stop.z,stop.supportId))throw Error('Cannot return to platform');q.busStep(1);
  const returned=snapshot();
  let reopened=null;
  if(!returned.enabled){b.click();for(let i=0;i<100;i++){q.busStep(1);if(b.textContent.startsWith('Board TAR UMT bus')&&!b.disabled&&!b.hidden){reopened=snapshot();break;}}}
  return {initial,requested,arrival,iterations,after,returned,reopened};
 });
 const {initial,requested,arrival,after,returned}=r.result;
 assert.equal(initial.enabled,false);assert.equal(requested.enabled,true);assert.equal(arrival.span,30);assert.equal(after.passenger,false);assert.equal(after.pref,false);assert.equal(after.life,false);assert.equal(after.dwell,0);
 r.released=!after.enabled&&!after.visible&&!returned.enabled&&!returned.hidden&&!returned.disabled&&returned.button.includes('Request boarding');
 if(fixed){assert(r.released,'non-boarded life-off request did not expire');assert(r.result.reopened?.door>.8&&r.result.reopened.span===30,'second request did not reopen at existing platform');}assert.deepEqual(r.errors,[]);r.pass=true;
}catch(e){r.failure=e.stack;r.pass=false;console.error(e.message);process.exitCode=1;}finally{fs.writeFileSync(out,JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify(r,null,2));await browser.close();}})().catch(e=>{console.error(e);process.exitCode=2});
