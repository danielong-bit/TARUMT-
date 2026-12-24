// Validate every published overview route against the live walking mover.
// Usage: CHROMIUM_PATH=/path/to/chrome PROOF_DIR=/tmp/proof node scripts/overview-route-regression.cjs /path/to/qa.html
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const sha=buffer=>require('node:crypto').createHash('sha256').update(buffer).digest('hex');
(async()=>{
 const file=path.resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html'),out=path.resolve(process.env.PROOF_DIR||'proof/overview-routes');
 const tier=process.env.LITE==='1'?'lite':'full',auto=process.env.AUTO==='1';
 const {destinations,planWalk}=await import('../src/overview/navigate.mjs');
 const routes=destinations.flatMap(a=>destinations.filter(b=>b!==a).map(b=>({start:a,end:b,points:planWalk(a,b,b)?.points??null})));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const errors=[];
 try{
  const page=await browser.newPage({viewport:{width:640,height:360}});
  page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text());});
  await page.context().setOffline(true);page.setDefaultTimeout(180000);
  await page.goto(pathToFileURL(file).href+'?qa=1&stills=1&fast=1'+(tier==='lite'?'&lite=1':''));
  await page.waitForFunction(()=>!!window.__audit?.mover&&!!window.__campus?.arrivals,null,{timeout:180000});
  const result=await page.evaluate(({routes,auto})=>{
   window.__campus.freeze(true);
   const {mover,follow}=window.__audit; if(auto&&typeof follow!=='function')throw Error('QA pack does not expose the live route follower');
   const arrivals=new Map(window.__campus.arrivals().map(n=>[n.key,n]));
   const failures=[];let steps=0,complete=0,maxRise=0;
   for(const {start,end,points} of routes){
    const a=arrivals.get(start),b=arrivals.get(end),p={},target={};
    if(!points||!a||!b||!mover.place(p,{x:a.x,z:a.z,id:a.supportId})||!mover.place(target,{x:b.x,z:b.z,id:b.supportId})){
     failures.push({start,end,reason:'missing route or unavailable arrival'});continue;
    }
    if(Math.hypot(a.x-points[0][0],a.z-points[0][1])>.003||Math.hypot(b.x-points.at(-1)[0],b.z-points.at(-1)[1])>.003){
     failures.push({start,end,reason:'stale route endpoint',startDistance:Math.hypot(a.x-points[0][0],a.z-points[0][1]),endDistance:Math.hypot(b.x-points.at(-1)[0],b.z-points.at(-1)[1])});continue;
    }
    let blocked=false;
    if(auto){
     const walk=follow({points},mover),length=points.slice(1).reduce((d,p,i)=>d+Math.hypot(p[0]-points[i][0],p[1]-points[i][1]),0);
     let yaw=0,frames=0;const maxFrames=Math.ceil(length/(3.12*.016))+points.length+20;
     while(yaw!==null&&frames<maxFrames){
      const old=p.y,dt=[.016,.033,.055,.04][frames%4];yaw=walk(p,dt,yaw);steps++;frames++;
      maxRise=Math.max(maxRise,Math.abs(p.y-old));
      if(yaw!==null&&!Number.isFinite(yaw)){blocked=true;break;}
     }
     if(blocked||yaw!==null||Math.hypot(p.x-target.x,p.z-target.z)>.005){failures.push({start,end,reason:'auto walk stopped before arrival',actual:[p.x,p.z,p.y],expected:[target.x,target.z,target.y],support:p.supportId,frames});continue;}
    }else for(let i=1;i<points.length&&!blocked;i++){
     const [x,z]=points[i],from=[p.x,p.z],n=Math.max(1,Math.ceil(Math.hypot(x-p.x,z-p.z)/.1248));
     const dx=(x-p.x)/n,dz=(z-p.z)/n;
     for(let k=1;k<=n;k++){
      const old=p.y;mover.move(p,dx,dz,.04);steps++;
      maxRise=Math.max(maxRise,Math.abs(old-p.y));
      const ex=from[0]+dx*k,ez=from[1]+dz*k;
      if(Math.hypot(p.x-ex,p.z-ez)>.004){failures.push({start,end,reason:'blocked',segment:i-1,from,expected:[ex,ez],actual:[p.x,p.z,p.y],support:p.supportId});blocked=true;break;}
     }
    }
    if(blocked)continue;
    if(Math.abs(p.y-target.y)>.085){failures.push({start,end,reason:'wrong destination level',actual:p.y,expected:target.y,support:p.supportId,expectedSupport:target.supportId});continue;}
    complete++;
   }
   return {routes:routes.length,complete,steps,maxRise,failures};
  },{routes,auto});
  fs.mkdirSync(out,{recursive:true});
  fs.writeFileSync(path.join(out,tier+(auto?'-auto':'')+'-overview-routes.json'),JSON.stringify({packedSHA256:sha(fs.readFileSync(file)),tier,mode:auto?'live-follow-controller':'fixed-step-mover',...result,errors},null,2)+'\n');
  console.log(JSON.stringify({...result,failures:result.failures.length,errors}));
  if(result.failures.length||errors.length)process.exitCode=1;
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=2;});
