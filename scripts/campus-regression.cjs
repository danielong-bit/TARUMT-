// Browser acceptance sweep. Reads every checked-in JSON walk fixture, plus the current
// Malinja approach. Exercises the shipped mover/terrain, not a substitute navmesh.
// Supply a QA build made with TAR_QA=1 and optional external Playwright/Chromium.
// PROOF_DIR=<dir> SHOTS=1 LITE=1 node scripts/campus-regression.cjs path/to/qa.html
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),file=path.resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html');
const out=path.resolve(process.env.PROOF_DIR||'proof/campus-regression'), tier=process.env.LITE==='1'?'lite':'full';
const shot=process.env.SHOTS==='1', customPoses=process.env.SHOT_POSES?JSON.parse(fs.readFileSync(process.env.SHOT_POSES)):null, viewport=customPoses?{width:1000,height:640}:{width:960,height:540};
const digest=data=>require('node:crypto').createHash('sha256').update(data).digest('hex');
const sha=digest(fs.readFileSync(file));
const dataset=fs.readdirSync(path.join(root,'test')).filter(f=>f.endsWith('.json')).sort().flatMap(source=>{
 const data=JSON.parse(fs.readFileSync(path.join(root,'test',source)));
 return (data.walks||[]).filter(r=>Array.isArray(r.points)&&r.points.length>=2&&r.points.every(p=>p.length===2&&p.every(Number.isFinite))).map(r=>({source,id:r.id,points:r.points}));
});
async function main(){
 const {MALINJA_YUM}=await import('../src/malinja-route.mjs');dataset.push({source:'src/malinja-route.mjs',id:'malinja-yum-current',points:MALINJA_YUM});
 const routeInputs=Object.fromEntries(dataset.map(r=>[r.source+':'+r.id,digest(JSON.stringify(r.points))]));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 fs.mkdirSync(out,{recursive:true});
 const errors=[],renders=[];
 try{
  const page=await browser.newPage({viewport});
  page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected network request: '+r.url());});
  await page.context().setOffline(true);page.setDefaultTimeout(180000);
  await page.goto(pathToFileURL(file).href+'?qa=1&stills=1&fast=1'+(tier==='lite'?'&lite=1':''));
  await page.waitForFunction(()=>window.__campus?.arrivals,null,{timeout:180000});
  // Exercise the published QA state at the beginning, including both independently
  // animated Gate 1 arms. A missing/renamed runtime variable must fail the sweep.
  const gateArms=await page.evaluate(()=>window.__campus.state().gateArms);
  if(!Array.isArray(gateArms)||gateArms.length!==2||![1,-1].every(side=>gateArms.some(a=>a.side===side&&Number.isFinite(a.angle)&&typeof a.open==='boolean')))throw Error('Gate 1 QA must expose both boom arms');
  if(process.env.GRADE_INPUTS==='1')fs.writeFileSync(path.join(out,tier+'-grade-inputs.json'),JSON.stringify(await page.evaluate(()=>window.__campus.gradeSeamInputs())));
  if(process.env.ROAD_PROOF==='1'){
    const data=await page.evaluate(()=>{const q=window.__campus,report=q.roadFootAudit();return {report,residual:q.roadContactProof(report.details),dtar:q.dtarGrid()}});
    fs.writeFileSync(path.join(out,tier+'-road-proof.json'),JSON.stringify(data));
    console.log(tier,'raw road residuals',data.residual.length);
  }
  const reports=[];
  for(const era of [0,1]){
   const report=await page.evaluate(({dataset,era,viewport})=>{
    const q=window.__campus, round=n=>Number.isFinite(n)?+n.toFixed(4):null, state=p=>({x:round(p.x),z:round(p.z),y:round(p.y),support:p.supportId});
    q.still(47.3,-115.6,-Math.PI/2,0,era,viewport.width,viewport.height,'ground');
    // Check named destinations with the actual map registry (including requested upper level).
    const arrivals=q.arrivals().map(n=>{
     if(!q.teleport(n.x,n.z,n.supportId))return {id:n.key,ready:n.ready,pass:false,error:'placement failed'};
     const spawn=q.state(),dx=-.08*Math.sin(n.yaw),dz=-.08*Math.cos(n.yaw);
     let error=0;for(const dir of [1,-1])for(let i=0;i<10;i++){
      const p=q.move(dx*dir,dz*dir),k=dir===1?i+1:9-i;
      error=Math.max(error,Math.hypot(p.x-n.x-dx*k,p.z-n.z-dz*k));
     }
     const end=q.state(),pass=n.ready&&spawn.supportId===n.supportId&&end.supportId===n.supportId&&error<.002&&Math.abs(end.y-spawn.y)<.002;
     return {id:n.key,ready:n.ready,pass,support:n.supportId,error:round(error),...(!pass?{spawn:state(spawn),end:state(end)}:{})};
    });
    const routes=dataset.map(({source,id,points})=>{
     const walks=[];
     for(const dir of ['forward','reverse']){
      const pts=dir==='forward'?points:points.slice().reverse(),[x,z]=pts[0];
      // Most legacy fixtures describe only plan coordinates. Prefer the actual
      // support reached on the previous walk before trying a ground-level start.
      const ids=[...(dir==='reverse'&&walks[0].pass?[walks[0].end.support]:[]),'ground',...q.supportsAt(x,z).map(s=>s.id)];
      const support=[...new Set(ids)].find(s=>q.teleport(x,z,s));
      if(!support){walks.push({dir,pass:false,reason:'no traversable starting surface',at:[x,z],near:ids});continue;}
      let p=q.state(),lastY=p.y,vertical=0,steps=0,first=null;
      outer:for(let i=1;i<pts.length;i++){
       const [a,b]=pts[i-1],[c,d]=pts[i],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/.08)),dx=(c-a)/n,dz=(d-b)/n;
       for(let k=1;k<=n;k++){
        p=q.move(dx,dz);steps++;const error=Math.hypot(p.x-a-k*dx,p.z-b-k*dz);
        const delta=Math.abs(p.y-lastY);vertical=Math.max(delta,vertical);lastY=p.y;
        if(!Number.isFinite(error)||error>.003||!Number.isFinite(p.y)||delta>.32){
         first={segment:i-1,expected:[round(a+k*dx),round(b+k*dz)],actual:state(p),drift:round(error),rise:round(delta),yaw:round(Math.atan2(-dx,-dz))};
         break outer;
        }
       }
      }
      walks.push({dir,pass:!first,startSupport:support,steps,maxHeightStep:round(vertical),end:state(p),...(first?{first}: {})});
     }
     return {source,id,walks};
    });
    return {era,arrivals,routes};
   },{dataset,era,viewport});
   reports.push(report);
   console.log(tier,era===0?'present':'after',JSON.stringify({routes:report.routes.length,failed:report.routes.filter(r=>r.walks.some(w=>!w.pass)).map(r=>r.id),destinations:report.arrivals.length,badDestinations:report.arrivals.filter(a=>!a.pass).map(a=>a.id)}));
   fs.writeFileSync(path.join(out,tier+'-report.json'),JSON.stringify({packedSHA256:sha,tier,viewport,routeInputs,reports,errors,renders},null,2)+'\n');
  }
  if(shot){
   const poses=customPoses??[['citc-street',-92.6,135.3,0,-.035,'ground'],['sports-veranda',47.3,-115.6,-Math.PI/2,0,'ground'],['library-approach',-29.8,-72.08,Math.PI/2,0,'ground']];
   for(const [id,x,z,yaw,pitch,support] of poses){
    try{await page.evaluate(p=>window.__campus.still(...p),[x,z,yaw,pitch,0,viewport.width,viewport.height,support]);
     await page.screenshot({path:path.join(out,tier+'-'+id+'.png')});
     renders.push({id,x,z,yaw,pitch,support,era:0,ok:true});}
    catch(e){renders.push({id,x,z,yaw,pitch,support,ok:false,error:e.message});}
   }
  }
  fs.writeFileSync(path.join(out,tier+'-report.json'),JSON.stringify({packedSHA256:sha,tier,viewport,routeInputs,reports,errors,renders},null,2)+'\n');
  // A preexisting blocked legacy fixture is evidence to triage rather than a
  // new regression. Preserve raw failures; optionally compare identities + first
  // failing segment to a prior full report and fail on new/changed failures.
  const keys=report=>report.reports.flatMap(r=>[
   ...r.arrivals.filter(a=>!a.pass).map(a=>r.era+':destination:'+a.id),
   ...r.routes.flatMap(a=>a.walks.filter(w=>!w.pass).map(w=>r.era+':'+a.source+':'+a.id+':'+w.dir+':'+(w.reason||w.first?.segment)))
  ]).sort();
  if(process.env.BASELINE){
   const prev=JSON.parse(fs.readFileSync(process.env.BASELINE)),next={reports};
   if(prev.tier!==tier || prev.reports.length!==reports.length)throw Error('Baseline tier/era coverage does not match');
   for(let i=0;i<reports.length;i++){
    const coverage=r=>JSON.stringify([r.era,r.arrivals.map(a=>a.id).sort(),r.routes.map(a=>a.id).sort()]);
    if(coverage(prev.reports[i])!==coverage(reports[i]))throw Error('Baseline routes or destinations differ');
   }
   const oldKeys=new Set(keys(prev)),newKeys=new Set(keys(next));
   const comparison={fromSHA256:prev.packedSHA256,toSHA256:sha,changedRouteInputs:prev.routeInputs?Object.keys(routeInputs).filter(k=>prev.routeInputs[k]!==routeInputs[k]):null,added:[...newKeys].filter(k=>!oldKeys.has(k)),resolved:[...oldKeys].filter(k=>!newKeys.has(k)),retained:[...newKeys].filter(k=>oldKeys.has(k))};
   fs.writeFileSync(path.join(out,tier+'-comparison.json'),JSON.stringify(comparison,null,2)+'\n');
   console.log('Comparison:',comparison.added.length,'new;',comparison.resolved.length,'resolved;',comparison.retained.length,'unchanged fail signatures');
   if(comparison.added.length||errors.length||renders.some(r=>!r.ok))process.exitCode=1;
   return;
  }
  if(!reports.length||reports.some(r=>!r.arrivals.length||!r.routes.length||r.routes.some(x=>x.walks.some(w=>!w.pass))||r.arrivals.some(a=>!a.pass))||errors.length||renders.some(r=>!r.ok))process.exitCode=1;
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=2;});
