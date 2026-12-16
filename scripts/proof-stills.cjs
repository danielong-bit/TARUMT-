const {chromium}=require('playwright'),fs=require('node:fs'),{resolve}=require('node:path');
const file=resolve(process.argv[2]),out=resolve(process.argv[3]),old=process.argv[4]==='v4';
const shots=[
 ['gate-day',-5.45,75.13,.559,.104,0,31.72],
 ['gate-night',-5.45,75.13,.559,.104,1,31.72],
 ['bayu-still',1.17,18.85,.11,.17,0,60],
 ['melati-still',-286.1,-115.3,-2.402,.02,0,56]
];
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--single-process','--no-zygote']});
 const p=await b.newPage({viewport:{width:1280,height:800}});
 const error=[];
 p.on('pageerror',e=>error.push(e.message));p.on('console',m=>{if(m.type()==='error')error.push(m.text());});
 await p.context().setOffline(true);
 await p.goto('file://'+file+'?qa=1&stills=1');
 await p.waitForFunction(()=>!!window.__campus,null,{polling:250});
 fs.mkdirSync(out,{recursive:true});
 const records=[];
 for(const [name,x,z,yaw,pitch,era,f] of shots){
  const look=await p.evaluate(([x,z,yaw,pitch,era,f])=>{
   const q=window.__campus;q.lens?.(f);q.still(x,z,yaw,pitch,era,1504,846);
   const {x:rx,z:rz,blend,eyeY,film}=q.state();return {rx,rz,blend,eyeY,film,data:document.querySelector('canvas').toDataURL('image/jpeg',.94).split(',')[1]};
  },[x,z,yaw,pitch,era,f]);
  if(Math.abs(x-look.rx)>.001||Math.abs(z-look.rz)>.001)throw Error('Camera collision '+name);
  const {data,...proof}=look;records.push({name,...proof});fs.writeFileSync(resolve(out,name+'.jpg'),Buffer.from(data,'base64'));
 }
 if(error.length)throw Error(error.join('\n'));
 fs.writeFileSync(resolve(out,'proof.json'),JSON.stringify({records,error},null,2));
 console.log(records);await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
