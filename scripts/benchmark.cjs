const {chromium}=require('playwright'),{resolve}=require('node:path'),fs=require('node:fs');
const file=resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:[
 '--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'
 ]});
 const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.context().setOffline(true);
 await p.goto('file://'+file+'?qa=1&stills=1');
 await p.waitForFunction(()=>!!window.__campus,null,{timeout:80000,polling:300});
 const r=await p.evaluate(async()=>{
  const qa=window.__campus,canvas=document.querySelector('canvas'), gl=canvas.getContext('webgl2');
  const pixel=new Uint8Array(4), elapsedMs=[];
  qa.resized(1920,1080);
  for(let i=0;i<7;i++){
   const start=performance.now();
   qa.capture(1.15+i/24);
   // Force completion of the actual draw on the graphics driver, but do not encode a screenshot.
   gl.readPixels(960,540,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
   const spent=performance.now()-start;
   if(i>=2)elapsedMs.push(spent);
  }
  return {renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),size:[canvas.width,canvas.height],film:qa.state().film,cells:qa.state().renderCells,elapsedMs,method:'five serialized render plus GPU readback samples after two warm-ups; no screenshot encoding'};
 });
 r.serialFramesPerSecond=1000*r.elapsedMs.length/r.elapsedMs.reduce((a,b)=>a+b,0);r.errors=errors;
 if(process.env.FPS_REPORT)fs.writeFileSync(process.env.FPS_REPORT,JSON.stringify(r,null,2));
 console.log(JSON.stringify(r,null,2));await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
