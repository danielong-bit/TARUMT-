const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const size=+(process.env.W||3840),H=size*9/16,dir=process.env.DIR||'takes';
const takes=['track-bend','track-bend.1','arena-sign','arena-north','t-9.8','arena-sign.1','gate-1','gate-1.1','t-16.6','round-tables','coffee','arena-roof'];
(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
try{
const p=await b.newPage({viewport:{width:960,height:540}}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e)});p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,450))}});
await p.context().setOffline(true);
fs.mkdirSync(dir,{recursive:true});
await p.goto('file://'+path.resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html')+'?qa=1&stills=1'+(process.env.ARGS||'&fast=1'));
await p.waitForFunction(()=>window.__campus!==undefined,null,{timeout:100000});const stops=await p.evaluate(()=>__campus.arrivals());console.log('ready',stops.length,stops.filter(n=>!n.ready));fs.writeFileSync(dir+'/arrivals.json',JSON.stringify(stops,null,2));
const records=[];
for(const key of (process.argv.length>3?process.argv.slice(3):takes)){
 const start=Date.now();let s=stops.find(n=>n.key===key.split('.')[0]);
 if(!s&&key.startsWith('arena-sign'))s={x:10.5,z:52.15,yaw:.246,pitch:.22,supportId:'ground'};
 const result=await p.evaluate(([key,s,w,h])=>{
   const q=__campus,screen=document.querySelector('canvas');q.lens(key.startsWith('arena-sign')?57:49);
   if(key.startsWith('t-')){q.resized(w,h);q.capture(parseFloat(key.slice(2)))}
   else {if(!q.teleport(s.x,s.z,s.supportId))return null;q.still(s.x,s.z,s.yaw,s.pitch,key.endsWith('.1')?1:0,w,h,s.supportId)}
   if(screen.width!==w||screen.height!==h)throw Error('Canvas size mismatch');
   const {x,y,z,yaw,pitch,eyeY,triangles,drawCalls,blend,film}=q.state();
   return [screen.toDataURL('image/jpeg',.95).split(',')[1],{key,x,y,z,yaw,pitch,eyeY,triangles,drawCalls,blend,film,width:screen.width,height:screen.height}];
 },[key,s,size,H]);
 if(!result){console.log('blocked',key);continue}
 const [jpeg,meta]=result;meta.ms=Date.now()-start;
 console.log(JSON.stringify(meta));records.push(meta);
 fs.writeFileSync(dir+'/'+key+'.jpg',Buffer.from(jpeg,'base64'));fs.writeFileSync(dir+'/takes.json',JSON.stringify({records,errors},null,1));
 if(errors.length)throw Error('Renderer error');
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
