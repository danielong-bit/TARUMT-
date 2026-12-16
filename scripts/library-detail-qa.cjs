'use strict';
/* Desktop-only offline. Instrument a packed TAR_QA=1 build; never publish it.
 * NODE_PATH=<playwright path> CHROMIUM_PATH=<browser> node scripts/library-detail-qa.cjs QA.html evidence/library [--baseline] [--no-stills] [--full] [--draft-eight]
 * Optional outdoor walk: --route=routes.json. Each object is
 * {name, route:[[x,z],...], from?:supportId, end?:supportId}. No real-site route or survey inferred.
 */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const fs=require('node:fs'), path=require('node:path');
const {pathToFileURL}=require('node:url');
const [input,output,...args]=process.argv.slice(2);
assert(input&&output,'Usage: library-detail-qa.cjs QA.html evidence-dir [--baseline] [--no-stills] [--full] [--draft-eight] [--route=routes.json]');
const baseline=args.includes('--baseline'), full=args.includes('--full'), noStills=args.includes('--no-stills');
const rises=args.includes("--draft-eight")?8:16;
const extraPath=args.find(a=>a.startsWith('--route='))?.slice(8);
const start=[-31.707,-72.08], landing=[-37.35,-72.08];
const loop=[landing,[-40.4,-72.08],[-44,-72.08],[-44,-76.08],[-44,-79],[-44,-72.08],
  [-44,-65.17],[-44,-72.08],[-49,-72.08],[-54,-72.08],[-56,-72.08],[-56,-76.08],[-60.5,-76.08],
  [-60.5,-79.48],[-56,-79.48],[-56,-76.08],[-56,-72.08],[-55.88,-66.18],[-56,-72.08],[-54,-72.08],
  [-49,-72.08],[-44,-72.08],[-40.4,-72.08],landing];
const routes=extraPath?JSON.parse(fs.readFileSync(extraPath,'utf8')):[];
assert(Array.isArray(routes)&&routes.every(r=>typeof r.name==='string'&&r.route?.length>=2&&
    r.route.every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite))&&
    (!r.from||typeof r.from==='string')&&(!r.end||typeof r.end==='string')),'invalid optional routes');
const width=960,height=540,query='?qa=1&stills=1&fast=1'+(full?'':'&film=0');
const views=[
  ['facade',-24.1,-72.08,Math.PI/2,.265,'ground'],
  ['front',-28.72,-72.08,Math.PI/2,.18,'ground'],
  ['approach',...start,Math.PI/2,.07,'ground'],
  ['entry',-40.969,-72.08,Math.PI/2,-.039,'library-level-g'],
  ['study',-43.927,-74.158,.612,-.147,'library-level-g'],
  ['sunnydae',-43.942,-67.25,2.259,-.131,'library-level-g'],
  ['waiting',-55.712,process.env.QA_OLD_LOUNGE==='1'?-76.59:-67.57,process.env.QA_OLD_LOUNGE==='1'?-1.12:-2.02159265359,-.075,'library-level-g'],
  ['looking-out',-53.019,-72.08,-Math.PI/2,-.048,'library-level-g']
];
const report={input:path.basename(input),sha256:createHash('sha256').update(fs.readFileSync(input)).digest('hex'),
  query,width,height,baseline,full,rises,renderer:'chromium-swiftshader-desktop',http:[],errors:[]};
