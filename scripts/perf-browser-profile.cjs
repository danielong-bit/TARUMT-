// Reproducible, production-build browser profiling (no QA fast renderer).
// CHROMIUM_PATH=/tmp/chromium PROFILE_OUT=/tmp/tarumt-perf.json node scripts/perf-browser-profile.cjs play/index.html
// The default is SwiftShader for comparable CI results. Set GPU=hardware only
// on a real GPU machine. rAF timestamps and GL submission are presentation proxies;
// no forced readPixels/gl.finish or screenshots in timed windows.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),crypto=require('node:crypto');
const {chromium}=require('playwright');
const {writeSummary}=require('./perf-browser-summary.cjs');
const file=path.resolve(process.argv[2]||'play/index.html'),out=path.resolve(process.env.PROFILE_OUT||'/tmp/tarumt-perf-profile.json');
const mobile=process.env.PROFILE_MOBILE==='1';
const width=Number(process.env.PROFILE_WIDTH||(mobile?390:960)),height=Number(process.env.PROFILE_HEIGHT||(mobile?844:540)),software=process.env.GPU!=='hardware';
const timeout=Number(process.env.PROFILE_TIMEOUT||360000),budgetMs=Number(process.env.PROFILE_BUDGET_MS||Infinity);
const deadline=Date.now()+budgetMs,remaining=()=>Math.max(1000,Math.min(timeout,deadline-Date.now()));
const report={sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),bytes:fs.statSync(file).size,
 viewport:{width,height},mobileEmulation:mobile,query:process.env.PROFILE_QUERY||'',requestedSoftware:software,startedAt:new Date().toISOString(),steps:{},errors:[],...(Number.isFinite(budgetMs)?{budgetMs}:{})};
