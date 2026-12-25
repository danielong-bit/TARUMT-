// Isolated real WebGL_lose_context fault diagnostic, NOT a perf benchmark.
// From repo root:
// CHROMIUM_PATH=/tmp/chromium FAULT_OUT=/tmp/tarumt-context-recovery.json node scripts/perf-context-recovery.cjs play/index.html
// FAULT_MODE=entry is optional; FAULT_LATE=1 holds loss 17s and tests terminal Reload.
const {recoveryReveal,walkingPreparationFence}=require('./context-recovery-trace.cjs');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{createRequire}=require('node:module');
const file=path.resolve(process.argv[2]||'play/index.html'),root=process.env.REPO_ROOT||process.cwd();
const {chromium}=createRequire(path.join(root,'package.json'))('playwright');
const output=path.resolve(process.env.FAULT_OUT||'/tmp/tarumt-context-recovery.json');
const viewport={width:Number(process.env.FAULT_WIDTH)||960,height:Number(process.env.FAULT_HEIGHT)||540};
const query=process.env.FAULT_QUERY||'';
const mode=process.env.FAULT_MODE||'startup',late=process.env.FAULT_LATE==='1',delay=late?17000:1000;
if(!['startup','entry'].includes(mode)||late&&mode!=='startup')throw Error('Use startup/entry; late restore diagnostic is startup-only.');
const timeout=Number(process.env.FAULT_TIMEOUT||900000),deadline=Date.now()+timeout,remaining=()=>Math.max(1000,deadline-Date.now());
const result={diagnostic:'injected-webgl-context-loss-not-performance-benchmark',sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),file,viewport,query,mode,late,delay,timeout,startedAt:new Date().toISOString(),errors:[],console:[],steps:[]};
function save(){fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output+'.tmp',JSON.stringify(result,null,2)+'\n');fs.renameSync(output+'.tmp',output);}
function install({mode,delay}){
 const events=[],states=[],fences=[],syncs=new WeakMap();
 const proto=globalThis.WebGL2RenderingContext?.prototype;
 let app=null,extension=null,injected=false,unsupported=false,recoveryScheduled=false,epoch=0,drawSerial=0,lastDrawAt=-1,armed=mode==='startup',armedAt=0,armedSerial=0;
 const now=()=>performance.now(),el=id=>document.getElementById(id);
 const state=()=>{const v=el('loading-view'),p=el('campus-portal'),w=el('world');return {open:!!v?.open,error:!!v?.hasAttribute('data-error'),retryVisible:!!el('loading-retry')&&!el('loading-retry').hidden,label:el('loading-status')?.textContent??'',overview:!!p&&!p.hidden,walk:!!p&&p.hidden&&!!el('oa-walk-tools')&&!el('oa-walk-tools').hidden,entryPaused:!!p&&p.hidden&&!!el('entry')&&!el('entry').hidden&&!!el('enter')&&!el('enter').disabled,worldReady:!!w&&!w.classList.contains('preparing'),curtain:!!document.querySelector('.oa-curtain')};};
 let lastState='';
 function sample(reason){const s=state(),key=JSON.stringify(s);if(key!==lastState||reason!=='mutation'){states.push({t:now(),reason,epoch,drawSerial,...s});lastState=key;}return s;}
 function event(name,details={}){const e={name,t:now(),epoch,drawSerial,...details};events.push(e);return e;}
 function watch(){const v=el('loading-view');if(!v)return false;
  new MutationObserver(()=>sample('mutation')).observe(v,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','data-error'],characterData:true});
  sample('loader-mounted');return true;
 }
 if(!watch()){const obs=new MutationObserver(()=>{if(watch())obs.disconnect();});obs.observe(document,{childList:true,subtree:true});}
 function actual(gl){if(app)return gl===app;const world=el('world');if(!world||!world.contains(gl.canvas))return false;app=gl;
  try{const ext=gl.getExtension('WEBGL_debug_renderer_info');event('renderer',{renderer:String(gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER))});}catch{}
  gl.canvas.addEventListener('webglcontextlost',()=>{
   const e=event('lost');epoch++;queueMicrotask(()=>Object.assign(e,{afterListeners:sample('lost')}));
   if(injected&&!recoveryScheduled){recoveryScheduled=true;setTimeout(()=>{event('restore-request');try{extension.restoreContext();}catch(error){event('restore-error',{error:String(error)});}},delay);}
  },true);
  gl.canvas.addEventListener('webglcontextrestored',()=>{const e=event('restored');queueMicrotask(()=>Object.assign(e,{afterListeners:sample('restored')}));},true);
  return true;
 }
 const mark=name=>performance.getEntriesByName(name,'mark').at(-1)?.startTime??-1;
 const shouldInject=()=>{
  if(!armed||injected||unsupported)return false;
  if(mode==='startup'){const era=mark('campus-initial-era-shaders-ready');return era>=0&&lastDrawAt>=era&&mark('campus-walking-frame-submitted-and-warmup-drained')<0;}
  return state().walk&&drawSerial>armedSerial&&lastDrawAt>=armedAt;
 };
 if(proto){
  for(const name of ['drawArrays','drawElements','drawRangeElements','drawArraysInstanced','drawElementsInstanced']){
   const orig=proto[name];if(typeof orig!=='function')continue;
   proto[name]=function(...args){const relevant=actual(this),value=orig.apply(this,args);if(relevant&&!this.isContextLost()){drawSerial++;lastDrawAt=now();}return value;};
  }
  const origFence=proto.fenceSync;
  if(typeof origFence==='function')proto.fenceSync=function(...args){
   const relevant=actual(this);
   if(relevant&&shouldInject()){
    extension=this.getExtension('WEBGL_lose_context');
    if(!extension){unsupported=true;event('extension-unavailable');}
    else{injected=true;event('inject',{mode,lastDrawAt,eraMark:mark('campus-initial-era-shaders-ready'),...state()});extension.loseContext();}
   }
   const fence=origFence.apply(this,args);
   if(relevant&&fence){const f={t:now(),epoch,drawSerial,lastDrawAt,complete:null,deleted:null,overview:state().overview};syncs.set(fence,f);fences.push(f);}
   return fence;
  };
  const client=proto.clientWaitSync;
  if(typeof client==='function')proto.clientWaitSync=function(...args){const r=client.apply(this,args),f=syncs.get(args[0]);if(f&&f.complete===null&&(r===this.ALREADY_SIGNALED||r===this.CONDITION_SATISFIED)){f.complete=now();f.status=r;}return r;};
  const sync=proto.getSyncParameter;
  if(typeof sync==='function')proto.getSyncParameter=function(...args){const r=sync.apply(this,args),f=syncs.get(args[0]);if(f&&args[1]===this.SYNC_STATUS&&f.complete===null&&r===this.SIGNALED){f.complete=now();f.status=r;}return r;};
  const del=proto.deleteSync;
  if(typeof del==='function')proto.deleteSync=function(...args){const f=syncs.get(args[0]);if(f)f.deleted=now();return del.apply(this,args);};
 }
 document.addEventListener('DOMContentLoaded',()=>sample('dom-ready'));
 window.__startupFault={
  state, events, states, fences, status:()=>({injected,unsupported,epoch,drawSerial,lastDrawAt,state:state()}),
  armEntry(){armed=true;armedAt=now();armedSerial=drawSerial;event('entry-armed');},
  report:()=>({mode,delay,injected,unsupported,epoch,drawSerial,events,states,fences,marks:performance.getEntriesByType('mark').filter(m=>m.name.startsWith('campus-')).map(m=>({name:m.name,t:m.startTime})),state:state()})
 };
}
(async()=>{
 let browser,page;
 try{
  const software=process.env.GPU!=='hardware';
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required',...(software?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']:[])]});
  result.browser=browser.version();result.requestedSoftware=software;
  page=await browser.newPage({viewport,deviceScaleFactor:1});
  page.on('pageerror',e=>result.errors.push(String(e)));
  page.on('console',m=>{if(['error','warning'].includes(m.type()))result.console.push({type:m.type(),text:m.text()});});
  await page.context().setOffline(true);page.setDefaultTimeout(remaining());
  await page.addInitScript(install,{mode,delay});
  const target=pathToFileURL(file);if(query)target.search=query;
  await page.goto(target.href,{waitUntil:'commit',timeout:remaining()});
  const wait=(predicate)=>page.waitForFunction(predicate,null,{timeout:remaining(),polling:200});
  const overviewReady=()=>{const s=window.__startupFault.state();return s.overview&&!s.open&&!s.curtain&&s.worldReady&&!s.error;};
  const walkReady=()=>{const s=window.__startupFault.state();return s.walk&&!s.open&&!s.curtain&&s.worldReady&&!s.error;};
  const get=()=>page.evaluate(()=>window.__startupFault.report());
  if(mode==='entry'){
   await wait(overviewReady);result.steps.push('normal-startup-ready');save();
   await page.evaluate(()=>window.__startupFault.armEntry());
   await page.locator('#oa-start').click({timeout:remaining()});
  }
  await wait(()=>{const p=window.__startupFault;return !!p&&(p.events.some(e=>e.name==='restored')||p.status().unsupported||!p.status().injected&&p.state().error);});
  result.trace=await get();save();
  if(result.trace.unsupported){result.status='SKIPPED: actual WEBGL_lose_context unavailable';return;}
  const inject=result.trace.events.filter(e=>e.name==='inject'),loss=result.trace.events.filter(e=>e.name==='lost'),restore=result.trace.events.filter(e=>e.name==='restored');
  assert.equal(inject.length,1,'one extension injection required');assert.equal(loss.length,1,'one actual loss event required');assert.equal(restore.length,1,'one actual restore event required');
  assert.ok(restore[0].t>loss[0].t,'real restore must follow loss');
  // Capture handlers and app listeners may be separated by a microtask
  // checkpoint. Require a real observed dialog state during the loss interval,
  // rather than assuming the capture hook's microtask ran after every listener.
  const duringLoss=result.trace.states.find(s=>s.t>=loss[0].t&&s.t<restore[0].t&&s.open&&s.retryVisible);
  assert.ok(duringLoss,'loss displays loading and Reload before restoration');
  result.steps.push('actual-loss-and-restore-events-confirmed');save();
  if(late){
   await wait(()=>{const s=window.__startupFault.state();return s.open&&s.error&&s.retryVisible;});
   const trace=await get(),terminal=trace.states.filter(s=>s.error&&s.open&&s.retryVisible);
   assert.ok(terminal.some(s=>s.t<restore[0].t),'fatal timeout must precede delayed restoration');
   assert.equal(trace.state.label,terminal[0].label,'late restoration cannot replace the error text');
   result.trace=trace;result.steps.push('terminal-retry-retained-after-late-restore');result.status='PASS';return;
  }
  await wait(mode==='entry'?()=>{const s=window.__startupFault.state();return s.error||s.entryPaused&&!s.open&&!s.curtain&&s.worldReady;}:()=>{const s=window.__startupFault.state();return s.error||s.overview&&!s.open&&!s.curtain&&s.worldReady;});
  const trace=await get();
  assert.equal(trace.state.error,false,'recovery must succeed without terminal loader error');
  let confirmed;
  const post=trace.fences.filter(f=>f.epoch===restore[0].epoch&&f.complete!==null&&f.t>=restore[0].t&&f.drawSerial>restore[0].drawSerial&&f.lastDrawAt>=restore[0].t);
  if(mode==='startup'){
   const era=trace.marks.filter(m=>m.name==='campus-initial-era-shaders-ready'&&m.t>=restore[0].t).at(-1);
   const drained=trace.marks.filter(m=>m.name==='campus-walking-frame-submitted-and-warmup-drained'&&m.t>=restore[0].t).at(-1);
   assert.ok(era&&drained,'new generation needs actual era warmup and walking-frame completion marks');
   confirmed=post.find(f=>f.lastDrawAt>=era.t&&f.complete<=drained.t);
   assert.ok(confirmed,'walking fence really completed in restored generation before drained mark');
   const mapFence=post.find(f=>f.lastDrawAt>=drained.t);
   assert.ok(mapFence,'actual map render completed after restored walking preparation');
   result.confirmed={walk:confirmed,map:mapFence,drained:drained.t};
   confirmed=mapFence;
  }else{
   // Require the latest completed actual walking preparation fence at
   // the restored paused cover, not an earlier shader warmup draw.
   const reveal=recoveryReveal(trace.states,duringLoss,restore[0]);
   confirmed=walkingPreparationFence(post,trace.states,duringLoss,restore[0],reveal);
   assert.ok(confirmed,'restored walking preparation fence completed before paused cover');result.confirmed={walk:confirmed};
  }
  const revealed=recoveryReveal(trace.states,duringLoss,restore[0]);
  assert.ok(revealed&&revealed.t>=confirmed.complete,'loader cannot close before new generation completes actual frame fence');
  result.trace=trace;result.steps.push('post-restore-actual-render-and-no-premature-reveal');save();
  if(process.env.FAULT_SCREEN){await page.screenshot({path:process.env.FAULT_SCREEN});}
  if(mode==='startup'){await page.locator('#oa-start').click({timeout:remaining()});await wait(walkReady);result.steps.push('first-person-entry-after-restoration');}
  else{
   // A real lost context deliberately pauses and clears input. Verify the
   // loader/curtain revealed the restored cover before the user resumes,
   // not a hidden walking tool or automatic movement.
   assert.equal(trace.state.entryPaused,true,'restored walking entry remains safely paused');
   await page.locator('#enter').click({timeout:remaining()});await wait(walkReady);
   result.steps.push('deliberate-resume-after-restoration');
  }
  await page.keyboard.down('KeyW');await page.waitForTimeout(400);await page.keyboard.up('KeyW');
  await page.keyboard.press('KeyB');await wait(overviewReady);result.steps.push('map-return');
  await page.locator('#oa-start').click({timeout:remaining()});await wait(walkReady);result.steps.push('resume-walking');
  assert.deepEqual(result.errors,[],'no application exceptions in recovery or subsequent transitions');
  result.status='PASS';
 }catch(error){result.status='FAIL';result.failure=String(error.stack||error);process.exitCode=1;}
 finally{
  if(page)try{result.trace=await page.evaluate(()=>window.__startupFault?.report());}catch{}
  result.finishedAt=new Date().toISOString();save();if(browser)await browser.close();
  console.log(JSON.stringify({status:result.status,mode,late,sha256:result.sha256,steps:result.steps,failure:result.failure,output}));
 }
})();
