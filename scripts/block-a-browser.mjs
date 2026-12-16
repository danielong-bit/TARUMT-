import {BLOCK_A_PATH} from '../src/block-a-walk.mjs';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {MALINJA_ROUTE} from '../src/malinja-start.mjs';
import {TTSS_WALK,TTSS_ANGLE,ttssWorld,TTSS_THRESHOLD_ID,TTSS_STEPS,TTSS_SHORT} from '../src/ttss-visit.mjs';
import {walks} from '../test/citc-routes.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const [input,folder]=process.argv.slice(2); await mkdir(folder,{recursive:true});
const gate=walks[0].points;
const viaTTSS=[...MALINJA_ROUTE,...gate.slice(1),...gate.slice(2,-1).reverse(),...TTSS_WALK.slice(1)];
const route=[...viaTTSS,...TTSS_WALK.slice(-4,-1).reverse(),...BLOCK_A_PATH];
const shots=[
 ['connection',-130.41,72.56,.68,.07,'ground'],
 ['wave',-127.25,59.4,0,.189,'ground'],
 ['portico',-127.25,53.93,0,.204,'ground'],
 ['aftermath',-127.25,59.4,0,.189,'ground',1],
];
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--no-zygote','--single-process']});
try{
 const page=await browser.newPage({viewport:{width:720,height:432},reducedMotion:'reduce',offline:true});
 const errors=[],http=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('request',r=>{if(/^https?:/.test(r.url()))http.push(r.url())});
 await page.goto(pathToFileURL(resolve(input)).href+'?qa=1&stills=1&fast=1&film=0');
 await page.waitForFunction(()=>window.__campus,null,{timeout:155000});
 const result=await page.evaluate(({route,TTSS_THRESHOLD_ID,ttssEnd})=>{
  const q=window.__campus;
  const pos=()=>{const {x,z,y,supportId,blend,target}=q.state();return {x,z,y,supportId,blend,target};};
  const initial=pos(),runs=[];
  function walk(points){
   let commands=0,maxRise=0;
   const supports=[pos().supportId];
   for(const [a,b] of points.slice(1)){
    const start=pos(),n=Math.ceil(Math.hypot(a-start.x,b-start.z)/.084);
    for(let j=1;j<=n;j++){
     const prev=pos(),x=start.x+(a-start.x)*j/n,z=start.z+(b-start.z)*j/n;
     q.move(x-prev.x,z-prev.z);const p=pos();
     if(Math.hypot(p.x-x,p.z-z)>.0035)throw Error('Blocked physical walk at '+[x,z]+': '+JSON.stringify(p));
     if(supports.at(-1)!==p.supportId)supports.push(p.supportId);
     maxRise=Math.max(maxRise,Math.abs(p.y-prev.y));commands++;
    }
   }
   return {supports,commands,maxRise};
  }
  for(const era of [0,1]){
   if(pos().target!==era)q.switchTimeline();
   // Avoid a high-resolution draw purely to establish the timeline.
   q.resized(128,76);q.step(32);
   if(Math.abs(pos().blend-era)>.005)throw Error('Timeline failed to land');
   const walkTTSS=walk(route.slice(0,ttssEnd)),landing=pos();
   if(landing.supportId!==TTSS_THRESHOLD_ID)throw Error('Missed TTSS public threshold: '+JSON.stringify(landing));
   const toBlockA=walk(route.slice(ttssEnd-1)),endpoint=pos();
   if(endpoint.supportId!=='ground'||Math.hypot(endpoint.x+127.25,endpoint.z-47.58)>.004)throw Error('Missed Block A porch');
   const walkBackToTTSS=walk([...route.slice(ttssEnd-1)].reverse());
   const walkBack=walk([...route.slice(0,ttssEnd)].reverse()),returned=pos();
   runs.push({era,walkTTSS,walkBack,landing,returned,toBlockA,walkBackToTTSS,endpoint});
  }
  return {initial,runs,map:q.arrivals().filter(r=>['ttss','block-a','citc-atrium'].includes(r.key))};
 },{route,TTSS_THRESHOLD_ID,ttssEnd:viaTTSS.length});
 console.log(JSON.stringify(result,null,2));
 assert.equal(result.map.length,3);assert.ok(result.map.every(item=>item.ready));
 const staircase=Array.from({length:TTSS_STEPS},(_,i)=>'ttss-step-'+(i+1));
 const threshold=Array.from({length:TTSS_SHORT.num},(_,i)=>'ttss-threshold-step-'+(i+1));
 for(const {walkTTSS,walkBack,landing,returned,era,toBlockA,walkBackToTTSS,endpoint} of result.runs){
   const st=x=>x.supports.filter(id=>/^ttss-(?:threshold-)?step-/.test(id));
   assert.deepEqual(st(walkTTSS),[...staircase,...threshold]);
   assert.deepEqual(st(walkBack),[...staircase,...threshold].reverse());
   assert.ok(walkTTSS.supports.includes('citc-ground')&&walkBack.supports.includes('citc-ground'));
   assert.ok(Math.max(walkTTSS.maxRise,walkBack.maxRise)<.235);
   assert.ok(Math.hypot(returned.x-result.initial.x,returned.y-result.initial.y,returned.z-result.initial.z)<.006&&returned.blend===era);
   assert.equal(landing.supportId,TTSS_THRESHOLD_ID);
   assert.deepEqual(st(toBlockA),[...staircase,...threshold].reverse());
   assert.deepEqual(st(walkBackToTTSS),[...staircase,...threshold]);
   assert(Math.max(toBlockA.maxRise,walkBackToTTSS.maxRise)<.235);
   assert.equal(endpoint.supportId,'ground');
 }
 for(const [name,x,z,yaw,pitch,id,era=0] of shots){
  const snap=await page.evaluate(({x,z,yaw,pitch,id,era})=>{
   const q=window.__campus;
   if(!q.teleport(x,z,id))throw Error('Blocked sightline '+[x,z,id]);
   q.view(yaw,pitch);q.lens(58);q.resized(720,432);
   if(q.state().target!==era)q.switchTimeline();
   q.step(32);
   const {blend,supportId}=q.state();
   return {blend,supportId,picture:document.querySelector('#world canvas').toDataURL('image/jpeg',.91).split(',')[1]};
  },{x,z,yaw,pitch,id,era});
  assert.equal(snap.supportId,id);assert.equal(snap.blend,era);assert.ok(snap.picture.length>16000);
  await writeFile(resolve(folder,name+'.jpg'),Buffer.from(snap.picture,'base64'));console.log('Rendered '+name);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(http,[]);
 await writeFile(resolve(folder,'block-a-desktop.json'),JSON.stringify({passed:true,qaSha:createHash('sha256').update(await readFile(input)).digest('hex'),errors,http,...result},null,2));
}finally{await browser.close();}
