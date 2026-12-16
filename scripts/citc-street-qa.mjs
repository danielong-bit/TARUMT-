import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {MALINJA_START,MALINJA_ROUTE} from '../src/malinja-start.mjs';
import {walks,views} from '../test/citc-routes.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const [gate,aisle,south,north,sCluster,nCluster,left,right,stairs,loop,front,sTraining,nTraining]=walks.map(x=>x.points);
const rev=x=>[...x].reverse();
const route=[...MALINJA_ROUTE,...gate.slice(1),...south.slice(1,4),...sCluster,...south.slice(4),...left,...rev(left).slice(1),...right.slice(1),...rev(right).slice(1),...rev(aisle).slice(1),...north.slice(1,4),...nCluster,...rev(nCluster).slice(1),...north.slice(4),...rev(aisle),...rev(gate).slice(1,3),...stairs.slice(1),loop[1],...sTraining,loop[2],...front.slice(1),front[1],loop[3],...nTraining,...rev(nTraining).slice(1),...loop.slice(4),...rev(stairs).slice(1),...rev(gate).slice(3,-1),...rev(MALINJA_ROUTE)];
const [file,dir]=process.argv.slice(2);
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--no-zygote','--single-process']});
try{
const page=await browser.newPage({viewport:{width:840,height:500},offline:true,reducedMotion:'reduce'});
const errors=[],http=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('request',r=>{if(/^https?:/.test(r.url()))http.push(r.url());});
await page.goto(pathToFileURL(resolve(file)).href+'?qa=1&fast=1&stills=1&film=0');
await page.waitForFunction(()=>!!window.__campus,null,{timeout:160000});
const proof=await page.evaluate(({route,defaults})=>{
 const q=window.__campus;
 function state(){const {x,y,z,supportId,target,pitch,yaw}=q.state();return {x,y,z,supportId,target,pitch,yaw};}
 const start=state(),runs=[];
 if(Math.hypot(start.x-defaults.x,start.z-defaults.z)>.001)throw Error('Wrong spawn');
 for(const target of [0,1]){
  if(state().target!==target)q.switchTimeline();
  const upward=[],downward=[],seen=new Set();let previous=state(),movement=0,maxRise=0,visitedUpper=false;
  for(const [i,[x,z]] of route.slice(1).entries()){
   const a=state(),n=Math.ceil(Math.hypot(x-a.x,z-a.z)/.089);
   for(let k=1;k<=n;k++){
    const X=a.x+(x-a.x)*k/n,Z=a.z+(z-a.z)*k/n;
    q.move(X-previous.x,Z-previous.z);const b=state();
    if(Math.hypot(X-b.x,Z-b.z)>.004)throw Error('Drift on '+target+' point '+(i+1)+' at '+[X,Z]+' => '+JSON.stringify(b));
    maxRise=Math.max(maxRise,Math.abs(b.y-previous.y));
    if(b.supportId==='citc-east-gallery')visitedUpper=true;
    if(previous.supportId!==b.supportId&&b.supportId.startsWith('citc-step-'))(visitedUpper?downward:upward).push(b.supportId);
    seen.add(b.supportId);previous=b;movement++;
   }
  }
  runs.push({target,movement,maxRise,upward,downward,seen:[...seen],returned:state()});
 }
 return {start,runs,arrivals:q.arrivals().filter(p=>['citc-atrium','citc-gallery','malinja-start'].includes(p.key)).map(x=>[x.key,x.ready])};
},{route,defaults:MALINJA_START});
console.log(JSON.stringify(proof.runs,null,2));
const treads=Array.from({length:20},(_,i)=>'citc-step-'+String(i+1).padStart(2,'0'));
assert.equal(proof.arrivals.length,3);assert(proof.arrivals.every(a=>a[1]));
for(const run of proof.runs){
 assert(run.movement>6500&&run.maxRise<.235);
 assert.deepEqual(run.upward,treads);
 assert.deepEqual(run.downward,[...treads].reverse());
 assert(run.seen.includes('citc-half-landing')&&run.seen.includes('citc-ground')&&run.seen.includes('citc-east-gallery'));
 assert(Math.hypot(run.returned.x-proof.start.x,run.returned.y-proof.start.y,run.returned.z-proof.start.z)<.006);
}
console.log(proof.runs.map(x=>[x.target,x.movement,x.upward.length,x.downward.length]));
const poses=[
 {name:'road',x:-138.8,z:161.02,id:'ground',yaw:-1.21,pitch:-.045},
 {name:'gate2',x:-96.55,z:138.88,id:'ground',yaw:-.75,pitch:.045},
 ...views.filter(v=>['entry','atrium','upper','openLab'].includes(v.name)),
 {...views.find(v=>v.name==='upper'),name:'upper-after',era:1}
];
const selected=process.env.CITC_STREET_VIEWS?.split(',');
for(const v of poses.filter(v=>!selected||selected.includes(v.name))){
 const snap=await page.evaluate(v=>{
   const q=window.__campus;
   if(!q.teleport(v.x,v.z,v.id))throw Error('Could not place: '+v.name);
   q.view(v.yaw,v.pitch);q.lens(59);q.resized(840,500);
   if(q.state().target!==(v.era||0))q.switchTimeline();
   q.step(32);
   const {blend,x,z,supportId}=q.state();
   return {blend,x,z,supportId,bytes:document.querySelector('#world canvas').toDataURL('image/jpeg',.92).split(',')[1]};
 },v);
 assert(snap.bytes.length>24000&&Math.abs(snap.blend-(v.era||0))<.015);
 await writeFile(resolve(dir,v.name+'.jpg'),Buffer.from(snap.bytes,'base64'));console.log('Rendered '+v.name);
}
assert.deepEqual(errors,[]);assert.deepEqual(http,[]);
await writeFile(resolve(dir,'citc-street-proof.json'),JSON.stringify({sha:createHash('sha256').update(await readFile(file)).digest('hex'),passed:true,...proof,errors,http},null,2));
}finally{await browser.close();}