function outputProof(){
  fs.mkdirSync(output,{recursive:true});
  fs.writeFileSync(path.join(output,'library-detail-proof.json'),JSON.stringify(report,null,2)+'\n');
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
    args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
      '--disable-dev-shm-usage','--single-process','--no-zygote','--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce'});
    report.browser=browser.version();
    page.setDefaultTimeout(Number(process.env.QA_TIMEOUT||150000));
    page.on('pageerror',err=>report.errors.push(err.message));
    page.on('console',msg=>{if(msg.type()==='error')report.errors.push(msg.text())});
    page.on('request',r=>{if(/^https?:/.test(r.url()))report.http.push(r.url())});
    await page.goto(pathToFileURL(path.resolve(input)).href+query);
    await page.waitForFunction(()=>!!window.__campus,null,{polling:250});
    report.result=await page.evaluate(({loop,start,landing,routes})=>{
      const q=window.__campus;
      const pose=()=>{const {x,y,z,supportId}=q.state();return {x,y,z,supportId};};
      function advance(seq){
        let commands=0,minDy=0,maxDy=0,maxDrift=0;
        const floors=[pose()], ys=[];
        for(let k=1;k<seq.length;k++){
          const a=seq[k-1],b=seq[k],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.066));
          for(let j=1;j<=n;j++){
            const before=pose(),x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;
            q.move(x-before.x,z-before.z);
            commands++;
            const now=pose(),dy=now.y-before.y,err=Math.hypot(x-now.x,z-now.z);
            if(!Number.isFinite(dy)||err>.007||dy>.23501||dy<-.25501)
              return {problem:{segment:k,step:j,goal:[x,z],before,now,dy,err},commands,floors,ys};
            if(now.supportId!==before.supportId)floors.push(now);
            if(j===n)ys.push(now);
            minDy=Math.min(minDy,dy);maxDy=Math.max(maxDy,dy);maxDrift=Math.max(maxDrift,err);
          }
        }
        return {commands,floors,ys,minDy,maxDy,maxDrift};
      }
      const arrival=q.arrivals().find(v=>v.key==='library'),result={arrival,eras:[],external:[]};
      for(const era of ['present','after']){
        if(q.state().timeline!==era)q.switchTimeline();
        if(q.state().timeline!==era)throw Error('Timeline switch unavailable');
        if(!q.teleport(...start,'ground'))throw Error('Ground must be open at Map landing');
        const initial=pose();
        const up=advance([start,landing]),onLanding=pose();
        const branch=up.problem?null:advance(loop);
        const down=branch&&!branch.problem?advance([landing,start]):null;
        result.eras.push({era,initial,onLanding,up,branch,down,returned:pose(),climb:onLanding.y-initial.y});
      }
      for(const {name,route,from='ground',end='ground'} of routes){
        if(q.state().timeline!=='present')q.switchTimeline();
        if(!q.teleport(...route[0],from)){result.external.push({name,invalidStart:true});continue;}
        const initial=pose(),forward=advance(route),middle=pose();
        const back=forward.problem?null:advance([...route].reverse());
        result.external.push({name,initial,forward,middle,back,end,returned:pose()});
      }
      return result;
    },{loop,start,landing,routes});
    outputProof();
    assert.ok(report.result.arrival?.ready,'Library Map entry is blocked');
    for(const r of report.result.eras){
      for(const [label,d] of [['ascending',r.up],['inside',r.branch],['descending',r.down]])
        assert(d&&!d.problem,r.era+' '+label+': '+JSON.stringify(d?.problem));
      assert.equal(r.returned.supportId,'ground',r.era+' route returned on a different floor');
      assert.ok(Math.hypot(r.returned.x-r.initial.x,r.returned.z-r.initial.z,r.returned.y-r.initial.y)<.007,
        r.era+' route did not return exactly');
      const stair=(d)=>d.floors.map(p=>/^library-stair-(\d+)$/.exec(p.supportId)).filter(Boolean).map(m=>Number(m[1]));
      if(!baseline){
        // The intermediate landing has its own tread ID; the final rise reaches Level G.
        const exact=Array.from({length:rises-1},(_,i)=>i+1);
        assert.deepEqual(stair(r.up),exact,r.era+' missed a riser on approach');
        assert.deepEqual(stair(r.down),[...exact].reverse(),r.era+' missed a riser on exit');
        assert.equal(r.onLanding.supportId,'library-level-g',r.era+' wrong upper support');
        assert.ok(r.branch.ys.every(p=>p.supportId==='library-level-g'),r.era+' indoor walk lost G floor support');
        assert.ok(Math.abs(r.climb-1.298)<.055,r.era+' unexpected elevation change: '+r.climb);
      }else{
        assert.equal(r.onLanding.supportId,'ground','Original baseline should be flat');
        assert.equal(stair(r.up).length,0);
      }
      console.log(r.era,r.up.commands+r.branch.commands+r.down.commands,'collision-checked increments; max climb',r.climb.toFixed(3));
    }
    for(const v of report.result.external){
      assert(!v.invalidStart&&v.forward&&!v.forward.problem&&v.back&&!v.back.problem,v.name+' blocked');
      assert.equal(v.middle.supportId,v.end,v.name+' wrong destination floor');
      assert.equal(v.returned.supportId,v.initial.supportId,v.name+' wrong return floor');
      assert.ok(Math.hypot(v.returned.x-v.initial.x,v.returned.z-v.initial.z,v.returned.y-v.initial.y)<.007,v.name+' wrong return pose');
    }
    report.views=[];
    // Same view and lens; relative eye heights follow the walking support.
    if(!noStills)for(const era of (process.env.QA_PRESENT_ONLY==="1"?[0]:[0,1]))for(const [name,x,z,yaw,pitch,supportId] of views.filter(v=>!process.env.QA_VIEWS||process.env.QA_VIEWS.split(',').includes(v[0]))){
      const pic=await page.evaluate(({x,z,yaw,pitch,era,width,height,id})=>{
        const q=window.__campus;
        q.lens(58);q.still(x,z,yaw,pitch,era,width,height,id);
        const {x:rx,z:rz,y:footY,eyeY,supportId,drawCalls,triangles,blend}=q.state();
        const picture=document.querySelector('#world canvas')?.toDataURL('image/jpeg',.92).split(',')[1];
        return {rx,rz,footY,eyeY,supportId,drawCalls,triangles,blend,picture};
      },{x,z,yaw,pitch,era,width,height,id:baseline?'ground':supportId});
      const {picture,...frame}=pic;
      assert(picture&&Math.hypot(x-frame.rx,z-frame.rz)<.001&&frame.blend===era,'Invalid frame '+name);
      const nameWithEra=(era?'aftermath-':'present-')+name+'.jpg';
      fs.writeFileSync(path.join(output,nameWithEra),Buffer.from(picture,'base64'));
      report.views.push({name:nameWithEra,...frame});
      console.log('Captured',nameWithEra);
    }
    assert.deepEqual(report.http,[],'Offline bundle attempted network fetches');
    assert.deepEqual(report.errors,[],'Browser errors while inspecting Library');
    report.passed=true;
  }finally{
    outputProof();
    await browser.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1});
