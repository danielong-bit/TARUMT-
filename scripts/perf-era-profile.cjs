// Production-only epoch-switch benchmark. No app hooks, QA flags, forced GPU
// completion or readback in timed windows. The actual film "blend" uniform and
// app-created WebGL fences identify submitted and GPU-completed era endpoints.
// CHROMIUM_PATH=/tmp/chromium ERA_OUT=/tmp/tarumt-era-baseline.json node scripts/perf-era-profile.cjs play/index.html
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const file=path.resolve(process.argv[2]||'play/index.html'),out=process.env.ERA_OUT||'/tmp/tarumt-era-baseline.json',cap=Number(process.env.ERA_BUDGET_MS||550000),deadline=Date.now()+cap;
const report={sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),file:path.basename(file),viewport:{width:960,height:540},startedAt:new Date().toISOString(),steps:{},errors:[],notes:['Production normal RAF, trusted T key. SwiftShader GL submission/fence evidence; not hardware/display FPS. Screenshots outside timed phase.']};
function save(){fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out+'.tmp',JSON.stringify(report,null,2));fs.renameSync(out+'.tmp',out);}
function emit(k,v){report.steps[k]=v;save();console.log(k,JSON.stringify(v));}
function init(){
 const w={draws:0,programs:0,shaderCompiles:0,textureCalls:0,bufferCalls:0,textureBytesKnown:0,bufferBytesKnown:0};
 const frames=[],tasks=[],paints=[],slow=[],fences=[],filmDraws=[],markers=[],resourceCalls=[];
 let prior=performance.now(),prevDraw=0,prevPrograms=0,phase=null,currentProgram=null,drawFramebuffer=null,lastFilm=null,lastFilmSerial=0;
 const locs=new WeakMap(),programs=new WeakMap(),syncs=new WeakMap(),$=id=>document.getElementById(id);
 const state=()=>({loading:!!$('loading-view')?.open,loadError:!!$('loading-view')?.hasAttribute('data-error'),overview:!!$('campus-portal')&&!$('campus-portal').hidden,walk:!!$('oa-walk-tools')&&!$('oa-walk-tools').hidden&&!!$('campus-portal')&&$('campus-portal').hidden,worldReady:!!$('world')&&!$('world').classList.contains('preparing'),waiting:!!document.querySelector('.oa-curtain'),caption:$('world-caption')?.classList.contains('show')?$('world-caption').textContent:'',status:$('loading-status')?.textContent});
 function observe(type,into){try{new PerformanceObserver(l=>{for(const e of l.getEntries())into.push({name:e.name,start:e.startTime,duration:e.duration});}).observe({type,buffered:true});}catch{}}
 observe('longtask',tasks);observe('paint',paints);
 const p=WebGL2RenderingContext.prototype,wrap=(n,f)=>{const orig=p[n];if(typeof orig==='function')p[n]=function(...a){return f.call(this,orig,a);};};
 wrap('getUniformLocation',function(orig,a){const result=orig.apply(this,a);if(result&&(a[1]==='blend'||a[1]==='uCampusEra'))locs.set(result,{name:a[1],program:a[0]});return result;});
 wrap('uniform1f',function(orig,a){const l=locs.get(a[0]);if(l){let x=programs.get(l.program);if(!x)programs.set(l.program,x={});x[l.name]=a[1];}return orig.apply(this,a);});
 wrap('useProgram',function(orig,a){currentProgram=a[0];return orig.apply(this,a);});
 wrap('bindFramebuffer',function(orig,a){if(a[0]===this.FRAMEBUFFER||a[0]===this.DRAW_FRAMEBUFFER)drawFramebuffer=a[1];return orig.apply(this,a);});
 for(const n of ['drawArrays','drawElements','drawRangeElements','drawArraysInstanced','drawElementsInstanced'])wrap(n,function(orig,a){
  w.draws++;const v=programs.get(currentProgram),result=orig.apply(this,a);
  if(drawFramebuffer===null&&Number.isFinite(v?.blend)){const m={serial:++lastFilmSerial,t:performance.now(),blend:v.blend,draws:w.draws,programs:w.programs};lastFilm=m;filmDraws.push(m);}
  return result;
 });
 wrap('fenceSync',function(orig,a){const result=orig.apply(this,a);if(result){const m={t:performance.now(),draws:w.draws,film:lastFilm?{...lastFilm}:null,complete:null,deleted:null};syncs.set(result,m);fences.push(m);}return result;});
 const fenceCheck=(n,complete)=>wrap(n,function(orig,a){const result=orig.apply(this,a),f=syncs.get(a[0]);if(f&&f.complete===null&&complete.call(this,result,a))f.complete=performance.now();return result;});
 fenceCheck('getSyncParameter',function(r,a){return a[1]===this.SYNC_STATUS&&r===this.SIGNALED;});
 fenceCheck('clientWaitSync',function(r){return r===this.ALREADY_SIGNALED||r===this.CONDITION_SATISFIED;});
 wrap('deleteSync',function(orig,a){const f=syncs.get(a[0]);if(f)f.deleted=performance.now();return orig.apply(this,a);});
 for(const n of ['createProgram','compileShader','getProgramParameter','getShaderParameter','linkProgram','getUniformLocation','getAttribLocation','texImage2D','texSubImage2D','compressedTexImage2D','compressedTexSubImage2D','bufferData','bufferSubData']){
  wrap(n,function(orig,a){const t=performance.now(),r=orig.apply(this,a),duration=performance.now()-t;
   if(n==='createProgram')w.programs++;if(n==='compileShader')w.shaderCompiles++;
   const texture=n.includes('TexImage')||n.includes('TexSubImage')||n==='texImage2D'||n==='texSubImage2D',buffer=n==='bufferData'||n==='bufferSubData';
   if(texture||buffer){let source=buffer?a[n==='bufferData'?1:2]:a.at(-1),bytes=source?.byteLength??(buffer&&typeof source==='number'?source:null);
    if(buffer){w.bufferCalls++;w.bufferBytesKnown+=bytes??0;}else{w.textureCalls++;w.textureBytesKnown+=bytes??0;}
    if(phase)resourceCalls.push({t,duration,name:n,bytes:bytes??null,target:a[0],sourceType:source?.constructor?.name??typeof source});
   }
   if(duration>=20)slow.push({t,duration,name:n,sourceType:a.at(-1)?.constructor?.name??null});
   return r;
  });
 }
 addEventListener('keydown',e=>{if(e.isTrusted&&e.code==='KeyT'&&phase&&phase.input===null){phase.input={t:e.timeStamp,observed:performance.now(),trusted:true,key:e.code};markers.push({name:phase.name,...phase.input});}},{capture:true});
 requestAnimationFrame(function sample(t){frames.push({t,observed:performance.now(),interval:t-prior,draws:w.draws-prevDraw,programs:w.programs-prevPrograms,totalPrograms:w.programs,film:lastFilm?.serial??0,state:state()});prior=t;prevDraw=w.draws;prevPrograms=w.programs;requestAnimationFrame(sample);});
 const heap=()=>performance.memory?{usedJSHeapSize:performance.memory.usedJSHeapSize,totalJSHeapSize:performance.memory.totalJSHeapSize}:null;
 function begin(name,target){phase={name,target,start:performance.now(),input:null,prior:state(),serial:lastFilmSerial,before:{...w},heapBefore:heap()};return phase;}
 function status(){if(!phase)return null;const input=phase.input?.observed??phase.start,target=phase.target;
  const film=filmDraws.filter(f=>f.serial>phase.serial&&f.t>=input),changed=film.find(f=>target===1?f.blend>0.001:f.blend<0.999),endpoint=film.find(f=>target===1?f.blend>=.999:f.blend<=.001);
  const fDone=changed&&fences.find(f=>f.complete!==null&&f.film?.serial>=changed.serial&&f.film.serial>phase.serial);
  const eDone=endpoint&&fences.find(f=>f.complete!==null&&f.film?.serial>=endpoint.serial&&f.film.serial>phase.serial&&(target===1?f.film.blend>=.999:f.film.blend<=.001));
  return {phase,changed:changed??null,endpoint:endpoint??null,firstGpuFence:fDone??null,settledGpuFence:eDone??null,state:state(),latestFilm:lastFilm??null,elapsed:performance.now()-input};
 }
 function finish(){const s=status(),e=performance.now(),b=phase.input?.observed??phase.start,fr=frames.filter(f=>f.observed>=b&&f.observed<=e),dr=fr.filter(f=>f.draws>0),ls=tasks.filter(x=>x.start+x.duration>=b&&x.start<=e),gl=slow.filter(x=>x.t+x.duration>=b&&x.t<=e),calls=resourceCalls.filter(x=>x.t>=b&&x.t<=e),q=(x,v)=>x.length?[...x].sort((a,b)=>a-b)[Math.floor((x.length-1)*v)]:null;
  const fb=fr.find(f=>f.state.caption!==phase.prior.caption||f.state.loading!==phase.prior.loading||f.state.status!==phase.prior.status);const delta=Object.fromEntries(Object.entries(w).map(([k,v])=>[k,v-phase.before[k]]));
  const result={...s,windowMs:e-b,inputDispatchMs:phase.input?phase.input.observed-phase.input.t:null,visibleStatusObservedMs:fb?fb.observed-b:null,firstChangedFilmSubmitMs:s.changed?s.changed.t-b:null,firstChangedGpuFenceMs:s.firstGpuFence?s.firstGpuFence.complete-b:null,settledFilmSubmitMs:s.endpoint?s.endpoint.t-b:null,settledGpuFenceMs:s.settledGpuFence?s.settledGpuFence.complete-b:null,programTextureBufferDelta:delta,heapAfter:heap(),raf:{samples:fr.length,rate:fr.length*1000/(e-b),p95Ms:q(fr.map(f=>f.interval),.95),maxMs:q(fr.map(f=>f.interval),1)},drawSubmissionSamples:{count:dr.length,rate:dr.length*1000/(e-b),medianGapMs:q(dr.slice(1).map((f,i)=>f.t-dr[i].t),.5)},longTasks:{count:ls.length,maxMs:Math.max(0,...ls.map(x=>x.duration)),totalMs:ls.reduce((n,x)=>n+x.duration,0)},slowGL:gl.sort((a,b)=>b.duration-a.duration).slice(0,25),actualFilmFrames:filmDraws.filter(f=>f.serial>phase.serial&&f.t>=b&&f.t<=e),resourceCalls:calls};phase=null;return result;
 }
 window.__eraPerf={state,begin,status,finish,heap,w,diag:()=>({frames,tasks,paints,slow,filmDraws,fences,markers,resourceCalls})};
}
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let page,heartbeat;
try{page=await browser.newPage({viewport:report.viewport,deviceScaleFactor:1});page.on('pageerror',e=>{report.errors.push({type:'pageerror',message:e.message});save();});page.on('console',e=>{if(e.type()==='error')report.errors.push({type:'console',message:e.text()});});await page.context().setOffline(true);await page.addInitScript(init);const remain=()=>Math.max(1000,deadline-Date.now());const cdp=await page.context().newCDPSession(page);await cdp.send('Performance.enable');const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
 await page.goto(pathToFileURL(file).href,{waitUntil:'commit',timeout:remain()});
 heartbeat=setInterval(async()=>{try{console.log('heartbeat',JSON.stringify(await page.evaluate(()=>({t:performance.now(),state:window.__eraPerf?.state(),phase:window.__eraPerf?.status()}))));}catch{}},15000);
 await page.waitForFunction(()=>{const s=window.__eraPerf?.state();return s?.overview&&!s.loading&&!s.waiting&&document.querySelector('#oa-start')?.offsetWidth>0},null,{timeout:remain()});
 report.browser=browser.version();report.gpu=await page.evaluate(()=>{const gl=document.querySelector('#world canvas')?.getContext('webgl2'),x=gl?.getExtension('WEBGL_debug_renderer_info');return x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):gl?.getParameter(gl.RENDERER);});emit('startup',{wallMs:Date.now()-(deadline-cap),pageMs:await page.evaluate(()=>performance.now()),state:await page.evaluate(()=>window.__eraPerf.state()),cdp:await metrics()});
 await page.locator('#oa-start').click({timeout:remain()});
 await page.waitForFunction(()=>{const s=window.__eraPerf.state();return s.walk&&s.worldReady&&!s.loading&&!s.waiting},null,{timeout:remain()});
 // A real baseline film endpoint and its completed app-owned fence are necessary.
 await page.waitForFunction(()=>window.__eraPerf.diag().fences.some(f=>f.complete!==null&&f.film?.blend<=.001),null,{timeout:remain()});
 emit('walkReady',{state:await page.evaluate(()=>window.__eraPerf.state()),cdp:await metrics()});
 const shots=process.env.ERA_SCREEN_DIR;if(shots)fs.mkdirSync(shots,{recursive:true});
 const snap=async name=>{if(shots)await page.screenshot({path:path.join(shots,name+'.png'),timeout:remain()});};
 await snap('initial-2026');
 for(const [name,target] of [['first2126',1],['return2026',0],['repeat2126',1],['repeat2026',0]]){
  if(remain()<5000)break;
  await page.evaluate(a=>window.__eraPerf.begin(a[0],a[1]),[name,target]);await page.keyboard.press('t');
  let timedOut=false;
  try{await page.waitForFunction(()=>window.__eraPerf.status()?.settledGpuFence!==null,null,{timeout:Math.min(remain(),Number(process.env.ERA_PHASE_TIMEOUT_MS||160000))});}catch(e){timedOut=true;}
  const result=await page.evaluate(()=>window.__eraPerf.finish());const marks=await page.evaluate(()=>performance.getEntriesByType('mark').map(({name,startTime,detail})=>({name,startTime,detail})));emit(name,{...result,timedOut,marks,cdp:await metrics()});if(timedOut||!result.phase.input?.trusted||!result.settledGpuFence)break;
  await snap(name);
 }
}catch(e){report.errors.push({type:'harness',message:e.message});process.exitCode=1;console.error(e.message);}
finally{clearInterval(heartbeat);try{if(page){const d=await page.evaluate(()=>window.__eraPerf?.diag());if(d){fs.writeFileSync(out+'.trace.json',JSON.stringify(d));report.diagnosticCounts=Object.fromEntries(Object.entries(d).map(([k,v])=>[k,v.length]));}}}catch(e){report.traceError=e.message;}report.finishedAt=new Date().toISOString();save();await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
