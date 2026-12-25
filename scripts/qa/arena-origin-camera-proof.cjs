// Normal walking (QA freeze only supplies repeatable real simulation ticks).
// No material/geometry modifications. Compare exact origin and millimetre reference.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const [file,out]=process.argv.slice(2),lite=process.env.LITE==='1',fixed=process.env.ORIGIN_EXPECT==='fixed',r={sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),lite,fixed,errors:[]};
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const pg=await b.newPage({viewport:{width:640,height:400},reducedMotion:'reduce'});await pg.context().setOffline(true);pg.setDefaultTimeout(240000);pg.on('pageerror',e=>r.errors.push(e.message));await pg.goto(pathToFileURL(path.resolve(file)).href+'?qa=1&stills=1&fast=1&autostart=1&look=original&life=0'+(lite?'&lite=1':''));await pg.waitForFunction(()=>window.__campus?.still&&!window.__campus.state().paused);
 const result=await pg.evaluate(()=>{
  const q=window.__campus,{scene,renderer}=window.__audit,prev=scene.onBeforeRender;let cam=null;
  scene.onBeforeRender=function(render,s,c,target){if(!cam)cam=c;prev?.call(this,render,s,c,target);};
  const frames=[];q.freeze(true);
  function capture(name,x,z,yaw,pitch){
   if(!q.teleport(x,z,'ground'))throw Error('Unexpected blocked sample '+name);q.view(yaw,pitch);q.resized(640,400);cam=null;q.step(16);
   const st=q.state(),c=renderer.domElement,p=document.createElement('canvas');p.width=c.width;p.height=c.height;const ctx=p.getContext('2d',{willReadFrequently:true});ctx.drawImage(c,0,0);
   const w=p.width,h=p.height,{data}=ctx.getImageData(Math.floor(w*.30),Math.floor(h*.75),Math.floor(w*.4),Math.floor(h*.22));let sum=0,black=0,green=0,colors=new Set();
   for(let i=0;i<data.length;i+=4){const a=data[i],g=data[i+1],b=data[i+2],lum=(a+g+b)/3;sum+=lum;if(lum<15)black++;if(g>b+18&&g>=a+2)green++;colors.add([a>>3,g>>3,b>>3].join(','));}
   frames.push({name,player:[st.x,st.y,st.z],eye:st.eyeY,support:st.supportId,camera:cam?.position.toArray()??null,yaw,pitch,roi:{brightness:sum/(data.length/4),blackRatio:black/(data.length/4),greenRatio:green/(data.length/4),colors:colors.size},image:c.toDataURL('image/png')});
  }
  try{
   for(const [name,yaw,pitch] of [['east',-Math.PI/2,0],['north',0,0],['west',Math.PI/2,0],['south',Math.PI,0],['east-down',-Math.PI/2,-.8],['north-down',0,-1.2]]){
    capture(name+'-origin',0,0,yaw,pitch);capture(name+'-reference',.001,.001,yaw,pitch);
   }
   capture('nearzero-origin',1e-10,-1e-10,-Math.PI/2,0);capture('regular-east',.05,0,-Math.PI/2,0);capture('regular-north',0,.05,0,0);
   const start={x:-.012,z:0};if(!q.teleport(start.x,start.z,'ground'))throw Error('blocked short route');q.view(-Math.PI/2,0);const a=q.state();let maxDrift=0,maxRise=0,y=a.y;
   for(let i=1;i<=4;i++){const s=q.move(.006,0);q.step(16);maxDrift=Math.max(maxDrift,Math.hypot(s.x-(a.x+i*.006),s.z-a.z));maxRise=Math.max(maxRise,Math.abs(s.y-y));y=s.y;}
   for(let i=1;i<=4;i++){const s=q.move(-.006,0);q.step(16);maxDrift=Math.max(maxDrift,Math.hypot(s.x-(a.x+(4-i)*.006),s.z-a.z));maxRise=Math.max(maxRise,Math.abs(s.y-y));y=s.y;}
   return {frames,walk:{initial:[a.x,a.y,a.z],final:[q.state().x,q.state().y,q.state().z],maxDrift,maxRise,support:q.state().supportId}};
  }finally{scene.onBeforeRender=prev;}
 });
 r.walk=result.walk;r.frames=result.frames.map(f=>{const {image,...data}=f;fs.writeFileSync(path.join(out,f.name+'.png'),Buffer.from(image.split(',')[1],'base64'));return data;});
 assert.deepEqual(r.errors,[]);assert(r.walk.maxDrift<.003&&r.walk.maxRise<.01&&r.walk.support==='ground');
 r.pairs=[];
 for(const origin of r.frames.filter(x=>x.name.endsWith('-origin')&&x.name!=='nearzero-origin')){
  const ref=r.frames.find(x=>x.name===origin.name.replace('-origin','-reference'));const pair={name:origin.name,black:origin.roi.blackRatio,referenceBlack:ref.roi.blackRatio,green:origin.roi.greenRatio,referenceGreen:ref.roi.greenRatio,brightness:origin.roi.brightness,referenceBrightness:ref.roi.brightness,colors:origin.roi.colors,referenceColors:ref.roi.colors,originPlayer:origin.player,originCamera:origin.camera,referenceCamera:ref.camera};r.pairs.push(pair);
  assert.equal(origin.support,'ground');assert.equal(origin.player[0],0);assert.equal(origin.player[2],0);assert(Math.abs(origin.eye-origin.player[1]-1.68)<.03);
  if(fixed){assert(Math.abs(origin.roi.blackRatio-ref.roi.blackRatio)<.025,'origin black region differs from same render camera reference '+origin.name);assert(Math.abs(origin.roi.greenRatio-ref.roi.greenRatio)<.025,'origin green triangle region differs '+origin.name);assert(Math.abs(origin.roi.brightness-ref.roi.brightness)<3,'origin luminance differs '+origin.name);assert(origin.camera&&Math.abs(origin.camera[0]-.001)<1e-7&&Math.abs(origin.camera[2]-.001)<1e-7,'camera bias absent '+origin.name);}
 }
 if(fixed){
  const near=r.frames.find(f=>f.name==='nearzero-origin'),ref=r.frames.find(f=>f.name==='east-reference');
  assert(Math.abs(near.player[0]-1e-10)<1e-12&&Math.abs(near.player[2]+1e-10)<1e-12);
  assert(Math.abs(near.camera[0]-(.001+1e-10))<1e-7&&Math.abs(near.camera[2]-(.001-1e-10))<1e-7);
  assert(Math.abs(near.roi.brightness-ref.roi.brightness)<3&&Math.abs(near.roi.blackRatio-ref.roi.blackRatio)<.025);
  for(const f of r.frames.filter(f=>f.name.endsWith('-reference')||f.name.startsWith('regular-'))){assert.equal(f.camera[0],f.player[0]);assert.equal(f.camera[2],f.player[2]);}
 }
 r.pass=true;
}catch(e){r.pass=false;r.failure=e.stack;console.error(e.message);process.exitCode=1;}finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify({pass:r.pass,walk:r.walk,pairs:r.pairs,failure:r.failure},null,2));await b.close();}})().catch(e=>{console.error(e);process.exitCode=2});
