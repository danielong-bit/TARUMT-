const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
const html=path.resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html');
const out=path.resolve(process.argv[3]||'v5-film');
const W=Number(process.env.FILM_W||3840),H=Number(process.env.FILM_H||2160),FPS=Number(process.env.FILM_FPS||24);
const PREVIEW=process.env.FILM_PROBE==='1';
const direct=process.env.FILM_DIRECT==='1', fast=process.env.FILM_FAST==='1', lean=process.env.FILM_LEAN==='1';
const stillTimes=PREVIEW?[0,6.8,9,15.7]:[0,6.8,9,15.7,19.6];
const free=(i)=>stillTimes.some(t=>Math.abs(t-i)<.5/FPS);
const now=()=>Date.now();
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:[
  '--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',
  '--disable-dev-shm-usage'
 ]});
 let ff=null, ffExit=null;const errors=[],records=[];
 try{
 const c=await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});
 await c.setOffline(true);const p=await c.newPage();
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
 p.on('console',m=>{if(['error','warning'].includes(m.type())){errors.push(m.text());console.error(m.text());}});
 await p.goto('file://'+html+'?qa=1&stills=1'+(direct?'&film=0':'')+(fast?'&fast=1':'')+(lean?'&lean=1':''));
 await p.waitForFunction(()=>!!window.__campus,null,{polling:250,timeout:120000});
 const info=await p.evaluate(([w,h])=>{
  const q=window.__campus;q.resized(w,h);q.lens(49);
  const canvas=document.querySelector('canvas'),gl=canvas.getContext('webgl2');
  return {w:canvas.width,h:canvas.height,renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)};
 },[W,H]);
 if(info.w!==W||info.h!==H)throw Error('Native canvas did not match requested size');
 if(!PREVIEW){
  ff=spawn('ffmpeg',['-hide_banner','-nostdin','-y','-loglevel','warning','-f','image2pipe','-framerate',String(FPS),'-vcodec','mjpeg','-i','-',
     '-threads','3','-c:v','libx264','-preset','fast','-crf','21','-maxrate','8M','-bufsize','12M','-pix_fmt','yuv420p','-movflags','+faststart',path.join(out,'native-silent.mp4')],{stdio:['pipe','ignore','inherit']});
  ffExit=once(ff,'exit');ff.stdin.on('error',e=>{errors.push(e.message);});
 }
 const ticks=PREVIEW?stillTimes:Array.from({length:FPS*20},(_,i)=>i/FPS);
 let start=now();
 const files=path.join(out,'progress.ndjson');fs.writeFileSync(files,'');
 for(let i=0;i<ticks.length;i++){
  const t=ticks[i],before=now();
  const img=await p.evaluate(t=>{
   const qa=window.__campus;qa.capture(t);
   const {x,z,blend,eyeY,film}=qa.state();
   return {x,z,blend,eyeY,film,data:document.querySelector('canvas').toDataURL('image/jpeg',.91).split(',')[1]};
  },t);
  const {data,...meta}=img, packed=Buffer.from(data,'base64');
  if(packed.length<32000)throw Error('Screenshot suspiciously small at '+t.toFixed(3));
  if(ff&&!ff.stdin.write(packed))await once(ff.stdin,'drain');
  if(PREVIEW||free(t))fs.writeFileSync(path.join(out,'still-'+String(Math.round(t*24)).padStart(3,'0')+'.jpg'),packed);
  const row={t,spent:now()-before,...meta};records.push(row);fs.appendFileSync(files,JSON.stringify(row)+'\n');
  if(PREVIEW||i%24===0)console.log(i,t.toFixed(3),JSON.stringify(meta),'elapsed',(now()-start)/1000);
  if(errors.length)throw Error('WebGL or encoder error '+errors[0]);
 }
 if(ff){ff.stdin.end();const [code]=await ffExit;if(code)throw Error('ffmpeg exited '+code);}
 fs.writeFileSync(path.join(out,'capture.json'),JSON.stringify({info,fps:FPS,seconds:ticks.length/FPS,errors,records},null,2));console.log(info);
 }finally{await b.close();if(ff&&!ff.killed)ff.kill();}
})().catch(e=>{console.error(e);process.exit(1)});
