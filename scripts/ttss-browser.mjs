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
const route=[...MALINJA_ROUTE,...gate.slice(1),...gate.slice(2,-1).reverse(),...TTSS_WALK.slice(1)];
const shots=[
 ['connection',-130.66,99.56,.966,.07,'ground'],
 ['facade',...ttssWorld(-.2,18.5),TTSS_ANGLE,.362,'ground'],
 ['stairs',...ttssWorld(0,10.23),TTSS_ANGLE,.084,'ground'],
 ['landing',...ttssWorld(0,5.28),TTSS_ANGLE,.093,'ttss-landing'],
 ['aftermath',...ttssWorld(0,10.23),TTSS_ANGLE,.084,'ground',1],
];
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--no-zygote','--single-process']});
try{
 const page=await browser.newPage({viewport:{width:720,height:432},reducedMotion:'reduce',offline:true});
 const errors=[],http=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('request',r=>{if(/^https?:/.test(r.url()))http.push(r.url())});
 await page.goto(pathToFileURL(resolve(input)).href+'?qa=1&stills=1&fast=1&film=0');
 await page.waitForFunction(()=>window.__campus,null,{timeout:155000});
 const result=await page.evaluate(({route,TTSS_THRESHOLD_ID})=>{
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
   const walkUp=walk(route),landing=pos();
   if(landing.supportId!==TTSS_THRESHOLD_ID)throw Error('Missed TTSS public threshold: '+JSON.stringify(landing));
   const walkBack=walk([...route].reverse()),returned=pos();
   runs.push({era,walkUp,walkBack,landing,returned});
  }
  return {initial,runs,map:q.arrivals().find(r=>r.key==='ttss')};
 },{route,TTSS_THRESHOLD_ID});
 console.log(JSON.stringify(result,null,2));
 assert.ok(result.map?.ready);
 const staircase=Array.from({length:TTSS_STEPS},(_,i)=>'ttss-step-'+(i+1));
 const threshold=Array.from({length:TTSS_SHORT.num},(_,i)=>'ttss-threshold-step-'+(i+1));
 for(const {walkUp,walkBack,landing,returned,era} of result.runs){
   const st=x=>x.supports.filter(id=>/^ttss-(?:threshold-)?step-/.test(id));
   assert.deepEqual(st(walkUp),[...staircase,...threshold]);
   assert.deepEqual(st(walkBack),[...staircase,...threshold].reverse());
   assert.ok(walkUp.supports.includes('citc-ground')&&walkBack.supports.includes('citc-ground'));
   assert.ok(Math.max(walkUp.maxRise,walkBack.maxRise)<.235);
   assert.ok(Math.hypot(returned.x-result.initial.x,returned.y-result.initial.y,returned.z-result.initial.z)<.006&&returned.blend===era);
   assert.equal(landing.supportId,TTSS_THRESHOLD_ID);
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
 await writeFile(resolve(folder,'ttss-desktop.json'),JSON.stringify({passed:true,qaSha:createHash('sha256').update(await readFile(input)).digest('hex'),errors,http,...result},null,2));
}finally{await browser.close();}
