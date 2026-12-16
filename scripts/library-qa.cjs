const {chromium}=require('playwright');
const fs=require('node:fs'),{resolve}=require('node:path'),{pathToFileURL}=require('node:url');
const file=resolve(process.argv[2]),out=resolve(process.argv[3]),phone=process.argv.includes('--phone'),draft=process.argv.includes('--draft');
const list=process.argv.slice(4).filter(v=>!v.startsWith('--'));
const shots=[
  // name, world x, world z, yaw, pitch, season
  ['facade',-25.8,-72.08,Math.PI/2,.265,0],
  ['front',-28.4,-76.63,1.86,.193,0],
  ['porch',-31.707,-72.08,Math.PI/2,.227,0],
  ['enter',-40.969,-72.08,Math.PI/2,-.039,0],
  ['chill',-42.834,-70.552,1.257,-.058,0],
  ['sunnydae',-43.942,-67.25,2.259,-.131,0],
  ['cafe',-44.048,-65.216,1.718,-.107,0],
  ['study',-43.927,-74.158,.612,-.147,0],
  ['inside',-52.012,-72.08,1.542,-.062,0],
  ['lounge',-55.712,-76.59,.407,-.087,0],
  ['stacks',-60.408,-79.479,1.571,-.097,0],
  ['desk',-54.071,-68.058,2.016,-.16,0],
  ['way-out',-53.019,-72.08,-1.571,-.048,0],
  ['after',-36.806,-72.221,1.56,.004,1],
  ['after-inside',-44.192,-71.914,-1.518,-.041,1]
];
const route=[[-31,-72.08],[-37.22,-72.08],[-40.4,-72.08],[-44,-72.08],[-44,-76.08],[-44,-79],[-44,-72.08],[-44,-65.17],[-44,-72.08],[-49,-72.08],[-54,-72.08],[-56,-72.08],[-56,-76.08],[-60.5,-76.08],[-60.5,-79.48],[-56,-79.48],[-56,-76.08],[-56,-72.08],[-55.88,-66.18],[-56,-72.08],[-54,-72.08],[-49,-72.08],[-44,-72.08],[-40.4,-72.08],[-37.22,-72.08],[-31,-72.08]];
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--single-process','--no-zygote','--js-flags=--max-old-space-size=768']});
 try{
  const width=phone?390:draft?896:1392,height=phone?844:draft?512:783;
  const p=await b.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,deviceScaleFactor:1});
  p.setDefaultTimeout(120000);const errors=[],external=[];
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  p.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text());}});
  p.on('request',r=>{if(r.url().startsWith('http'))external.push(r.url());});
  await p.context().setOffline(true);
  await p.goto(pathToFileURL(file)+'?qa=1&stills=1'+(draft?'&film=0&fast=1&lean=1':''));await p.waitForFunction(()=>!!window.__campus,null,{polling:250});
  fs.mkdirSync(out,{recursive:true});
  const trail=await p.evaluate(route=>{
   const q=window.__campus;if(!q.teleport(...route[0]))throw Error('Initial location blocked');
   const samples=[];let count=0;
   for(let i=1;i<route.length;i++){
    const [u,v]=route[i-1],[x,z]=route[i],n=Math.ceil(Math.hypot(x-u,z-v)/.084);
    for(let j=1;j<=n;j++){
      const a=q.move((x-u)/n,(z-v)/n);count++;
      if(Math.hypot(a.x-(u+(x-u)*j/n),a.z-(v+(z-v)*j/n))>.001)throw Error('Lead-in blocked '+i+' at '+a.x+','+a.z);
    }
    samples.push([q.state().x,q.state().z]);
   }
   return {steps:count,samples,colliders:q.state().colliders.length,touch:matchMedia('(pointer:coarse)').matches};
  },route);
  console.log('Gameplay collision traversal',trail.steps,trail.colliders);
  const records=[];
  for(const [name,x,z,yaw,pitch,era] of shots) {
   if(list.length&&!list.includes(name))continue;
   const look=await p.evaluate(([x,z,yaw,pitch,era,w,h,phone])=>{
     const q=window.__campus;q.lens?.(phone?67:60);q.still(x,z,yaw,pitch,era,w,h);
     const {x:rx,z:rz,blend,eyeY,film,drawCalls,triangles}=q.state();return {rx,rz,blend,eyeY,film,drawCalls,triangles,data:document.querySelector('canvas').toDataURL('image/jpeg',.962).split(',')[1]};
   },[x,z,yaw,pitch,era,width,height,phone]);
   if(Math.abs(x-look.rx)>.001||Math.abs(z-look.rz)>.001)throw Error('Shot collision '+name);
   const {data,...proof}=look;records.push({name,yaw,pitch,...proof});fs.writeFileSync(resolve(out,name+'.jpg'),Buffer.from(data,'base64'));
   console.log(name,look.eyeY,look.drawCalls,look.triangles);
  }
  fs.writeFileSync(resolve(out,'library-proof.json'),JSON.stringify({width,height,phone,draft,trail,records,errors,external},null,2));
  if(errors.length||external.length)throw Error(JSON.stringify({errors,external}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