function save(){fs.mkdirSync(path.dirname(out),{recursive:true});const temp=out+'.tmp';fs.writeFileSync(temp,JSON.stringify(report,null,2)+'\n');fs.renameSync(temp,out);}
function print(step,value){report.steps[step]=value;save();console.log(step,JSON.stringify(value));}
function init(){
 const frames=[],tasks=[],paints=[],glSlow=[],pointerEvents=[],fenceRecords=[],fenceMap=new WeakMap(),webgl={draws:0,programs:0,compiles:0,maxGetProgramParameterMs:0};
 let active=null,last=performance.now(),lastDraw=0;
 const $=id=>document.getElementById(id);
 const visible=el=>!!el&&!el.hidden;
 const getState=()=>({
  loading:!!$('loading-view')?.open,loadError:!!$('loading-view')?.hasAttribute('data-error'),
  overview:visible($('campus-portal')),wait:visible($('oa-wait')),worldReady:!!$('world')&&!$('world').classList.contains('preparing'),
  walk:visible($('oa-walk-tools'))&&!visible($('campus-portal')),entry:visible($('entry')),guide:!!$('guide-dialog')?.open,
  panel:visible($('oa-panel'))?$('oa-panel').dataset.section:null,card:visible(document.querySelector('.atlas-card')),
  tour:visible($('arena-tour-ui')),flight:visible($('flight-status')),weather:$('oa-weather')?.dataset.weather||$('tour-env-label')?.textContent,
  caption:$('world-caption')?.classList.contains('show')?$('world-caption').textContent:'',
  zoneCaption:$('zone-caption')?.classList.contains('show')?$('zone-caption-name')?.textContent:'',zoneCaptionMeta:$('zone-caption')?.classList.contains('show')?$('zone-caption-meta')?.textContent:'',helpVisible:visible($('help')),
  curtain:!!document.querySelector('.oa-curtain'),day:$('oa-day')?.getAttribute('aria-pressed'),
  night:$('oa-night')?.getAttribute('aria-pressed'),body:document.body?.className||'',status:$('loading-status')?.textContent
 });
 const observe=(type,dst)=>{try{new PerformanceObserver(list=>{for(const e of list.getEntries())dst.push({name:e.name,start:e.startTime,duration:e.duration});}).observe({type,buffered:true});}catch{}};
 observe('longtask',tasks);observe('paint',paints);
 const proto=globalThis.WebGL2RenderingContext?.prototype;
 if(proto){
  for(const method of ['drawArrays','drawElements','drawRangeElements','drawArraysInstanced','drawElementsInstanced']){
   const orig=proto[method];if(typeof orig==='function')proto[method]=function(...args){webgl.draws++;return orig.apply(this,args);};
  }
  const fence=proto.fenceSync;
  if(typeof fence==='function')proto.fenceSync=function(...args){
   const handle=fence.apply(this,args);
   if(handle){const record={created:performance.now(),draws:webgl.draws,state:getState(),completed:null,deleted:null};fenceMap.set(handle,record);fenceRecords.push(record);}
   return handle;
  };
  const deleteSync=proto.deleteSync;
  if(typeof deleteSync==='function')proto.deleteSync=function(...args){
   const record=fenceMap.get(args[0]);if(record)record.deleted=performance.now();return deleteSync.apply(this,args);
  };
  for(const method of ['createProgram','compileShader','getProgramParameter','getShaderParameter','linkProgram','texImage2D','texSubImage2D','getSyncParameter','clientWaitSync']){
   const orig=proto[method];if(typeof orig!=='function')continue;
   proto[method]=function(...args){const start=performance.now(),result=orig.apply(this,args),ms=performance.now()-start;
    if(method==='createProgram')webgl.programs++;
    if(method==='compileShader')webgl.compiles++;
    if(method==='getProgramParameter')webgl.maxGetProgramParameterMs=Math.max(webgl.maxGetProgramParameterMs,ms);
    if(method==='clientWaitSync'||method==='getSyncParameter'){
     const record=fenceMap.get(args[0]);
     if(record&&record.completed===null&&((method==='clientWaitSync'&&(result===this.ALREADY_SIGNALED||result===this.CONDITION_SATISFIED))||(method==='getSyncParameter'&&args[1]===this.SYNC_STATUS&&result===this.SIGNALED)))record.completed=performance.now();
    }
    if(ms>=20){const pixel=method==='texImage2D'||method==='texSubImage2D',source=args.at(-1);
    glSlow.push({method,start,duration:ms,parameter:typeof args[1]==='number'?args[1]:null,...(pixel?{textureTarget:args[0],sourceType:source?.constructor?.name??null,sourceWidth:source?.width??source?.videoWidth??(typeof args[method==='texImage2D'?3:4]==='number'?args[method==='texImage2D'?3:4]:null),sourceHeight:source?.height??source?.videoHeight??(typeof args[method==='texImage2D'?4:5]==='number'?args[method==='texImage2D'?4:5]:null)}:{})});}
    return result;
   };
  }
 }
 function sample(now){
  const state=getState(),n=webgl.draws,draws=n-lastDraw;
  frames.push({t:now,observed:performance.now(),interval:now-last,draws,programs:webgl.programs,state});last=now;lastDraw=n;
  requestAnimationFrame(sample);
 }
 requestAnimationFrame(sample);
 function onInput(e){
  if(active&&active.input==null){active.input=e.timeStamp;active.dispatch=performance.now();active.inputType=e.type;active.target=e.target?.closest?.('button,[role=button]')?.id||e.target?.id||e.code||null;}
 }
 addEventListener('click',onInput,{capture:true});addEventListener('keydown',onInput,{capture:true});
 addEventListener('pointerdown',e=>{if(active?.name.match(/yaw|orbit/i))onInput(e);},{capture:true});
 addEventListener('pointermove',e=>{if(!active?.name.match(/yaw|orbit/i)||!e.isTrusted)return;pointerEvents.push({t:e.timeStamp,observed:performance.now(),x:e.clientX,y:e.clientY,dx:e.movementX,dy:e.movementY,buttons:e.buttons,pointerLock:!!document.pointerLockElement,target:e.target?.id||e.target?.tagName});},{capture:true});
 function summary(start,end){
  const list=frames.filter(f=>f.t>=start&&f.t<=end),interval=list.filter(f=>f.t-f.interval>=start).map(f=>f.interval),draw=list.filter(f=>f.draws>0),dl=draw.slice(1).map((f,i)=>f.t-draw[i].t);
  const q=(a,v)=>a.length?a.slice().sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor((a.length-1)*v))]:null;
  const span=end-start,lt=tasks.filter(e=>e.start+e.duration>=start&&e.start<=end),slow=glSlow.filter(e=>e.start+e.duration>=start&&e.start<=end);
  return {windowMs:span,rAFFrames:list.length,drawFrames:draw.length,glDrawCalls:draw.reduce((n,f)=>n+f.draws,0),medianGLCallsPerDrawSample:q(draw.map(f=>f.draws),.5),rAFfps:interval.length&&span>0?+(list.length*1000/span).toFixed(2):null,drawFps:span>0?+(draw.length*1000/span).toFixed(2):null,
   rAFp50ms:q(interval,.5),rAFp95ms:q(interval,.95),rAFMaxMs:q(interval,1),drawp50ms:q(dl,.5),drawp95ms:q(dl,.95),drawMaxMs:q(dl,1),longTaskCount:lt.length,longestTaskMs:Math.max(0,...lt.map(e=>e.duration)),longTaskTotalMs:lt.reduce((n,e)=>n+e.duration,0),
   slowGL:slow.sort((a,b)=>b.duration-a.duration).slice(0,12),glProgramsAdded:(list.at(-1)?.programs??webgl.programs)-(list[0]?.programs??webgl.programs),programCount:webgl.programs};
 }
 const heap=()=>performance.memory?{usedJSHeapSize:performance.memory.usedJSHeapSize,totalJSHeapSize:performance.memory.totalJSHeapSize,jsHeapSizeLimit:performance.memory.jsHeapSizeLimit}:null;
 const buffer=()=>{const c=document.querySelector('#world canvas');return c?{width:c.width,height:c.height}:null;};
 const changed=(a,b)=>JSON.stringify(a)!==JSON.stringify(b);
 function begin(name){active={name,start:performance.now(),input:null,prior:getState(),programs:webgl.programs};return active.start;}
 function finish(name){
  if(active?.name!==name)throw Error('incorrect active phase');
  const end=performance.now(),click=active.input??active.start,records=frames.filter(f=>f.t>=click),dom=records.find(f=>changed(active.prior,f.state)),draw=records.find(f=>f.draws>0);
  const postDispatch=records.filter(f=>f.observed>=Math.max(click,active.dispatch??click));
  const observedDom=postDispatch.find(f=>changed(active.prior,f.state));
  const walk=records.find(f=>f.draws>0&&f.state.walk&&f.state.worldReady);
  const seen=records.find(f=>f.state.walk&&f.state.worldReady&&!f.state.loading&&!f.state.curtain);
  const uncoveredOverview=records.find(f=>f.state.overview&&!f.state.loading&&!f.state.curtain&&!f.state.wait);
  const overview=records.find(f=>f.draws>0&&f.state.overview&&f.state.panel!==undefined);
  return {name,event:{inputMs:active.input,dispatchMs:active.dispatch??null,target:active.target,inputType:active.inputType},
   elapsedMs:end-click,domFeedbackMs:dom?dom.t-click:null,domObservedFeedbackMs:observedDom?observedDom.observed-click:null,firstGLDrawSampleMs:draw?draw.t-click:null,firstWalkDrawSampleMs:walk?walk.t-click:null,firstWalkDrawObservedMs:walk?walk.observed-click:null,fullyUncoveredWalkSampleMs:seen?seen.t-click:null,fullyUncoveredWalkObservedMs:seen?seen.observed-click:null,firstOverviewDrawSampleMs:overview?overview.t-click:null,stats:summary(click,end),
   firstUncoveredWalkUI:seen?{zoneCaption:seen.state.zoneCaption,zoneCaptionMeta:seen.state.zoneCaptionMeta,caption:seen.state.caption,helpVisible:seen.state.helpVisible}:null,
   visibleArrivalSamples:records.filter(f=>f.state.walk&&!f.state.loading&&!f.state.curtain&&(f.state.zoneCaption||f.state.caption)).slice(0,8).map(f=>({observed:f.observed,zoneCaption:f.state.zoneCaption,meta:f.state.zoneCaptionMeta,caption:f.state.caption,help:f.state.helpVisible})),
   fenceEvidence:{firstUncoveredWalk:seen?.observed??null,firstUncoveredOverview:uncoveredOverview?.observed??null,
    fences:fenceRecords.filter(f=>f.created>=click&&f.created<=end)},pointerEvents:pointerEvents.filter(e=>e.t>=active.start&&e.t<=end),glProgramsAdded:webgl.programs-active.programs,state:getState(),heap:heap(),buffer:buffer()};
 }
 window.__perfProbe={begin,finish,getState,heap,summary,diagnostics(){return {webgl,frames:frames.map(f=>({t:f.t,observed:f.observed,interval:f.interval,draws:f.draws,programs:f.programs,loading:f.state.loading,overview:f.state.overview,walk:f.state.walk,wait:f.state.wait})),tasks,paints,glSlow,pointerEvents,fenceRecords};},
  startup(){const load=frames.find(f=>f.state.loading),draw=frames.find(f=>f.draws>0),ready=frames.find(f=>f.state.overview&&f.draws>0&&!f.state.loading);
   const ui=frames.find(f=>f.state.overview&&!f.state.loading);
   let end=performance.now();return {firstLoadingOpenRAFMs:load?.t??null,firstLoadingOpenObservedMs:load?.observed??null,firstGLDrawRAFMs:draw?.t??null,firstOverviewDrawUncoveredRAFMs:ready?.t??null,firstOverviewUncoveredRAFMs:ui?.t??null,firstOverviewUncoveredObservedMs:ui?.observed??null,paints,fenceEvidence:{firstUncoveredOverview:ui?.observed??null,fences:fenceRecords.filter(f=>f.created<=end)},stats:summary(0,end),webgl,heap:heap(),buffer:buffer(),state:getState()};}};
}
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,
   args:['--no-sandbox','--disable-dev-shm-usage','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required',...(software?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']:[])]});
 let page,heartbeat;
 try{
  report.browser=browser.version();
  page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile});
  const cdp=await page.context().newCDPSession(page);await cdp.send('Performance.enable');
  const cdpMetrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
  page.on('pageerror',e=>{report.errors.push({type:'pageerror',message:e.message});save()});
  page.on('console',e=>{if(e.type()==='error')report.errors.push({type:'console',message:e.text()})});
  page.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push({type:'network',url:r.url()})});
  await page.context().setOffline(true);page.setDefaultTimeout(timeout);
  await page.addInitScript(init);
  const url=pathToFileURL(file);if(report.query)url.search=report.query;
  await page.goto(url.href,{waitUntil:'commit',timeout:remaining()});
  if(process.env.PROFILE_HEARTBEAT==='1')heartbeat=setInterval(async()=>{
   try{console.log('loading heartbeat',JSON.stringify(await page.evaluate(()=>({t:performance.now(),...window.__perfProbe?.getState()}))));}catch{}
  },10000);
  if(process.env.PROFILE_SCREEN_DIR){
   try{
    await cdp.send('DOM.enable');await cdp.send('LayerTree.enable');
    let layers=[];cdp.on('LayerTree.layerTreeDidChange',e=>{layers=e.layers??[];});
    await page.waitForSelector('.kl-motion-plane',{timeout:12000,state:'attached'});
    const {root}=await cdp.send('DOM.getDocument');
    const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:'.kl-motion-plane'});
    const {node}=await cdp.send('DOM.describeNode',{nodeId});
    const layer=layers.find(l=>l.backendNodeId===node.backendNodeId);
    report.loaderPlane={animations:await page.evaluate(()=>[...document.querySelector('.kl-motion-plane').getAnimations()].map(a=>({playState:a.playState,duration:a.effect.getTiming().duration,frames:a.effect.getKeyframes().length}))),compositor:layer?await cdp.send('LayerTree.compositingReasons',{layerId:layer.layerId}):null};
    await cdp.send('LayerTree.disable');
   }catch(e){report.loaderPlane={error:e.message};}
  }
  await page.waitForFunction(()=>{const s=window.__perfProbe?.getState();return s?.loadError||s?.overview&&!s.loading&&document.querySelector('#oa-start')?.offsetWidth>0},null,{timeout:remaining()});
  await page.waitForFunction(()=>window.__perfProbe.startup().firstOverviewUncoveredRAFMs!==null||window.__perfProbe.getState().loadError,null,{timeout:remaining()});
  print('startup',{...await page.evaluate(()=>window.__perfProbe.startup()),marks:await page.evaluate(()=>performance.getEntriesByType('mark').filter(m=>m.name.startsWith('campus-')).map(m=>({name:m.name,startTime:m.startTime}))),cdp:await cdpMetrics()});
  if(report.steps.startup.state.loadError)throw Error('Startup loading UI reported an error');
  const renderer=await page.evaluate(()=>{
   const canvas=document.querySelector('#world canvas')||document.querySelector('canvas'),gl=canvas?.getContext('webgl2');
   if(!gl)return null;const dbg=gl.getExtension('WEBGL_debug_renderer_info');
   return {vendor:gl.getParameter(gl.VENDOR),renderer:gl.getParameter(gl.RENDERER),unmaskedVendor:dbg?gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL):null,unmaskedRenderer:dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):null,parallelShaderCompile:!!gl.getExtension('KHR_parallel_shader_compile')};
  });report.gpu=renderer;report.browserEnvironment=await page.evaluate(()=>({logicalCpus:navigator.hardwareConcurrency,deviceMemoryGB:navigator.deviceMemory??null,touchPoints:navigator.maxTouchPoints,userAgent:navigator.userAgent}));save();
  const auditEnglish=async name=>{
   if(process.env.PROFILE_ENGLISH_CHECK!=='1')return;
   const result=await page.evaluate(()=>{
    const han=/[\u4e00-\u9fff]/;
    const visible=[...document.querySelectorAll('button,a,input,select,label,summary,[role=button],[role=status],.oa-pin')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
    return {body:document.body.innerText.split('\n').filter(s=>han.test(s)),controls:visible.flatMap(el=>['title','aria-label','placeholder'].map(a=>el.getAttribute(a)).filter(s=>s&&han.test(s)))};
   });
   (report.englishChecks??={})[name]=result;save();
  };
  const snap=async name=>{
   await auditEnglish(name);
   if(!process.env.PROFILE_SCREEN_DIR)return;
   fs.mkdirSync(process.env.PROFILE_SCREEN_DIR,{recursive:true});
   await page.screenshot({path:path.join(process.env.PROFILE_SCREEN_DIR,name+'.png'),timeout:remaining()});
  };
  await snap('overview-default');
  const walkReady=()=>{const s=window.__perfProbe.getState();return s.walk&&s.worldReady&&!s.loading&&!s.curtain};
  const mapReady=()=>{const s=window.__perfProbe.getState();return s.overview&&!s.loading&&!s.wait};
  const rAF=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  async function step(name,action,ready,hold=0){
   if(Date.now()>=deadline-1000){const error=new Error('Profiling time budget reached');error.budget=true;throw error;}
   console.log('starting '+name);
   await page.evaluate(n=>window.__perfProbe.begin(n),name);
   try{await action();if(ready)await page.waitForFunction(ready,null,{timeout:remaining()});if(hold)await pause(hold);await rAF();
    const value=await page.evaluate(n=>window.__perfProbe.finish(n),name);print(name,{...value,cdp:await cdpMetrics()});return value;
   }catch(e){const value=await page.evaluate(n=>window.__perfProbe.finish(n),name).catch(()=>({}));print(name,{...value,error:e.message});throw e;}
  }
  async function click(selector){const locator=page.locator(selector),options={timeout:Math.min(remaining(),30000)};await (mobile?locator.tap(options):locator.click(options));}
  const key=k=>page.keyboard.press(k);
  const yawOnly=process.env.PROFILE_YAW_ONLY==='1',overviewOnly=process.env.PROFILE_OVERVIEW_ONLY==='1',busOnly=process.env.PROFILE_BUS_UI_ONLY==='1',flightOnly=process.env.PROFILE_FLIGHT_UI_ONLY==='1';
  const seconds=Number(process.env.PROFILE_YAW_SECONDS||15000),span=width*.27,y=height*.57,center=width*.5;
  async function sweep(name,button='left'){
   await page.mouse.move(center,y);await pause(600);
   await step(name,async()=>{
    const start=Date.now();let n=0,dir=1,x=center;
    await page.mouse.down({button});
    try{while(Date.now()-start<seconds&&remaining()>1500){
     let next=x+dir*span/6;
     if(next>center+span+1||next<center-span-1){dir=-dir;next=x+dir*span/6;}
     await page.mouse.move(next,y);x=next;n++;await pause(42);
    }}finally{await page.mouse.up({button});}
    console.log(name+' sent '+n+' mousemove events');
   },null,400);
  }
  async function overviewMotion(){
   await step('overviewStationary',()=>pause(seconds),mapReady);
   await sweep('overviewOrbit','right');await snap('overview-orbit');
  }
  async function busUI(){
   const capture=async name=>{
    (report.busChecks??={})[name]=await page.evaluate(()=>{
     const read=n=>document.querySelector('[data-bus="'+n+'"]'),text=n=>read(n)?.textContent;
     return {clock:text('clock'),status:text('status'),next:text('next'),countdown:text('countdown'),notice:text('notice'),route:read('route')?.value,direction:read('direction')?.value,source:read('source')?.href,rows:[...(read('rows')?.children||[])].map(x=>x.textContent)};
    });save();
   };
   await step('openMore',()=>click('#oa-more'),()=>window.__perfProbe.getState().panel==='more',150);
   await step('openShuttleTimetable',()=>click('#oa-bus'),()=>window.__perfProbe.getState().panel==='bus',150);
   await capture('today');
   await step('busChristmasNoService',()=>page.locator('[data-bus="schedule"]').selectOption('exam_dec25'),()=>/No service/i.test(document.querySelector('[data-bus="status"]')?.textContent||'')&&document.querySelector('[data-bus="rows"]')?.children.length===0);
   await capture('Christmas');await snap('bus-no-service');
   await step('busExamTimetable',()=>page.locator('[data-bus="schedule"]').selectOption('exam_dec24_28_29'),()=>document.querySelector('[data-bus="rows"]')?.children.length>0);
   await capture('exam');await snap('bus-exam-timetable');
   await step('busInbound',()=>page.locator('[data-bus="direction"]').selectOption('inbound'),()=>document.querySelector('[data-bus="direction"]')?.value==='inbound'&&document.querySelector('[data-bus="rows"]')?.children.length>0);
   await capture('inbound');
   await step('closeShuttle',()=>click('#oa-close'),()=>!window.__perfProbe.getState().panel,150);
   await step('overviewHomeBeforeBusPin',()=>click('#oa-home'),mapReady,700);
   const pins=await page.evaluate(()=>[...document.querySelectorAll('#oa-pins .oa-pin.oa-bus')].map(el=>{
    const b=el.getBoundingClientRect(),x=(b.left+b.right)/2,y=(b.top+b.bottom)/2,h=document.elementFromPoint(x,y);return {label:el.dataset.place,x,y,visible:!el.hidden&&b.width>0&&b.height>0&&x>=0&&x<innerWidth&&y>=0&&y<innerHeight&&el.contains(h)};
   }));
   report.busPinCandidates=pins;save();
   const pin=pins.find(p=>p.visible&&p.label.includes('Wangsa Maju'))||pins.find(p=>p.visible);
   if(pin){
    await step('clickBusMarker',()=>page.mouse.click(pin.x,pin.y),()=>window.__perfProbe.getState().panel==='place',150);
    report.openedBusMarker=pin.label;save();
   }else{
    // Honest fallback navigation when the map's label culling hides every
    // transport pin. Never treat this as a direct map-marker click.
    await step('findBusPlaceBySearch',()=>page.locator('#oa-query').fill('Wangsa Maju'),()=>window.__perfProbe.getState().panel==='search',150);
    await step('chooseBusSearchResult',()=>page.locator('#oa-panel .oa-result').first().click({timeout:Math.min(remaining(),10000)}),()=>window.__perfProbe.getState().panel==='place',150);
    report.openedBusMarker=null;report.busSearchFallback=true;save();
   }
   await step('busPlaceTimetable',()=>click('#oa-bus-times'),()=>window.__perfProbe.getState().panel==='bus',150);
   await capture('placeEntry');await snap('bus-place-timetable');
  }
  async function flightUI(){
   if(await page.evaluate(()=>window.__perfProbe.getState().panel))await step('closePanelBeforeFlight',()=>click('#oa-close'),()=>!window.__perfProbe.getState().panel,150);
   await step('openCampusTours',()=>click('#oa-tour'),()=>window.__perfProbe.getState().panel==='tour',150);
   report.flightChecks={menu:await page.evaluate(()=>['oa-go-flight-start','oa-go-legacy-flight','oa-go-manual-flight'].map(id=>{const el=document.getElementById(id);return {id,text:el?.innerText,visible:!!el?.getClientRects().length};}))};save();
   await snap('campus-tour-menu');
   if(remaining()<10000){report.flightChecks.launch='not attempted: remaining time budget';save();return;}
   const launch=await step('launchCinematicCampusFlight',()=>click('#oa-go-flight-start'),()=>{const s=window.__perfProbe.getState();return s.tour&&s.walk&&s.worldReady&&!s.loading&&!s.curtain;},1200);
   report.flightChecks.launch={state:launch.state,firstWorldSubmissionMs:launch.firstWalkDrawSampleMs,glSubmissionFrames:launch.stats?.drawFrames??0,controlsText:await page.locator('#arena-tour-ui').innerText()};save();
   await snap('campus-flight-first-frame');
  }
  async function additionalSmoke(){if(process.env.PROFILE_BUS_UI==='1')await busUI();if(process.env.PROFILE_FLIGHT_UI==='1')await flightUI();}
  if(busOnly){await busUI();if(process.env.PROFILE_FLIGHT_UI==='1')await flightUI();return;}
  if(flightOnly){await flightUI();return;}
  if(overviewOnly){report.overviewContext='startup default overview, not return-from-walking camera';save();await overviewMotion();await additionalSmoke();return;}
  if(yawOnly)await step('overviewDayBeforeEntry',()=>click('#oa-day'),()=>window.__perfProbe.getState().day==='true',600);
  await step('firstPersonEntry',()=>click('#oa-start'),walkReady);
  await snap('first-person-gate1');
  if(yawOnly){
   // Use real event dispatch in production, not the QA pose setter. Time all
   // stationary and drag samples before screenshot readback; the latter is
   // deliberately outside the measured windows.
   await step('dryDayStationary',()=>pause(seconds),walkReady);
   await sweep('dryDayYaw');await snap('dry-day-yaw');
   await step('switchToWetDusk',()=>key('l'),null,1800);
   await step('switchToWetNight',()=>key('l'),null,1800);
   await step('wetNightStationary',()=>pause(seconds),walkReady);
   await sweep('wetNightYaw');await snap('wet-night-yaw');
   if(remaining()>seconds*2+6000){await step('returnToOverview',()=>key('b'),mapReady);await overviewMotion();await additionalSmoke();}
   return;
  }
  if(process.env.PROFILE_HELD_TURN_REVIEW==='1'){
   // Normal production UI smoke, no internal camera test hooks.
   // The exact ground-angle/fence A/B is the separate held-turn proof.
   const startX=width*.5,startY=height*.57,dx=Math.round(.5243/.0031);
   const turn=async direction=>{
    await page.mouse.move(startX,startY);await pause(400);
    await page.mouse.down({button:'left'});
    try{for(let i=1;i<=3;i++){await page.mouse.move(startX+direction*Math.round(dx*i/3),startY);await pause(60);}}
    finally{await page.mouse.up({button:'left'});}
    await pause(12000);
   };
   await step('heldTurnRight',()=>turn(1),walkReady);await snap('manual-held-right');
   await step('heldTurnReverse',()=>turn(-1),walkReady);await snap('manual-held-reverse');
  }
  if(process.env.PROFILE_GUIDE_REVIEW==='1'){
   await step('openGuideRelief',()=>key('g'),()=>window.__perfProbe.getState().guide);
   await page.waitForFunction(()=>document.querySelector('#guide-svg .guide-relief-shade')?.getAttribute('href')?.startsWith('data:image/png'),null,{timeout:remaining()});
   // Outside the timed transition: decode the actual generated image and
   // record its bytes without introducing GPU readback into loading.
   const guide=await page.evaluate(async()=>{
    const node=document.querySelector('#guide-svg .guide-relief-shade'),href=node.getAttribute('href');
    const image=new Image();image.src=href;await image.decode();
    return {href,width:image.naturalWidth,height:image.naturalHeight,
     paths:document.querySelectorAll('#guide-svg .guide-relief path').length};
   });
   report.guideRelief={width:guide.width,height:guide.height,paths:guide.paths,
    pngSha256:crypto.createHash('sha256').update(Buffer.from(guide.href.split(',')[1],'base64')).digest('hex')};
   await snap('guide-relief');save();
   await step('resumeFromGuideRelief',()=>key('g'),walkReady,500);
  }
  if(process.env.PROFILE_READINESS_REVIEW==='1'){
   await step('walkWASD',async()=>{await page.keyboard.down('w');await pause(1600);await page.keyboard.up('w');},walkReady,500);
   await step('returnToOverview',()=>key('b'),()=>{const s=window.__perfProbe.getState();return s.overview&&!s.loading&&!s.wait&&!s.curtain;});
   await snap('overview-return');
   await step('resumeWalking',()=>click('#oa-start'),walkReady);
   await snap('walking-resumed');return;
  }
  if(process.env.PROFILE_STARTUP_ONLY==='1'||mobile)return;
  await step('walkWASD',async()=>{await page.keyboard.down('w');await pause(2300);await page.keyboard.up('w');await page.keyboard.down('d');await pause(1200);await page.keyboard.up('d');},walkReady,1000);
  if(process.env.PROFILE_LOADING_REVIEW==='1'){
   await step('returnToOverview',()=>key('b'),mapReady);
   await step('overviewNight',()=>click('#oa-night'),()=>window.__perfProbe.getState().night==='true',800);
   await snap('overview-night');
   if(process.env.PROFILE_DETAIL_REVIEW==='1'){
    async function focusPlace(query,file){
     await page.locator('#oa-query').fill(query);
     await page.locator('#oa-panel .oa-result').first().click({timeout:remaining()});
     await page.waitForFunction(()=>window.__perfProbe.getState().panel==='place',null,{timeout:remaining()});
     await click('#oa-close');await pause(300);
     for(let i=0;i<3;i++){await click('#oa-plus');await pause(200);}
     await snap(file);
    }
    await focusPlace('TAR UMT Arena','arena-grandstand');
    const stage=page.locator('#oa-stage'),box=await stage.boundingBox();
    if(box){await page.mouse.move(box.x+box.width*.53,box.y+box.height*.56);await page.mouse.down({button:'right'});await page.mouse.move(box.x+box.width*.34,box.y+box.height*.51,{steps:10});await page.mouse.up({button:'right'});await pause(450);await snap('arena-grandstand-side');}
    await focusPlace('Pickleball','arena-east-courts');
    await focusPlace('Swimming Pool','sports-pool');
   }
   return;
  }
  if(process.env.PROFILE_WALK_ONLY==='1')return;
  await step('era2126',()=>key('t'),null,2300);
  await step('era2026',()=>key('t'),null,2300);
  await step('walkLight1',()=>key('l'),null,900);
  await step('walkLight2',()=>key('l'),null,900);
  await step('walkLight3',()=>key('l'),null,900);
  await step('pauseMenu',()=>key('p'),()=>window.__perfProbe.getState().entry,800);
  await step('resumeWalking',()=>click('#enter'),walkReady,800);
  await step('openMap',()=>key('g'),()=>window.__perfProbe.getState().guide,400);await auditEnglish('walking-map');
  // The atlas exposes a native pin and a visible details card/Teleport button.
  const pin=page.locator('#guide-svg .atlas-pin[aria-label*="Library"]').first();
  if(await pin.count()){
   await step('mapLibraryCard',async()=>{await pin.focus();await pin.press('Enter');},()=>window.__perfProbe.getState().card,400);
   const dest=page.locator('.atlas-teleport:not([hidden]):not([disabled])');
   if(await dest.count())await step('teleportLibrary',()=>dest.click(),walkReady,1000);
  }
  if(await page.evaluate(()=>window.__perfProbe.getState().guide))await step('resumeFromMap',()=>key('g'),walkReady,500);
  await step('returnToOverview',()=>key('b'),mapReady);
  await step('overviewDay',()=>click('#oa-day'),()=>window.__perfProbe.getState().day==='true',600);
  await step('overviewNight',()=>click('#oa-night'),()=>window.__perfProbe.getState().night==='true',600);
  await step('openOverviewTools',()=>click('#oa-tour'),()=>window.__perfProbe.getState().panel==='tour',300);
  await step('openWeatherPanel',()=>click('#oa-tool-weather'),()=>window.__perfProbe.getState().panel==='weather',300);await auditEnglish('weather-panel');
  await step('overviewSunset',()=>click('#oa-t2'),null,600);
  await step('overviewRain',()=>click('#oa-wx-rain'),()=>document.getElementById('oa-wx-rain')?.getAttribute('aria-pressed')==='true',700);
  await step('closeWeatherPanel',()=>click('#oa-close'),()=>!window.__perfProbe.getState().panel,100);
  await step('resumeInRain',()=>click('#oa-start'),walkReady,1000);
  await step('overviewBeforeAlbum',()=>key('b'),mapReady);
  await click('#oa-tour');
  await step('openAlbum',()=>click('#oa-tool-album'),()=>window.__perfProbe.getState().panel==='album',300);await auditEnglish('album');
  await step('closeAlbum',()=>click('#oa-close'),()=>!window.__perfProbe.getState().panel,100);
  await step('resumeAfterAlbum',()=>click('#oa-start'),walkReady,300);
  await step('overviewBeforeFlight',()=>key('b'),mapReady);
  await click('#oa-tour');
  await step('manualFlight',()=>click('#oa-go-manual-flight'),()=>{const s=window.__perfProbe.getState();return s.flight&&!s.loading&&!s.curtain&&s.walk},1200);
  await step('manualFlightMotion',async()=>{await page.keyboard.down('Space');await pause(1000);await page.keyboard.up('Space');await page.keyboard.down('w');await pause(1000);await page.keyboard.up('w');},null,300);
  await step('overviewAfterManualFlight',()=>key('b'),mapReady);
  await click('#oa-tour');
  await step('automaticFlightStart',()=>click('#oa-go-flight-start'),()=>{const s=window.__perfProbe.getState();return s.tour&&!s.loading&&!s.curtain&&s.walk},2000);
  await step('flightPause',()=>click('#arena-tour-pause'),()=>document.getElementById('arena-tour-pause')?.getAttribute('aria-pressed')==='true',700);
 }catch(e){if(e.budget||Date.now()>=deadline){report.partial=true;report.partialReason='Profiling time budget reached; only completed stages are verified.';}else{report.errors.push({type:'harness',message:e.message});process.exitCode=1;}console.error(e.message);}
 finally{
  clearInterval(heartbeat);
  let summaryFrames=[];
  if(page){const telemetry=await page.evaluate(()=>window.__perfProbe?.diagnostics()).catch(()=>null);
   if(telemetry){const {frames,...rest}=telemetry;summaryFrames=frames;report.telemetry={...rest,frameCount:frames.length};fs.writeFileSync(out+'.frames.json',JSON.stringify(frames));}
  }
  report.finishedAt=new Date().toISOString();save();
  const typed=writeSummary(out,report,summaryFrames);console.log('profile-summary',JSON.stringify(typed));
  await browser.close();
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
