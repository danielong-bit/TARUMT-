// Actual offline build: new main's Arena frontage and Mini Mart, both quality
// tiers. Continuous walks use the live game mover and original arrival support.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const file=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]);
const viewport={width:640,height:400};
(async()=>{
 const {frontageWalk}=await import('../../src/arena-frontage-plan.mjs');
 const {YUM_YUM_ROUTES}=await import('../../src/yum-yum.mjs');
 const {gateLocal}=await import('../../src/campus-packs/campus-road-plan.mjs');
 const paths=[
  {id:'mini-mart',points:YUM_YUM_ROUTES['mini-mart'],support:'yum-foyer'},
  {id:'arena-frontage',points:frontageWalk,support:'ground'},
  {id:'arena-pedestrian-gap',points:[gateLocal(34.54,13.1),gateLocal(34.54,6.2)],support:'ground'},
  {id:'arena-shuttle-gap',points:[[31.9,41.2],[31.9,37.93],[27.54,37.93]],support:'ground'}
 ];
 fs.mkdirSync(out,{recursive:true});
 const report={file:path.basename(file),viewport,tiers:[]};
 for(const lite of [true,false]){
  const tier={lite,routes:[],errors:[]};report.tiers.push(tier);
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
  try{
   const pg=await browser.newPage({viewport});pg.on('pageerror',e=>tier.errors.push(e.message));
   pg.on('console',e=>{if(e.type()==='error')tier.errors.push(e.text());});
   await pg.context().setOffline(true);
   await pg.goto(pathToFileURL(file).href+'?qa=1&stills=1&fast=1&autostart=1'+(lite?'&lite=1':''));
   await pg.waitForFunction(()=>window.__campus?.state&&window.__campus.state().campusLife.model==='ready',null,{timeout:180000});
   for(const spec of paths){
    try{
     const result=await pg.evaluate(({spec,viewport})=>{
      const q=window.__campus, pts=spec.points;
      const [x,z]=pts[0];
      // Capture the actual scene before traversing, at the current eye height.
      q.still(x,z,Math.atan2(x-pts[1][0],z-pts[1][1]),0,0,viewport.width,viewport.height,spec.support);
      const capture=()=>document.querySelector('#world canvas').toDataURL('image/jpeg',.88);
      const images=[capture()];let maxRise=0,maxDrift=0,steps=0;
      let prev=q.state().y;
      for(const points of [pts,[...pts].reverse()]){
       for(let i=1;i<points.length;i++){
        const [a,b]=points[i-1],[c,d]=points[i],n=Math.ceil(Math.hypot(c-a,d-b)/.06);
        const dx=(c-a)/n,dz=(d-b)/n;
        for(let k=1;k<=n;k++){
         const p=q.move(dx,dz);steps++;
         const drift=Math.hypot(p.x-a-k*dx,p.z-b-k*dz);
         maxDrift=Math.max(maxDrift,drift);maxRise=Math.max(maxRise,Math.abs(p.y-prev));prev=p.y;
         if(drift>.003||maxRise>.18)throw Error('route blocked '+JSON.stringify({p,drift,maxRise,i,k}));
        }
       }
       const s=q.state(),a=points.at(-2),b=points.at(-1);
       q.still(s.x,s.z,Math.atan2(a[0]-b[0],a[1]-b[1]),0,0,viewport.width,viewport.height,s.supportId);images.push(capture());
      }
      const s=q.state();return {steps,maxRise,maxDrift,support:s.supportId,eye:s.eyeY-s.y,images};
     },{spec,viewport});
     const {images,...metrics}=result;assert(Math.abs(metrics.eye-1.68)<.03);
     images.forEach((image,k)=>{assert(image.length>4000&&image.startsWith('data:image/jpeg;base64,'));fs.writeFileSync(path.join(out,(lite?'lite':'full')+'-'+spec.id+'-'+k+'.jpg'),Buffer.from(image.split(',')[1],'base64'));});
     tier.routes.push({id:spec.id,pass:true,...metrics});console.log('PASS',lite,spec.id,metrics);
    }catch(e){tier.routes.push({id:spec.id,pass:false,error:e.message});console.error('FAIL',lite,spec.id,e.message);}
   }
  }finally{await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));}
 }
 if(report.tiers.some(t=>t.errors.length||t.routes.some(r=>!r.pass)))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=2;});
