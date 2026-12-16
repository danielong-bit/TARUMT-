import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {MALINJA_ROUTE,MALINJA_START} from '../src/malinja-start.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const [input,out]=process.argv.slice(2);
await mkdir(out,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--no-zygote','--single-process']});
try{
const errors=[],network=[];
const p=await b.newPage({viewport:{width:900,height:600},offline:true,reducedMotion:'reduce'});
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>m.type()==='error'&&errors.push(m.text()));p.on('request',m=>/^https?:/.test(m.url())&&network.push(m.url()));
await p.goto(pathToFileURL(resolve(input)).href+'?qa=1&stills=1&fast=1&film=0');
await p.waitForFunction(()=>!!window.__campus,null,{timeout:150000});
const result=await p.evaluate(({route,start})=>{
 const q=window.__campus;
 function position(){const {x,y,z,yaw,pitch,supportId}=q.state();return {x,y,z,yaw,pitch,supportId};}
 const original=position(),walks=[];
 const ready=q.arrivals().filter(r=>['malinja-start','gate-1','gate-3','library'].includes(r.key)).map(a=>[a.key,a.ready]);
 for(const edition of ['present','after']){
  if(edition==='after')q.switchTimeline();
  const start=position();let steps=0,high=-Infinity,low=Infinity,worst=0;
  function walk(path){
   for(let i=1;i<path.length;i++){
    const A=path[i-1],B=path[i],n=Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/.115);
    for(let j=1;j<=n;j++){
     const a=position(),x=A[0]+(B[0]-A[0])*j/n,z=A[1]+(B[1]-A[1])*j/n;
     q.move(x-a.x,z-a.z);const b=position();
     if(Math.hypot(x-b.x,z-b.z)>.013||b.supportId!=='ground')throw Error(edition+' drift at '+[x,z]+' -> '+[b.x,b.z,b.y,b.supportId]);
     const grade=Math.abs(b.y-a.y)/Math.hypot(x-a.x,z-a.z);
     worst=Math.max(worst,grade);
     high=Math.max(high,b.y);low=Math.min(low,b.y);steps++;
    }
   }
  }
  walk(route);const atGate=position();walk([...route].reverse());walks.push({edition,steps,atGate,end:position(),climb:atGate.y-start.y,worst});
 }
 return {original,ready,walks};
},{route:MALINJA_ROUTE,start:MALINJA_START});
assert.deepEqual([result.original.x,result.original.z,result.original.yaw,result.original.pitch],[MALINJA_START.x,MALINJA_START.z,MALINJA_START.yaw,MALINJA_START.pitch]);
assert.equal(result.ready.length,4);
assert(result.ready.every(v=>v[1]));
assert(result.walks.every(w=>w.climb>3&&w.worst<.27&&w.steps>1000&&Math.hypot(w.end.x-MALINJA_START.x,w.end.z-MALINJA_START.z)<.003));
console.log(JSON.stringify(result,null,2));
for(const [name,x,z,yaw,pitch,era] of [['01-start',MALINJA_START.x,MALINJA_START.z,MALINJA_START.yaw,MALINJA_START.pitch,0],['02-walk',-130.9,155.15,-.995,-.03,0],['03-gate2',-94.39,136.21,-.66,.015,0],['04-after-start',MALINJA_START.x,MALINJA_START.z,MALINJA_START.yaw,MALINJA_START.pitch,1]]){
 const image=await p.evaluate(({x,z,yaw,pitch,era})=>{const q=window.__campus;q.lens(53.49);if(!q.teleport(x,z,'ground'))throw Error('Blocked shot');q.view(yaw,pitch);q.resized(900,600);if(q.state().target!==era)q.switchTimeline();q.step(30);return document.querySelector('#world canvas').toDataURL('image/jpeg',.92).split(',')[1];},{x,z,yaw,pitch,era});
 assert(image?.length>14000);
 await writeFile(resolve(out,name+'.jpg'),Buffer.from(image,'base64'));
}
assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
const sha=createHash('sha256').update(await readFile(input)).digest('hex');
await writeFile(resolve(out,'street-proof.json'),JSON.stringify({sha,passed:true,...result,errors,network},null,2));
}finally{await b.close();}
