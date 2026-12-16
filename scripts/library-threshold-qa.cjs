'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const [file,dir]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--no-zygote','--single-process']});
 try {
 const p=await b.newPage({viewport:{width:640,height:360},offline:true,reducedMotion:'reduce'});
 const errors=[],http=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text());});p.on('request',e=>{if(/^https?:/.test(e.url()))http.push(e.url());});
 await p.goto(pathToFileURL(path.resolve(file)).href+'?qa=1&stills=1&fast=1');
 await p.waitForFunction(()=>!!window.__campus,null,{timeout:150000});
 const proof=await p.evaluate(()=>{
   const q=window.__campus,z=-72.08,start=-38.05;
   const shots=[],info=()=>{const {x,y,z,film,frame,supportId}=q.state();return {x,y,z,film,frame,supportId};};
   const still=(name)=>shots.push({...info(),name,picture:document.querySelector('#world canvas').toDataURL('image/jpeg',.9).split(',')[1]});
   q.still(start,z,Math.PI/2,0,0,640,360,'library-level-g');q.lens(58);
   q.still(start,z,Math.PI/2,0,0,640,360,'library-level-g');
   still('01-outside');
   const advance=(x)=>{
     let n=0;
     while(Math.abs(q.state().x-x)>.001&&n++<200){
       let y=x-q.state().x;q.move(Math.sign(y)*Math.min(Math.abs(y),.11),0);
     }
     if(Math.abs(q.state().x-x)>.001)throw Error('Blocked threshold');
     q.step(55);
   };
   advance(-40.23);still('02-glass');
   advance(-41.18);still('03-entering');
   advance(-43.2);still('04-inside');
   for(let j=0;j<12;j++)q.step(55);
   still('05-adjusted');
   q.view(-Math.PI/2,0);q.step(55);
   advance(-40.23);still('06-return');
   advance(start);still('07-back-outside');
   return shots;
 });
 assert.deepEqual(errors,[]);assert.deepEqual(http,[]);
 const states=proof.map(({picture,...s},i)=>{
   assert(s.film&&s.supportId==='library-level-g'&&picture.length>10000);
   if(i)assert(s.frame>proof[i-1].frame);
   fs.writeFileSync(path.join(dir,s.name+'.jpg'),Buffer.from(picture,'base64'));return s;
 });
 assert.equal(states[0].x,states.at(-1).x);
 fs.writeFileSync(path.join(dir,'threshold-proof.json'),JSON.stringify({passed:true,states,errors,http},null,2));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
