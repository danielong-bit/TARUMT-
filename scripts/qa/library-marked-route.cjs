// Real offline QA first-person Block M -> Library route and exact return.
// Uses the actual shipped walking mover, not a reconstruction or survey.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const [file,out]=process.argv.slice(2),viewport={width:640,height:400},lite=process.env.LITE!=='0',fixed=process.env.LIBRARY_EXPECT==='fixed';
(async()=>{fs.mkdirSync(out,{recursive:true});const {librarySteps,libraryRamp}=await import('../../src/overview/arena-access.mjs');
 const points=[librarySteps[2],librarySteps[1],...libraryRamp],report={fixed,file:path.basename(file),sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),lite,points,errors:[]};
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const pg=await b.newPage({viewport,reducedMotion:'reduce'});await pg.context().setOffline(true);pg.on('pageerror',e=>report.errors.push(e.message));pg.on('console',e=>{if(e.type()==='error')report.errors.push(e.text());});
  await pg.goto(pathToFileURL(path.resolve(file)).href+'?qa=1&stills=1&fast=1&autostart=1&look=original'+(lite?'&lite=1':''));
  await pg.waitForFunction(()=>window.__campus?.move,null,{timeout:180000});
  const data=await pg.evaluate(({points,viewport})=>{
   const q=window.__campus;const get=()=>{const s=q.state();return {x:s.x,y:s.y,z:s.z,eye:s.eyeY,support:s.supportId}};
   q.freeze(true);q.resized(viewport.width,viewport.height);
   const results=[],captures=[];
   for(const offset of [0,-.45,.45]){
    const route=points.map(([x,z],i)=>i<3?[x+offset,z]:[x,z]);
    const [x,z]=route[0];if(!q.teleport(x,z,'ground'))throw Error('marked staircase approach is blocked '+offset);
    const start=get(),support=new Set([start.support]),stages=[];
    let peakUp=0,peakDown=0,drift=0,steps=0,prev=start.y;
    function shot(name,yaw){const p=get();q.view(yaw,-.10);q.step(16);const now=get();if(Math.hypot(now.x-p.x,now.z-p.z)>.001||Math.abs(now.y-p.y)>.001)throw Error('camera capture changed feet');captures.push({name,pose:now,image:document.querySelector('#world canvas').toDataURL('image/jpeg',.9)});}
    if(offset===0)shot('lower-approach',0);
    for(const [returning,leg] of [[false,route],[true,[...route].reverse()]]){
     for(let i=1;i<leg.length;i++){
      const [a,b]=leg[i-1],[c,d]=leg[i],n=Math.ceil(Math.hypot(c-a,d-b)/.06),dx=(c-a)/n,dz=(d-b)/n;
      for(let k=1;k<=n;k++){
       const p=q.move(dx,dz);steps++;const rise=p.y-prev;prev=p.y;
       peakUp=Math.max(peakUp,rise);peakDown=Math.max(peakDown,-rise);
       support.add(p.supportId);drift=Math.max(drift,Math.hypot(p.x-a-k*dx,p.z-b-k*dz));
       if(drift>.003||rise>.23501||rise<-.25501)throw Error('physical movement limit or snag '+JSON.stringify({offset,returning,i,k,p,rise,drift}));
      }
      const reached=get();stages.push({returning,i,...reached});
      if(offset===0&&!returning&&i<=3){const next=leg[i+1];shot(['','marked-crossbar','upper-landing','east-turn'][i],next?Math.atan2(c-next[0],d-next[1]):Math.atan2(a-c,b-d));}
     }
    }
    const finish=get();results.push({offset,start,finish,steps,peakUp,peakDown,drift,support:[...support],stages});
   }
   return {results,captures};
  },{points,viewport});
  for(const r of data.results){
   assert(Math.hypot(r.finish.x-r.start.x,r.finish.z-r.start.z)<.003);
   assert.equal(r.finish.support,'ground');assert.equal(r.support.filter(x=>x.startsWith('m-link-')).length,14);
   if(fixed){assert(r.peakUp<.19,'Unexpected high first riser '+r.peakUp);assert(r.peakDown<.19,'Unexpected high descent '+r.peakDown);}
  }
  if(!fixed)assert(data.results[0].peakUp>.22,'Old higher toe no longer reproduced');
  report.result={...data,captures:data.captures.map(({name,pose,image})=>{assert(image.length>4000);fs.writeFileSync(path.join(out,name+'.jpg'),Buffer.from(image.split(',')[1],'base64'));return {name,pose};})};
  assert.deepEqual(report.errors,[]);report.pass=true;console.log(JSON.stringify({pass:true,results:data.results.map(r=>({offset:r.offset,steps:r.steps,up:r.peakUp,down:r.peakDown,drift:r.drift,support:r.support}))}));
 }catch(e){report.pass=false;report.failure=e.stack;console.error(e.message);process.exitCode=1;}
 finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));await b.close();}
})().catch(e=>{console.error(e);process.exitCode=2});
