// Matched actual WebGL ground-eye captures, not conceptual art.
// Use only QA packs. Run separately for the first and second review packs:
// NODE_PATH=... CHROMIUM_PATH=... node scripts/qa/road-transition-visual.cjs QA.html output-dir
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const file=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]||'/tmp/tarumt-road-visual');
const viewport={width:Number(process.env.ROAD_WIDTH)||640,height:Number(process.env.ROAD_HEIGHT)||400};
const poses=[
 {id:'east-campus',x:360.97,z:-52.08,dx:.515,dz:.857},
 {id:'east-campus-south',x:367.21,z:-35.99,dx:.196,dz:.981},
 {id:'a-dropoff',x:-145.52,z:53.05,dx:0,dz:1},
 {id:'sb-front',x:253.15,z:-35.11,dx:.196,dz:.981},
 {id:'arena-east',x:56.48,z:-5.3,dx:1,dz:0}
].map(p=>({...p,x:p.x-3*p.dx,z:p.z-3*p.dz,yaw:Math.atan2(-p.dx,-p.dz),pitch:-.09}));
(async()=>{
 fs.mkdirSync(out,{recursive:true});const result={file:path.basename(file),viewport,poses:[],errors:[]};
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport,reducedMotion:'reduce'});await page.context().setOffline(true);
  page.on('pageerror',e=>result.errors.push(e.message));
  await page.goto(pathToFileURL(file).href+'?qa=1&stills=1&fast=1&lite=1&autostart=1&look=original',{waitUntil:'domcontentloaded',timeout:240000});
  await page.waitForFunction(()=>window.__campus?.still,null,{timeout:240000});
  if(process.env.ROAD_WALK_INVENTORY){
   const inventory=await page.evaluate(()=>window.__campus.gradeSeamInputs());
   fs.writeFileSync(process.env.ROAD_WALK_INVENTORY,JSON.stringify(inventory));
  }
  for(const pose of poses){
   try{
    const shot=await page.evaluate(({pose,viewport})=>{
     const q=window.__campus;q.still(pose.x,pose.z,pose.yaw,pose.pitch,0,viewport.width,viewport.height,'ground');q.step(25);
     const state=q.state(),canvas=document.querySelector('#world canvas');
     return {image:canvas.toDataURL('image/jpeg',.88),position:{x:state.x,z:state.z,y:state.y,support:state.supportId,eyeY:state.eyeY},drawCalls:state.drawCalls};
    },{pose,viewport});
    assert(shot.image.startsWith('data:image/jpeg;base64,')&&shot.image.length>4000);
    assert(Math.hypot(shot.position.x-pose.x,shot.position.z-pose.z)<.003&&shot.position.support==='ground');
    const name=pose.id+'.jpg';fs.writeFileSync(path.join(out,name),Buffer.from(shot.image.split(',')[1],'base64'));
    const {image,...meta}=shot;result.poses.push({id:pose.id,pose,...meta,file:name,pass:true});console.log('PASS',pose.id);
   }catch(e){result.poses.push({id:pose.id,pose,pass:false,error:e.message});console.error('FAIL',pose.id,e.message);}
   fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(result,null,2)+'\n');
  }
  result.pass=result.poses.length===poses.length&&result.poses.every(q=>q.pass)&&result.errors.length===0;
  if(!result.pass)process.exitCode=1;
 }catch(e){result.error=e.message;result.pass=false;console.error(e.message);process.exitCode=1;}
 finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(result,null,2)+'\n');await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
