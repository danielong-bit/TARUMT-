// Fixed 640x360 desktop comparison. A synchronous readback forces completion
// of the frame. This measures the test machine, not the end user's GPU.
const {chromium}=require('playwright');
const path=require('node:path');
const {pathToFileURL}=require('node:url');

const poses={
 start:[-92.6,140,-.96,-.055],
 gate:[-92.6,140,.253,.046],
 bays:[-78.2,98.6,0,-.07],
 deck:[-17.45,5.2,-1.28,-.074,'arena.sky-field']
};
(async()=>{
 const file=process.argv[2]||'release/TAR-UMT-The-Campus-After.html';
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,
  args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:640,height:360}});
  page.setDefaultTimeout(260000);
  await page.context().setOffline(true);
  await page.goto(pathToFileURL(path.resolve(file)).href+'?qa=1&stills=1&fast=1');
  await page.waitForFunction(()=>window.__campus?.still);
  for(const [name,pose] of Object.entries(poses)){
   const result=await page.evaluate(([x,z,yaw,pitch,id])=>{
    const q=window.__campus;
    const gl=document.querySelector('#world canvas').getContext('webgl2'),v=new Uint8Array(4);
    const read=()=>gl.readPixels(320,180,1,1,gl.RGBA,gl.UNSIGNED_BYTE,v);
    q.lens(65);
    q.still(x,z,yaw,pitch,0,640,360,id||'ground');
    read();
    const samples=[];
    for(let i=0;i<6;i++){
     const start=performance.now();
     q.step(16.67);read();
     const ms=Math.round(performance.now()-start);
     const {drawCalls,triangles}=q.state();
     if(i>0)samples.push({ms,drawCalls,triangles});
    }
    return {samples,medianMs:samples.map(s=>s.ms).sort((a,b)=>a-b)[2]};
   },pose);
   console.log(JSON.stringify({name,...result}));
  }
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
