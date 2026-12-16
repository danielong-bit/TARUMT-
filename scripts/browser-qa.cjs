// Regression tests for TAR UMT · The Campus After. Uses desktop + multi-touch Chromium.
// Run: QA_BASE=http://127.0.0.1:5173/ node tar-qa.cjs
// Optional: CHROMIUM_PATH, QA_OUT, QA_MODE=desktop|mobile|layout, QA_PICS=0.
const fs=require('node:fs'), path=require('node:path'), {chromium}=require('playwright');
const OUT=process.env.QA_OUT||'/tmp/tar-qa-out', MODE=process.env.QA_MODE||'all';
const base=new URL(process.env.QA_BASE||'http://127.0.0.1:5173/');base.searchParams.set('qa','1');
const localBrowser=process.env.CHROMIUM_PATH || "";
const launch={headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'],executablePath:process.env.CHROMIUM_PATH||(fs.existsSync(localBrowser)?localBrowser:undefined)};
const R={at:new Date().toISOString(),target:base.href,checks:[],diagnostics:[],screens:[],telemetry:{}};
const check=(name,ok,detail)=>{const row={name,ok:!!ok,detail};R.checks.push(row);console.log(ok?'PASS':'FAIL',name,detail!==undefined?JSON.stringify(detail).slice(0,480):'');return !!ok;};
const read=p=>p.evaluate(()=>{const {colliders,...s}=window.__campus.state();return {...s,locked:!!document.pointerLockElement};});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const after=(p,frames=2)=>p.evaluate(n=>new Promise(r=>{const tick=()=>--n<=0?r():requestAnimationFrame(tick);requestAnimationFrame(tick);}),frames);
const snap=async(p,name)=>{if(process.env.QA_PICS==='0')return; const f=name+'.png'; const data=await p.screenshot({path:path.join(OUT,f),timeout:60000});R.screens.push({file:f,size:data.length});};
const frameWait=async(p,n=2)=>{await after(p,n);return read(p);};
async function openBrowserPage(br,role,settings={}){
 const c=await br.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1,...settings});
 const p=await c.newPage();p.setDefaultTimeout(40000);
 const diag=(type,text,loc)=>{const d={role,type,text,loc};R.diagnostics.push(d);console.error('DIAG',JSON.stringify(d).slice(0,380));};
 p.on('console',m=>{if(['error','warning','assert'].includes(m.type()))diag(m.type(),m.text(),m.location());});
 p.on('pageerror',e=>diag('pageerror',e.toString(),e.stack));
 p.on('requestfailed',q=>diag('requestfailed',q.failure()?.errorText,q.url()));
 p.on('response',r=>{if(r.status()>=400)diag('http',r.status(),r.url());});
 p.on('crash',()=>diag('crash','renderer crashed'));
 await p.goto(base.href,{waitUntil:'domcontentloaded',timeout:60000});
 await p.waitForFunction(()=>typeof window.__campus?.state==='function',null,{timeout:30000});await after(p,2);
 await p.evaluate(()=>document.fonts.ready);
 return p;
}
async function viewportFit(p,selectors){
 return p.evaluate(q=>q.map(sel=>{const el=document.querySelector(sel),r=el?.getBoundingClientRect();if(!r||r.width<1||r.height<1)return {sel,issue:'hidden'};const ok=r.top>=-1&&r.left>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;const top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);const hit=top===el||el.contains(top);return {sel,ok:ok&&(sel==='small'||sel==='h1'||sel==='#entry-help'||hit),rect:[r.left,r.top,r.right,r.bottom].map(Math.round),hit};}),selectors);
}
async function layout(p){
 const layouts=[];
 for(const [w,h] of [[1280,720],[768,1024],[390,844],[360,640],[320,568],[844,390],[740,360],[640,320],[568,320]]){
   await p.setViewportSize({width:w,height:h});await after(p,1);
   const tests=await viewportFit(p,['h1','#enter','#entry-help','small']);
   const failed=tests.filter(t=>!t.ok&&!(t.issue==='hidden'&&['small','#entry-help'].includes(t.sel)));
   check('Entry fits '+w+'×'+h,failed.length===0,failed);
   layouts.push({w,h,tests});
   if(w===320||w===844)await snap(p,'entry-'+w);
 }
 R.telemetry.layout=layouts;
}
async function desktop(br){
 const p=await openBrowserPage(br,'desktop');
 try{
 const metrics=await p.evaluate(()=>{const canvas=document.querySelector('#world canvas'),gl=canvas?.getContext('webgl2');return {canvas:canvas&&[canvas.width,canvas.height],renderer:gl&&gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),running:gl&&!gl.isContextLost()};});
 check('WebGL2 campus canvas initialized',metrics.running,metrics);await snap(p,'desktop-entry');
 await p.locator('#enter').click();let initial=await frameWait(p,3);R.telemetry.spawn=initial;
 check('Desktop enters via visible button',initial.started&&!initial.paused,initial);check('Click obtains real pointer lock',initial.locked);
 await snap(p,'desktop-spawn');
 // Drive T from Chromium's real keyboard input while W never lifts, including quick reversals.
 await p.keyboard.down('w');const samples=[initial];const start=Date.now();
 for(let i=0;i<24;i++){
   await p.keyboard.press('t');await p.waitForTimeout(40);samples.push(await frameWait(p,1));
 }
 await p.keyboard.up('w');const end=await frameWait(p,2);const diff=samples.slice(1).map((s,i)=>dist(s,samples[i]));const states=new Set(samples.map(s=>s.timeline));
 R.telemetry.hammer={count:24,held:'W',elapsedMs:Date.now()-start,samples,diff};
 check('W + 24 T presses keeps moving north',end.z<initial.z-.25&&Math.abs((end.x-initial.x)*Math.cos(initial.yaw)-(end.z-initial.z)*Math.sin(initial.yaw))<.25,{from:initial.z,to:end.z});
 check('Repeated T actually selects both timelines',states.size>=2,{distinct:[...states].slice(0,10)});
 check('No NaN, lost control or jump during switches',samples.every(s=>[s.x,s.z,s.yaw,s.pitch,s.eyeY,s.height].every(Number.isFinite)&&!s.paused)&&Math.max(...diff)<1.25,{maxDelta:Math.max(...diff),nonzero:diff.filter(d=>d>.001).length});
 const stand=await read(p);await p.keyboard.down('c');const low=await frameWait(p,12);await p.keyboard.up('c');let high=await frameWait(p,12);if(high.crouched){await p.keyboard.press('c');high=await frameWait(p,12);}
 check('C shortens player collider',low.crouched&&low.height<stand.height-.12,{standing:stand.height,low:low.height});check('C lowers the physical viewpoint',low.eyeY<stand.eyeY-.12,{standing:stand.eyeY,low:low.eyeY});check('Player recovers standing height',!high.crouched&&Math.abs(high.height-stand.height)<.05&&Math.abs(high.eyeY-stand.eyeY)<.12,high);
 await p.mouse.move(640,360);const beforeLook=await read(p);await p.mouse.move(682,339,{steps:3});const look=await frameWait(p,2);check('Mouse look responds under pointer lock',Math.abs(look.yaw-beforeLook.yaw)>.0001&&Math.abs(look.pitch-beforeLook.pitch)>.0001,{before:[beforeLook.yaw,beforeLook.pitch],after:[look.yaw,look.pitch]});
 await p.evaluate(s=>{window.__campus.teleport(s.x,s.z);window.__campus.view(s.yaw,s.pitch);},initial);
 await p.keyboard.press('t');await after(p,15);const switched=await read(p);await snap(p,'desktop-shift');check('Timeline switch preserves camera position',dist(switched,initial)<.05,{shifted:switched.timeline,offset:dist(switched,initial)});
 await collisionProbe(p,'shifted');await p.keyboard.press('t');await after(p,15);await collisionProbe(p,'baseline');
 await p.keyboard.down('w');await after(p,2);await p.keyboard.press('Escape');const esc=await frameWait(p,2);await p.keyboard.up('w');
 check('Esc releases pointer and pauses',!esc.locked&&esc.paused,esc);await snap(p,'desktop-paused');
 if(esc.locked)await p.evaluate(()=>document.exitPointerLock());await after(p,1);
 if(await p.locator('#enter').isVisible()){
   await p.locator('#enter').click();const resumed=await frameWait(p,3);
   check('Resume re-enters after Escape',resumed.locked&&!resumed.paused,resumed);
   if(resumed.locked){await p.keyboard.down('a');await after(p,1);await p.evaluate(()=>document.exitPointerLock());const lost=await frameWait(p,3);await p.keyboard.up('a');const still=await frameWait(p,3);check('Browser-initiated lock loss pauses and clears held movement',!lost.locked&&lost.paused&&dist(lost,still)<.001,{lost,still});}
 }else check('Resume UI visible after Escape',false);
 }finally{await p.context().close();}
}
async function collisionProbe(p,era){
 const data=await p.evaluate(()=>{
   const bridge=window.__campus, saved=bridge.state(),boxes=saved.colliders||[], r=.31;
   // Sample actual authored obstacles from below (positive z), away from other obstacles.
   const outside=(x,z,rad)=>boxes.every(b=>Math.hypot(Math.max(Math.abs(x-b.x)-b.w/2,0),Math.max(Math.abs(z-b.z)-b.d/2,0))>=rad-1e-7);
   let n=0,failed=[],cases=[];
   for(const b of boxes){
     if(n>=30)break;if(![b.x,b.z,b.w,b.d].every(Number.isFinite)||b.w<.1||b.d<.1)continue;
     const x=b.x,z=b.z+b.d/2+1.05;
     if(!outside(x,z,r)||!outside(x,z-.70,r))continue;
     bridge.teleport(x,z);const a=bridge.state();if(Math.hypot(a.x-x,a.z-z)>.05)continue;
     bridge.move(0,-(b.d+2.2));const hit=bridge.state();
     bridge.move(0,1.24);const escape=bridge.state();
     const gap=hit.z-(b.z+b.d/2);const test={b,x,z,gap,escape:escape.z-hit.z};
     if(gap<r-.006||gap>r+.19||!outside(hit.x,hit.z,r-.005)||escape.z-hit.z<.20)failed.push(test);
     n++;if(cases.length<3)cases.push(test);
   }
   bridge.teleport(saved.x,saved.z);bridge.view(saved.yaw,saved.pitch);
   return {timeline:saved.timeline,boxes:boxes.length,n,failed,cases};
 });
 R.telemetry[era]=data;check('No tunnelling or sticky backs at '+data.n+' obstacle faces ('+era+')',data.n>=8&&data.failed.length===0,{boxes:data.boxes,firstFailure:data.failed[0]});
}
async function mobile(br){
 const p=await openBrowserPage(br,'mobile',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 try{
 await snap(p,'phone-entry');await p.locator('#enter').tap();const initial=await frameWait(p,3);check('Touch enters gameplay without pointer lock',initial.started&&!initial.paused&&!initial.locked,initial);
 const controls=['#stick','#low','#shift','#pause','#mute'];const fit=await viewportFit(p,controls);check('Touch controls visible, in bounds and hittable',fit.every(r=>r.ok),fit.filter(r=>!r.ok));
 await snap(p,'phone-play');
 const cdp=await p.context().newCDPSession(p);
 const center=async(sel,id)=>{let r=await p.locator(sel).boundingBox();return {id,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};};
 const touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
 const s=await center('#stick',0),forward={...s,y:s.y-32},shift=await center('#shift',1);
 await touch('touchStart',s);await touch('touchMove',forward);const moving=await frameWait(p,5);
 await touch('touchStart',forward,shift);await touch('touchEnd',forward);const shifted=await frameWait(p,4);await touch('touchEnd');const stopped=await frameWait(p,3);const later=await frameWait(p,4);
 check('Touch joystick moves player',dist(moving,initial)>.04,{m:dist(moving,initial)});
 check('Second finger changes timeline while joystick held',shifted.timeline!==moving.timeline&&dist(shifted,moving)>.005,{timeline:[moving.timeline,shifted.timeline],m:dist(shifted,moving)});
 check('Joystick release stops movement',dist(stopped,later)<.02,{drift:dist(stopped,later)});
 const lookPt={id:0,x:220,y:360};await touch('touchStart',lookPt);await touch('touchMove',{...lookPt,x:270,y:322});await touch('touchMove',{...lookPt,x:285,y:310});await touch('touchEnd');const look=await frameWait(p,2);check('Touch drag rotates view',Math.abs(look.yaw-later.yaw)>.0001&&Math.abs(look.pitch-later.pitch)>.0001,{before:[later.yaw,later.pitch],after:[look.yaw,look.pitch]});
 await p.locator('#low').tap();const duck=await frameWait(p,8);check('Touch crouches and camera follows',duck.crouched&&duck.height<initial.height&&duck.eyeY<initial.eyeY,duck);await p.locator('#low').tap();
 await p.setViewportSize({width:844,height:390});await after(p,3);const rot=await viewportFit(p,controls);check('Touch controls survive landscape rotation',rot.every(r=>r.ok),rot.filter(r=>!r.ok));await snap(p,'phone-landscape');
 await p.locator('#pause').tap();const paused=await frameWait(p,3);check('Pause reachable on phone',paused.paused);const onPause=await viewportFit(p,['#enter']);check('Resume reachable on landscape phone',onPause.every(r=>r.ok),onPause);
 if(MODE==='all')await layout(p);
 }finally{await p.context().close();}
}
async function main(){
 fs.mkdirSync(OUT,{recursive:true});const br=await chromium.launch(launch);R.browser=br.version();
 try{
 for(const role of ['desktop','mobile','layout']){
  if(MODE!=='all'&&MODE!==role||MODE==='all'&&role==='layout')continue;
  try{
   if(role==='desktop')await desktop(br);
   else if(role==='mobile')await mobile(br);
   else {const p=await openBrowserPage(br,'layout',{isMobile:true,hasTouch:true});try{await layout(p);}finally{await p.context().close();}}
  }catch(e){check(role+' scenario completed',false,String(e));console.error(e.stack);}
 }
 }finally{
  await br.close();
  check('Zero browser warnings, JS errors, failed assets or crashes',R.diagnostics.length===0,{diagnosticCount:R.diagnostics.length});
  R.failed=R.checks.filter(t=>!t.ok).length;R.passed=R.checks.length-R.failed;
  fs.writeFileSync(path.join(OUT,'results.json'),JSON.stringify(R,null,2));console.log('RESULT',R.passed,'passed,',R.failed,'failed');if(R.failed)process.exitCode=1;
 }
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
module.exports={openBrowserPage,launch,after,read,base,viewportFit};
