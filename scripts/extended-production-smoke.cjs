// Normal production smoke only: no QA, stills, fast, native, forced render,
// readPixels, gl.finish, synthetic click, teleport, or direct simulation step.
// node scripts/extended-production-smoke.cjs play/index.html
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url'),{createRequire}=require('node:module');
const repo=process.env.CENSUS_REPO||path.resolve(__dirname,'..');
const {chromium}=createRequire(path.join(repo,'package.json'))('playwright');
const file=path.resolve(process.argv[2]),out=process.env.EXT_SMOKE_DIR||'/tmp/tarumt-extended-production-smoke';
const software=process.env.GPU!=='hardware',timeout=Number(process.env.EXT_TIMEOUT_MS||360000),returnEra=process.env.EXT_RETURN_ERA!=='0';
const viewport={width:960,height:540},report={file,sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),bytes:fs.statSync(file).size,viewport,software,returnEra,steps:{},errors:[],notes:['Normal production UI and actual app fence telemetry; no QA state access.','Era target label plus preparation-complete mark and three visible completed world frames establish a fully advanced software blend from source (0.425 per draw); screenshot outside timed window.','Flight altitude/progress from actual HUD; screenshots not used to fabricate traversal.','GL submissions/fences are not hardware presentation FPS.']};
function save(){fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');}
function init(){
 const fences=[],map=new WeakMap(),inputs=[],events=[],paints=[],programs={world:0,other:0};let worldDraws=0,otherDraws=0,lastDraw=0,ctx=null,was=null;
 const $=id=>document.getElementById(id),shown=id=>{const e=$(id);return !!e&&!e.hidden&&e.getClientRects().length>0;};
 const state=()=>({loading:!!$('loading-view')?.open,loadError:!!$('loading-view')?.hasAttribute('data-error'),status:$('loading-status')?.textContent??'',
  overview:shown('campus-portal'),walk:shown('oa-walk-tools')&&!shown('campus-portal'),worldReady:!!$('world')&&!$('world').classList.contains('preparing'),curtain:!!document.querySelector('.oa-curtain'),
  tour:shown('arena-tour-ui'),env:shown('tour-environment'),envOpen:!!$('tour-environment')?.open,eraLabel:$('tour-env-label')?.textContent??'',era:document.querySelector('[data-env="era"][aria-pressed="true"]')?.value??null,
  progress:$('arena-tour-progress')?.value??null,duration:$('arena-tour-progress')?.max??null,clock:$('arena-tour-time')?.textContent??null,displayDuration:$('arena-tour-duration')?.textContent??null,
  altitude:Number($('arena-tour-height')?.textContent??NaN),speed:Number($('arena-tour-speed')?.textContent??NaN),chapter:$('arena-tour-chapter')?.textContent??'',hold:$('arena-tour-pause')?.getAttribute('aria-pressed')==='true',
  pauseText:$('arena-tour-pause')?.textContent,guide:!!$('guide-dialog')?.open,entry:shown('entry'),flightStatus:shown('flight-status'),glLost:ctx?.isContextLost?.()??false,
  buffer:ctx?.canvas?[ctx.canvas.width,ctx.canvas.height]:null,worldDraws,otherDraws});
 for(const name of ['click','keydown'])addEventListener(name,e=>{if(e.isTrusted)inputs.push({at:performance.now(),type:name,id:e.target?.closest?.('button')?.id||e.target?.id||null,code:e.code??null});},{capture:true});
 document.addEventListener('webglcontextlost',e=>events.push({at:performance.now(),type:'webglcontextlost',world:!!e.target?.closest?.('#world')}),true);
 document.addEventListener('webglcontextrestored',e=>events.push({at:performance.now(),type:'webglcontextrestored',world:!!e.target?.closest?.('#world')}),true);
 try{new PerformanceObserver(l=>{for(const e of l.getEntries())paints.push({name:e.name,start:e.startTime,duration:e.duration});}).observe({type:'longtask',buffered:true});}catch{}
 const p=globalThis.WebGL2RenderingContext?.prototype,world=g=>!!g.canvas?.closest?.('#world');
 if(p){
  for(const n of ['drawArrays','drawElements','drawRangeElements','drawArraysInstanced','drawElementsInstanced']){const f=p[n];if(typeof f==='function')p[n]=function(...a){if(world(this)){worldDraws++;ctx=this;}else otherDraws++;return f.apply(this,a);};}
  const cp=p.createProgram;if(cp)p.createProgram=function(...a){programs[world(this)?'world':'other']++;return cp.apply(this,a);};
  const f=p.fenceSync;if(f)p.fenceSync=function(...a){const handle=f.apply(this,a);if(handle){const rec={world:world(this),created:performance.now(),done:null,deleted:null,draws:worldDraws,state:state()};map.set(handle,rec);fences.push(rec);}return handle;};
  const d=p.deleteSync;if(d)p.deleteSync=function(...a){const rec=map.get(a[0]);if(rec)rec.deleted=performance.now();return d.apply(this,a);};
  for(const n of ['getSyncParameter','clientWaitSync']){const old=p[n];if(typeof old==='function')p[n]=function(...a){const v=old.apply(this,a),rec=map.get(a[0]);if(rec&&rec.done===null&&((n==='getSyncParameter'&&a[1]===this.SYNC_STATUS&&v===this.SIGNALED)||(n==='clientWaitSync'&&(v===this.ALREADY_SIGNALED||v===this.CONDITION_SATISFIED))))rec.done=performance.now();return v;};}
 }
 function sample(){const s=state(),key=JSON.stringify({...s,worldDraws:0,otherDraws:0,progress:null});if(key!==was){was=key;events.push({at:performance.now(),type:'state',s});}
  if(worldDraws!==lastDraw){events.push({at:performance.now(),type:'draw-sample',draws:worldDraws-lastDraw,s});lastDraw=worldDraws;}
  requestAnimationFrame(sample);}
 requestAnimationFrame(sample);
 window.__extSmoke={state,marks:()=>performance.getEntriesByType('mark').filter(e=>e.name.startsWith('campus-')).map(e=>({name:e.name,at:e.startTime})),
  fencesSince:(t)=>fences.filter(f=>f.world&&f.created>=t&&f.done!==null),dump:()=>({fences,inputs,events,longTasks:paints,programs})};
}
(async()=>{save();const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required',...(software?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']:[])]});
 let page;
 try{
  page=await browser.newPage({viewport,deviceScaleFactor:1});page.setDefaultTimeout(timeout);await page.addInitScript(init);await page.context().setOffline(true);
  page.on('pageerror',e=>report.errors.push({type:'pageerror',message:e.message}));page.on('console',e=>{if(e.type()==='error')report.errors.push({type:'console',message:e.text()});else if(e.type()==='warning')report.warnings=(report.warnings??[]).concat(e.text());});page.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push({type:'network',url:r.url()});});
  const state=()=>page.evaluate(()=>window.__extSmoke.state()),now=()=>page.evaluate(()=>performance.now()),marks=()=>page.evaluate(()=>window.__extSmoke.marks());
  const wait=async(fn,arg=null,ms=timeout)=>{await page.waitForFunction(fn,arg,{timeout:ms});const s=await state();if(s.loadError||s.glLost)throw Error('Visible loading/context error '+JSON.stringify(s));return s;};
  const shot=async(name)=>{if(process.env.EXT_SCREENSHOTS==='0')return;await page.screenshot({path:path.join(out,name+'.png'),timeout});};
  const click=id=>page.locator('#'+id).click();
  const step=async(name,task)=>{const before=await state(),t=await now();report.steps[name]={before,startMs:t};save();console.log('start',name,JSON.stringify(before));try{const extra=await task(before,t);const after=await state(),end=await now();report.steps[name]={before,startMs:t,after,endMs:end,elapsedMs:end-t,...(extra??{}),fences:await page.evaluate(t=>window.__extSmoke.fencesSince(t),t)};save();console.log('done',name,JSON.stringify({elapsed:end-t,after}));}catch(e){report.steps[name].error=e.message;save();throw e;}};
  const visibleFence=async(t,n=1,era=null,tour=null)=>{
   await wait(({t,n,era,tour})=>{const q=window.__extSmoke,s=q.state();if(s.loadError||s.glLost)return true;
    const f=q.fencesSince(t).filter(x=>!x.state.loading&&!x.state.curtain&&x.state.worldReady&&(era===null||x.state.era===era)&&(tour===null||x.state.tour===tour));
    return f.length>=n;},{t,n,era,tour});
   return page.evaluate(({t,era,tour})=>window.__extSmoke.fencesSince(t).filter(x=>!x.state.loading&&!x.state.curtain&&x.state.worldReady&&(era===null||x.state.era===era)&&(tour===null||x.state.tour===tour)),{t,era,tour});
  };
  await page.goto(pathToFileURL(file).href,{waitUntil:'commit',timeout});
  await wait(()=>{const s=window.__extSmoke?.state();return s&&(s.loadError||s.overview&&!s.loading);});
  report.startup={state:await state(),marks:await marks()};save();await shot('01-overview');
  await step('extended-tour-menu',async()=>{await click('oa-tour');await page.locator('#oa-go-extended-flight').waitFor({state:'visible'});return {label:await page.locator('#oa-go-extended-flight').innerText()};});
  await step('launch-extended',async(_,t)=>{await click('oa-go-extended-flight');await wait(()=>{const s=window.__extSmoke.state();return s.loadError||s.glLost||s.tour&&s.worldReady&&!s.loading&&!s.curtain&&s.duration===203;});
   const f=await visibleFence(t,1,null,true);return {durationSeconds:(await state()).duration,visibleFences:f};});
  await shot('02-extended-start');
  // The opening path holds Gate1 to 1.3s. Wait for measured positive altitude
  // and progress beyond opening hold, not simply a visible tour label.
  await step('actual-airborne',async()=>{await wait(()=>{const s=window.__extSmoke.state();return s.loadError||s.glLost||s.tour&&s.duration===203&&s.progress>1.3&&s.altitude>=.2;},null,Number(process.env.EXT_AIR_TIMEOUT_MS||360000));});
  await step('hold-in-air',async(_,t)=>{await click('arena-tour-pause');await wait(()=>{const s=window.__extSmoke.state();return s.loadError||s.glLost||s.tour&&s.hold&&s.pauseText==='Resume'&&s.altitude>=.2;});const f=await visibleFence(t,1,null,true);const held=await state();return {heldPose:{progress:held.progress,altitude:held.altitude,chapter:held.chapter},visibleFences:f};});await shot('03-held-in-air-present');
  async function era(value){
   await step('switch-era-'+value,async(before,t)=>{
    if(!before.hold||!before.tour||before.altitude<.2)throw Error('Not genuinely held in air');
    if(!before.envOpen)await click('tour-env-label');
    const button=page.locator('[data-env="era"][value="'+value+'"]');await button.click();
    // Preparation mark from actual eraController, not QA direct apply.
    const markName='campus-era-preparation-complete-'+value;
    await wait(({t,name,value})=>{const s=window.__extSmoke.state();if(s.loadError||s.glLost)return true;return window.__extSmoke.marks().some(m=>m.name===name&&m.at>=t)&&s.era===value&&s.hold&&s.tour&&!s.loading&&!s.curtain;},{t,name:markName,value});
    const m=(await marks()).filter(m=>m.name===markName&&m.at>=t).at(-1);if(!m)throw Error('No real era preparation complete mark');
    // Software mixAt advances by at least .425 per normal draw; three visible
    // actual fenced frames establish the full target, not just the changed label.
    const f=await visibleFence(m.at,3,value,true);
    const after=await state();if(Math.abs(after.progress-before.progress)>.001||Math.abs(after.altitude-before.altitude)>.05||!after.hold)throw Error('Held aerial pose drifted during era change');
    return {commitMark:m,requestMarks:(await marks()).filter(m=>m.name==='campus-era-request-'+value&&m.at>=t),actualVisibleFences:f,heldPoseUnchanged:true};
   });await shot('04-held-era-'+value);
  }
  await era('1');if(returnEra)await era('0');
  await step('skip-to-landing',async(_,t)=>{await click('arena-tour-skip');await wait(()=>{const s=window.__extSmoke.state();return s.loadError||s.glLost||!s.tour&&!s.flightStatus&&s.walk&&!s.loading&&!s.curtain;});const f=await visibleFence(t,1,null,false);return {actualVisibleFences:f};});await shot('05-landed');
  await step('open-guide-G',async()=>{await page.keyboard.press('g');await wait(()=>{const s=window.__extSmoke.state();return s.loadError||s.glLost||s.guide;});});await shot('06-guide');
  await step('resume-guide-G',async(_,t)=>{await page.keyboard.press('g');await wait(()=>{const s=window.__extSmoke.state();return s.loadError||s.glLost||!s.guide&&s.walk&&!s.loading&&!s.curtain;});const f=await visibleFence(t,1,null,false);return {actualVisibleFences:f};});await shot('07-resumed');
  report.final=await state();report.marks=await marks();report.pass=report.errors.length===0&&report.final.walk&&!report.final.guide&&!report.final.tour&&!report.final.glLost;
 }catch(e){report.errors.push({type:'harness',message:e.stack||e.message});report.pass=false;console.error(e.message);}
 finally{if(page){report.telemetry=await page.evaluate(()=>window.__extSmoke?.dump()).catch(()=>null);report.final=await page.evaluate(()=>window.__extSmoke?.state()).catch(()=>null);report.marks=await page.evaluate(()=>window.__extSmoke?.marks()).catch(()=>null);if(!report.pass&&process.env.EXT_SCREENSHOTS!=='0')await page.screenshot({path:path.join(out,'failure-state.png')}).catch(()=>{});}await browser.close();save();}
 if(!report.pass||report.errors.length)process.exitCode=1;
})().catch(e=>{report.errors.push({type:'fatal',message:e.stack||e.message});save();console.error(e);process.exitCode=2;});
