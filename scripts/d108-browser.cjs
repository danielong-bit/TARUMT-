'use strict';
// Offline review of the same packed HTML entry. Screens and motion are
// independent: every motion segment is traversed instead of teleported.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
// One starting placement only. Every subsequent vertical change is driven
// by W+Shift or the actual joystick with a second finger on Shift.
// Fixed 50 ms frames bound expensive software rendering, not a frame-rate test.
async function exerciseStair(page,lite,outDir) {
 const snap=(frames=1)=>page.evaluate(frames=>{
   const q=window.__campus,result=[];
   for(let i=0;i<frames;i++){
     q.step(50);
     const {x,y,z,eyeY,supportId,crouched,paused,timeline}=q.state();
     result.push({x,y,z,eyeY,supportId,crouched,paused,timeline});
   }
   return result;
 },frames);
 const placed=await page.evaluate(()=>{
   const q=window.__campus;q.resized(256,144);q.view(Math.PI/2,.22);
   return q.teleport(-99.94,-38.34,'ground');
 });
 assert.equal(placed,true);
 const cdp=lite?await page.context().newCDPSession(page):null;
 const touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
 const center=async(sel,id)=>{
   const r=await page.locator(sel).boundingBox();assert.ok(r,sel);
   return {id,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};
 };
 const press=lite?await center('#stick',0):null;
 const forward=lite?{...press,y:press.y-40}:null;
 const action=async key=>{
   if(!lite)return page.keyboard.press(key);
   const button=await center(key==='t'?'#shift':'#low',1);
   // In this Chromium CDP build a nonempty touchEnd array identifies the
   // pointer being lifted, not the pointer that should remain on the glass.
   await touch('touchStart',forward,button);await touch('touchEnd',button);
 };
 const reports=[];
 const straight=lite?50:31,turn=lite?18:11;
 const face=async yaw=>page.evaluate(yaw=>window.__campus.view(yaw,0),yaw);
 for(const descending of [false,true]){
   const [first]=await snap();
   if(descending)await face(0);
   if(lite){await touch('touchStart',press);await touch('touchMove',forward);}
   else{await page.keyboard.down('Shift');await page.keyboard.down('w');}
   const rows=[first];
   if(descending){rows.push(...await snap(turn));await face(-Math.PI/2);}
   const split=Math.floor(straight/2);
   rows.push(...await snap(split));await action('t');rows.push(...await snap(straight-split));
   if(!descending){await face(Math.PI);rows.push(...await snap(turn));}
   if(lite)await touch('touchEnd');
   else{await page.keyboard.up('w');await page.keyboard.up('Shift');}
   const ending=rows.at(-1),[stop]=await snap();
   const delta=ending.y-first.y,ids=[...new Set(rows.map(p=>p.supportId))];
   reports.push({descending,first,ending,stop,delta,ids,rows});
   fs.writeFileSync(path.join(outDir,'held-input.json'),JSON.stringify(reports,null,2));
   assert.equal(ending.supportId,descending?'ground':'d108-gallery');
   assert.ok(Math.abs(delta-(descending?-3.579:3.579))<.005);
   assert.equal(ids.filter(t=>/^d108-step-/.test(t)).length,18);
   assert.ok(ids.includes('d108-half')&&ids.includes('d108-landing'));
   assert.notEqual(first.timeline,ending.timeline);
   assert.ok(rows.every(r=>!r.paused&&Number.isFinite(r.eyeY)));
   assert.ok(rows.slice(1).every((r,i)=>Math.hypot(r.x-rows[i].x,r.z-rows[i].z)>.15));
   assert.ok(rows.slice(1).every((r,i)=>Math.abs(r.y-rows[i].y)<.193));
   assert.ok(Math.hypot(stop.x-ending.x,stop.z-ending.z)<1e-5);
   console.log((lite?'touch':'keyboard')+' '+(descending?'down':'up')+': '+delta.toFixed(3)+' y, 18 risers, '+(rows.length-1)+' moving frames');
 }
 assert.ok(Math.hypot(reports[1].stop.x-reports[0].first.x,reports[1].stop.z-reports[0].first.z)<1e-5);
}
(async()=>{
 const args=process.argv.slice(2);
 const lite=args.includes('--lite'),motionOnly=args.includes('--motion'),quick=args.includes('--quick');
 const quality=lite?'lite':'full';
 const dir=path.resolve(process.env.D108_QA_DIR||'qa/'+quality);fs.mkdirSync(dir,{recursive:true});
 const local=path.resolve('../../qa/browser/chromium');
 const browserPath=process.env.D108_CHROMIUM||process.env.CHROMIUM_PATH||(fs.existsSync(local)?local:undefined);
 const primary=path.resolve('release/TAR-UMT-The-Campus-After.html');
 const src=process.env.D108_HTML||(fs.existsSync(primary)?primary:path.resolve('qa/fixture/release/TAR-UMT-The-Campus-After.html'));
 const {walks,views,stops}=await import(pathToFileURL(path.resolve('test/d108-routes.mjs')));
 const browser=await chromium.launch({executablePath:browserPath,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--single-process','--no-zygote']});
 try{
  const w=quick?784:1152,h=quick?448:648;
  const page=await browser.newPage({viewport:{width:w,height:h},offline:true,reducedMotion:'reduce',isMobile:lite,hasTouch:lite});
  const errors=[],http=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))http.push(r.url());});
  page.on('console',async m=>{if(m.type()==='error')errors.push(m.text().slice(0,800));});
  await page.goto(pathToFileURL(src).href+'?qa=1&fast=1&stills=1'+(lite?'&lite=1':''),{timeout:90000});
  await page.waitForFunction(()=>window.__campus!==undefined,null,{timeout:90000}).catch(e=>{throw Error(e+' '+errors.join('; '))});
  await page.locator('#enter').click();
  await page.evaluate(()=>{const mute=document.querySelector('#mute');if(mute?.getAttribute('aria-pressed')!=='true')mute?.click();});
  const result=await page.evaluate(({walks,stops})=>{
    const c=window.__campus,out=[],lost=[];
    const get=()=>{const {x,z,y,supportId}=c.state();return {x,z,y,supportId};};
    for(const p of stops){
      if(!c.teleport(p.x,p.z,p.id))lost.push({stop:p});
      else out.push({name:p.label,pose:get()});
    }
    for(const walk of walks){
      const {name,start,end,points}=walk;
      for(const reverse of [false,true]){
       const sequence=reverse?[...points].reverse():points;
       const [x,z]=sequence[0],expected=reverse?start:end;
       if(!c.teleport(x,z,reverse?end:start)){lost.push({name,reverse,reason:'start'});continue;}
       let last=get(),steps=0,largest=0;const ids=new Set([last.supportId]);
       for(const [a,b] of sequence.slice(1)){
         const dx=a-last.x,dz=b-last.z,n=Math.ceil(Math.hypot(dx,dz)/.088);
         for(let i=0;i<n;i++){
           c.move(dx/n,dz/n);const p=get();steps++;
           largest=Math.max(largest,Math.abs(p.y-last.y));ids.add(p.supportId);last=p;
         }
         if(Math.hypot(last.x-a,last.z-b)>.001){lost.push({name,reverse,a,b,last});break;}
       }
       if(last.supportId!==expected||largest>.236)lost.push({name,reverse,expected,last,largest});
       out.push({name,reverse,steps,largest,surfaces:ids.size,end:last.supportId});
      }
    }
    return {out,lost,grade:c.state().gradeStats,initial:c.state().frame};
  },{walks,stops});
  fs.writeFileSync(path.join(dir,'route-check.json'),JSON.stringify(result,null,2));
  console.log('runtime: '+quality+' paths='+result.out.length+' lost='+JSON.stringify(result.lost)+' '+JSON.stringify(result.out.filter(q=>q.name==='stair')));
  if(args.includes('--input')){
    await exerciseStair(page,lite,dir);
    if(!motionOnly)await page.evaluate(([w,h])=>window.__campus.resized(w,h),[w,h]);
  }
  if(!motionOnly){
    const requested=process.env.D108_VIEWS?.split(',');
    const summaries=[];
    for(const era of [0,1]){
      if(era&&(!args.includes('--after')))break;
      if(era)await page.evaluate(()=>window.__campus.switchTimeline());
      for(const v of views){
        if(requested&&!requested.includes(v.name))continue;
        if(era&&!['d108-black','d108-white','d108-gallery'].includes(v.name))continue;
        const capture=await page.evaluate(v=>{
          const q=window.__campus;
          if(!q.teleport(v.x,v.z,v.id))return {bad:true};
          q.view(v.yaw,v.pitch);q.lens(64);q.step(20);
          const {x,y,z,eyeY,supportId,drawCalls,triangles,blend}=q.state();
          return {x,y,z,eyeY,supportId,drawCalls,triangles,blend,frame:document.querySelector('#world canvas').toDataURL('image/jpeg',.94)};
        },v);
        if(capture.bad){errors.push('could not place '+v.name);continue;}
        const {frame,...summary}=capture;const name=v.name+(era?'-after':'');
        fs.writeFileSync(path.join(dir,name+'.jpg'),Buffer.from(frame.split(',')[1],'base64'));
        summaries.push({name,...summary});console.log('rendered '+name+', '+summary.supportId+', '+summary.triangles+' triangles');
      }
    }
    fs.writeFileSync(path.join(dir,'eyes.json'),JSON.stringify(summaries,null,2));
  }
  fs.writeFileSync(path.join(dir,'browser-log.json'),JSON.stringify({errors,http},null,2));
  assert.deepEqual(errors,[]);assert.deepEqual(http,[]);assert.deepEqual(result.lost,[]);
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});

