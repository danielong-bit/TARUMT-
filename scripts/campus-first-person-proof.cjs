// Actual packed game browser acceptance, no mock geometry. Run with a QA-only
// build (TAR_QA=1 npm run build && npm run pack); never publish the QA build.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const out=process.env.PROOF_DIR||'/tmp/campus-first-person-proof';
const file=path.resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html');
const tier=process.env.LITE==='1'?'lite':'full', viewport={width:Number(process.env.PROOF_WIDTH)||1000,height:Number(process.env.PROOF_HEIGHT)||640};
const captures=process.env.PROOF_SHOTS!=='0';
const keys=['gate-1','gate-2','gate-4','gate-5','gate-6','arena-sign','yum-crossing','yum-yum','rimba','library','red-bricks','citc','sports','swimming-pool','pool-parking','hostel','sc','sa','gate-3','gate-7','malinja-start','ttss','heritage','dk-walk'];
const other=[
 {key:'south-basketball',x:-68.22,z:55.6,yaw:Math.PI,pitch:0,supportId:'ground'},
 {key:'south-volleyball',x:-54.54,z:44.68,yaw:Math.PI,pitch:0,supportId:'ground'},
 {key:'east-pickleball',x:31.64,z:5.18,yaw:-Math.PI/2,pitch:0,supportId:'ground'},
 {key:'east-futsal',x:45.88,z:23.8,yaw:-Math.PI/2,pitch:0,supportId:'ground'},
 {key:'bus-bays',x:-78.2,z:68.34,yaw:0,pitch:0,supportId:'ground'},
 {key:'gate-2-road',x:-92.6,z:135.3,yaw:0,pitch:0,supportId:'ground'},
 // True north staff parking parcel #23, not Sports Complex.
 {key:'north-parking',x:-103,z:-96.9,yaw:-Math.PI/2,pitch:-.10,supportId:'ground',parcel:23},
];
(async()=>{fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});const reports=[],errors=[],routeProof=[];
try{
const pg=await browser.newPage({viewport});pg.on('pageerror',e=>errors.push(e.message));pg.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
await pg.context().setOffline(true);await pg.goto(pathToFileURL(file).href+'?qa=1&stills=1&fast=1'+(tier==='lite'?'&lite=1':''));
await pg.waitForFunction(()=>window.__campus?.still,null,{timeout:180000});pg.setDefaultTimeout(180000);
const arrivals=await pg.evaluate(()=>window.__campus.arrivals());
const {OFFICIAL_PARKING,parkingContains}=await import('../src/campus-packs/official-parking.mjs');
const north=other.find(p=>p.key==='north-parking'),parcel=OFFICIAL_PARKING.find(p=>p.sourceSeq===north.parcel),sports=arrivals.find(p=>p.key==='sports');
if(!parcel||!parkingContains(parcel.polygon,north.x,north.z)||!sports||Math.hypot(north.x-sports.x,north.z-sports.z)<5)throw Error('North Parking pose not official #23');
fs.writeFileSync(path.join(out,'arrivals.json'),JSON.stringify(arrivals,null,2));
const extra=process.env.EXTRA_POSES?JSON.parse(fs.readFileSync(process.env.EXTRA_POSES)):[];const allPoses=[...keys.map(key=>arrivals.find(a=>a.key===key)).filter(Boolean),...other,...extra];const only=process.env.ONLY_KEYS?.split(',');const poses=only?allPoses.filter(p=>only.includes(p.key)):allPoses;
for(const pose of poses){try{const result=await pg.evaluate(({pose,viewport,captures})=>{const q=window.__campus;
 q.still(pose.x,pose.z,pose.yaw,pose.pitch??0,pose.era??0,viewport.width,viewport.height,pose.supportId??'ground');
 const s=q.state();
 if(Math.hypot(s.x-pose.x,s.z-pose.z)>.002||s.supportId!==(pose.supportId??'ground'))throw Error('Camera placement mismatch');
 if(!Number.isFinite(s.eyeY)||Math.abs(s.eyeY-s.y-1.68)>.03)throw Error('Not normal eye height');
 const canvas=document.querySelector('canvas');const image=captures?canvas.toDataURL('image/jpeg',.88):null;const dx=-Math.sin(pose.yaw)*.06,dz=-Math.cos(pose.yaw)*.06;
 // Exercise the real game mover both directions; take the original eye-level still.
 let maxDrift=0,lastY=s.y,maxRise=0;for(let i=0;i<10;i++){const p=q.move(dx,dz);maxDrift=Math.max(maxDrift,Math.hypot(p.x-s.x-(i+1)*dx,p.z-s.z-(i+1)*dz));maxRise=Math.max(maxRise,Math.abs(p.y-lastY));lastY=p.y;}
 for(let i=0;i<10;i++){const p=q.move(-dx,-dz);maxDrift=Math.max(maxDrift,Math.hypot(p.x-s.x-(9-i)*dx,p.z-s.z-(9-i)*dz));maxRise=Math.max(maxRise,Math.abs(p.y-lastY));lastY=p.y;}
 return {image,x:s.x,z:s.z,y:s.y,eyeY:s.eyeY,support:s.supportId,drawCalls:s.drawCalls,triangles:s.triangles,maxDrift,maxRise};
 },{pose,viewport,captures});const {image,...state}=result;if(captures){if(!image?.startsWith('data:image/jpeg;base64,')||image.length<4000)throw Error('Missing real WebGL canvas pixels');fs.writeFileSync(path.join(out,pose.key+'.jpg'),Buffer.from(image.split(',')[1],'base64'));}reports.push({pose,...state,ok:state.maxDrift<=.003&&state.maxRise<=.18});console.log(pose.key,JSON.stringify(state));}
 catch(e){reports.push({pose,ok:false,error:e.message});console.error(pose.key,e.message);}
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({file,tier,viewport,reports,routeProof,errors},null,2));}
// No mid-route jump: each checkpoint comes from the position actually reached
// by the same game mover. Rendering at that exact position changes only view.
if(process.env.CONTINUOUS==='1'){
 const fixture=JSON.parse(fs.readFileSync(path.join(__dirname,'../test/gate-transits.json'),'utf8')).walks;
 const selections={'gate-rimba-citc':[20,32,53,89,97],'gate-courts-bus':[2,14,23],'gate-library-east':[43,74,103]};
 for(const [id,indices] of Object.entries(selections)){
  const route=fixture.find(r=>r.id===id);if(!route)throw Error('Missing fixture '+id);
  const start=route.points[0];await pg.evaluate(([x,z])=>{if(!window.__campus.teleport(x,z,'ground'))throw Error('Blocked route start')},start);
  let previous=0,passed=true;
  for(const stop of indices.filter(i=>i<route.points.length)){const pts=route.points.slice(previous,stop+1);
   try{const r=await pg.evaluate(({pts,viewport,captures})=>{const q=window.__campus;let steps=0,maxDrift=0,maxRise=0,prev=q.state().y;
    for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c,d]=pts[i],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/.08)),dx=(c-a)/n,dz=(d-b)/n;
     for(let k=1;k<=n;k++){const p=q.move(dx,dz);steps++;const error=Math.hypot(p.x-a-k*dx,p.z-b-k*dz);maxDrift=Math.max(maxDrift,error);maxRise=Math.max(maxRise,Math.abs(p.y-prev));prev=p.y;
      if(error>.003||!Number.isFinite(p.y)||maxRise>.18)throw Error('Failed continuous walk '+JSON.stringify({p,error,maxRise}));}}
    const s=q.state(),a=pts.at(-2),b=pts.at(-1),yaw=Math.atan2(a[0]-b[0],a[1]-b[1]);
    q.still(s.x,s.z,yaw,0,0,viewport.width,viewport.height,s.supportId);
    const v=q.state();return {x:v.x,z:v.z,y:v.y,eyeY:v.eyeY,support:v.supportId,steps,maxDrift,maxRise,image:captures?document.querySelector('canvas').toDataURL('image/jpeg',.88):null};
   },{pts,viewport,captures});
   const {image,...state}=r;const shot=id+'-step-'+stop;if(captures){if(!image?.startsWith('data:image/jpeg;base64,')||image.length<4000)throw Error('Missing actual route capture');fs.writeFileSync(path.join(out,shot+'.jpg'),Buffer.from(image.split(',')[1],'base64'));}
   routeProof.push({id,stop,shot,...state,ok:true});console.log('CONTINUOUS',id,stop,JSON.stringify(state));previous=stop;
   }catch(e){routeProof.push({id,stop,ok:false,error:e.message});passed=false;break;}
  }
  if(!passed)console.error('Continuity failure',id);
 }
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({file,tier,viewport,reports,routeProof,errors},null,2));
}
if(reports.some(r=>!r.ok)||routeProof.some(r=>!r.ok)||errors.length)process.exitCode=1;
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=2;});
