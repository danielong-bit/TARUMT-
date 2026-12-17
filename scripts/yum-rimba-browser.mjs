// Desktop-only, using the offline QA build. Run in the game folder:
// node scripts/yum-rimba-browser.mjs path/to/qa.html proof-dir
// Main trip uses the Gate 1 button, then only collision moves. G-map travel,
// W key and Return are checked separately *after* the uninterrupted trip.
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {legs,westSteps,gallerySteps} from '../test/yum-rimba-walk.mjs';
import {YUM_RIMBA_VIEW as view} from '../src/yum-rimba-route.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const [input,folder]=process.argv.slice(2); await mkdir(folder,{recursive:true});
const hash=async()=>createHash('sha256').update(await readFile(input)).digest('hex');
const qaSha=await hash();
const options={
  shots:process.env.SHOTS??'yum,flight,cross,turn,link,entry,apron,east,apron-after',
  width:Number(process.env.WIDTH)||1080,height:Number(process.env.HEIGHT)||648
};
const poses={
 gate:[1.57,-.16,66], shops:[1.72,-.05,65], yum:[Math.PI/2,-.11,69], flight:[-Math.PI/2,.056,69],
 tile:[1.455,-.035,68],cross:[Math.PI/2,.013,68],court:[1.77,.04,72],turn:[3.015,-.045,70],
 link:[1.048,.045,76],entry:[.624,.095,72],apron:[-.214,.053,69],east:[2.67,-.36,74],
 gallery:[-2.87,-.313,74],'back-entry':[-1.55,-.055,70],'back-link':[.022,-.073,66],
 'back-tile':[3.015,-.03,68],'back-flight':[-1.57,.015,68]
};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--no-zygote','--single-process']});
try{
 const page=await browser.newPage({viewport:{width:options.width,height:options.height},reducedMotion:'reduce',offline:true});
 const errors=[],http=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());else if(m.text().startsWith('walk:'))console.log(m.text());});
 page.on('request',r=>{if(/^https?:/.test(r.url()))http.push(r.url())});
 await page.exposeFunction('saveCampusFrame',async(name,picture)=>{
  const data=Buffer.from(picture,'base64');assert.ok(data.length>4000);
  await writeFile(resolve(folder,name+'.jpg'),data);
 });
 await page.goto(pathToFileURL(resolve(input)).href+'?qa=1&stills=1&fast=1&film=0');
 await page.waitForFunction(()=>window.__campus,null,{timeout:155000});
 await page.getByRole('button',{name:/^Enter Gate 1/}).click();
 const result=await page.evaluate(async({legs,options,poses})=>{
  const q=window.__campus;
  const pos=()=>{const {x,z,y,supportId,blend,target}=q.state();return {x,z,y,supportId,blend,target};};
  const initial=pos(),runs=[],frames=[];
  if(!q.state().started||q.state().paused)throw Error('Gate 1 did not start');
  function walk(label,points){
   let commands=0,maxRise=0,length=0,up=0,down=0;
   const supports=[pos().supportId],changes=[];
   if(Math.hypot(points[0][0]-pos().x,points[0][1]-pos().z)>.005)throw Error('Disconnected '+label+' '+JSON.stringify({points,pos:pos()}));
   for(const [a,b] of points.slice(1)){
    const start=pos(),segment=Math.hypot(a-start.x,b-start.z),n=Math.ceil(segment/.074);
    length+=segment;
    for(let j=1;j<=n;j++){
     const prev=pos(),x=start.x+(a-start.x)*j/n,z=start.z+(b-start.z)*j/n;
     q.move(x-prev.x,z-prev.z);const p=pos();
     if(Math.hypot(p.x-x,p.z-z)>.0001)throw Error('Blocked '+label+' at '+[x,z]+': '+JSON.stringify(p));
     const rise=p.y-prev.y;up+=Math.max(0,rise);down+=Math.max(0,-rise);
     if(supports.at(-1)!==p.supportId){supports.push(p.supportId);changes.push([x,z,p.y,rise])}
     maxRise=Math.max(maxRise,Math.abs(rise));commands++;
    }
   }
   if(maxRise>.2351)throw Error('Abrupt step '+label+' '+maxRise);
   return {label,supports,changes,commands,length,maxRise,up,down,arrival:pos()};
  }
  async function frame(label,angle,pitch,fov){
   const name=label+(pos().target?'-after':'');
   if(options.shots!=='all'&&!options.shots.split(',').includes(name))return;
   q.view(angle,pitch);q.lens(fov);q.resized(options.width,options.height);q.step(32);
   const s=q.state();if(Math.abs(s.target-s.blend)>.005||Math.abs(s.eyeY-s.y-1.68)>.006)throw Error('Wrong view '+name+': '+[s.target,s.blend,s.eyeY,s.y]);
   await window.saveCampusFrame(name,document.querySelector('#world canvas').toDataURL('image/jpeg',.93).split(',')[1]);
   frames.push({name,...pos(),yaw:s.yaw,pitch:s.pitch,eye:s.eyeY-s.y,fov});console.log('walk: saved '+name);
  }
  for(const era of [0,1]){
   if(pos().target!==era)q.switchTimeline();
   q.resized(128,76);q.step(32);
   if(Math.abs(pos().blend-era)>.005)throw Error('Timeline failed to land');
   const route=[];
   for(const reverse of [false,true]){
    const list=Object.entries(legs);
    if(reverse)list.reverse();
    for(const [label,pts] of list){
     const key=reverse?'back-'+label:label;
     route.push(walk(key,reverse?[...pts].reverse():pts));
     if(poses[key])await frame(key,...poses[key]);
    }
   }
   const returned=pos(),commands=route.reduce((a,b)=>a+b.commands,0);
   runs.push({era,route,commands,returned});
   console.log('walk: completed '+era+' '+commands+' physical moves');
  }
  q.resized(128,76);
  return {initial,runs,frames,map:q.arrivals().filter(r=>['Yum Yum','Block C','The Rimba','Gate 1'].includes(r.site))};
 },{legs,options,poses});
 for(const key of ['gate-1','yum-yum','yum-crossing','rimba','block-c'])assert(result.map.some(item=>item.key===key&&item.ready),'Missing map landing '+key);
 for(const {route,returned,era} of result.runs){
  const leg=label=>route.find(e=>e.label===label);
  assert.ok(Math.hypot(returned.x-result.initial.x,returned.y-result.initial.y,returned.z-result.initial.z)<.0001&&returned.blend===era);
  assert(leg('shops').supports.includes('yum-front-slope'));
  assert(leg('shops').supports.includes('yum-foyer'));
  assert(leg('shops').arrival.supportId==='yum-hall');
  assert(leg('yum').arrival.supportId===view.supportId);
  assert(leg('yum').arrival.y>leg('apron').arrival.y,'Yum Yum must be above Rimba');
  assert(leg('flight').up<.001&&leg('back-flight').down<.001);
  assert.deepEqual(leg('flight').supports.filter(id=>/^yum-west-\d\d$/.test(id)),westSteps);
  assert(leg('flight').supports.includes('yum-west-landing'));
  assert.deepEqual(leg('back-flight').supports,[...leg('flight').supports].reverse());
  assert.deepEqual(leg('court').supports,['ground']);
  assert(leg('apron').arrival.supportId==='ground');
  const entered=route.slice(0,route.findIndex(r=>r.label==='apron')+1).flatMap(r=>r.supports);
  assert(!entered.includes('rimba-gallery'),'Gallery belongs only to the optional loop');
  const expected=['yum-rimba-ramp','yum-rimba-landing','yum-rimba-step-1','yum-rimba-step-2'];
  const sideIds=keys=>Array.from(new Set(keys.flatMap(k=>leg(k).supports.filter(id=>id.startsWith('yum-rimba-')))));
  const side=['turn','link','entry','apron'];
  assert.deepEqual(sideIds(side),expected);
  assert.deepEqual(sideIds([...side].reverse().map(k=>'back-'+k)),[...expected].reverse());
  for(const dir of ['east','west']){
    const expected=['ground',...gallerySteps(dir),'rimba-gallery'];
    const forward=dir==='east'?expected:[...expected].reverse();
    assert.deepEqual(leg(dir).supports,forward);
    assert.deepEqual(leg('back-'+dir).supports,[...forward].reverse());
  }
 }
 const key=result.map.find(r=>r.key==='yum-rimba'&&Math.hypot(r.x-view.p[0],r.z-view.p[1])<.0001&&r.ready&&r.supportId===view.supportId)?.key;
 assert(key,'Missing high walk stop');
 const read=()=>page.evaluate(()=>{const {x,y,z,yaw,pitch,supportId,paused}=window.__campus.state();return {x,y,z,yaw,pitch,supportId,paused}});
 const before=await read();
 await page.keyboard.press('g');await page.locator('#guide-dialog[open]').waitFor();
 await page.locator('[data-guide-travel="'+key+'"]').click();
 const stop=await read();
 assert(!stop.paused&&stop.supportId===view.supportId&&Math.hypot(stop.x-view.p[0],stop.z-view.p[1])<.00001);
 assert(Math.abs(stop.yaw-view.yaw)<.001);
 await page.keyboard.down('w');await page.evaluate(()=>window.__campus.step(50));await page.keyboard.up('w');
 const forward=await read();assert(forward.x<stop.x-.13&&Math.abs(stop.z-forward.z)<.01,'W did not walk west');
 await page.keyboard.press('g');await page.locator('#guide-dialog[open]').waitFor();
 await page.locator('[data-guide-return]').click();
 const back=await read();
 assert.deepEqual(back,before);
 assert.deepEqual(errors,[]);assert.deepEqual(http,[]);
 assert.equal(qaSha,await hash(),'QA build changed during verification');
 const proof={passed:true,renderer:'Headless desktop Chromium, WebGL via SwiftShader; instrumented offline HTML. Gate 1 click, collision increments; separate G, W, return test.',qaSha,errors,http,legs,...result,guide:{key,before,stop,forward,back}};
 await writeFile(resolve(folder,'yum-rimba-desktop.json'),JSON.stringify(proof,null,2));
 console.log('walk: verified; '+proof.qaSha+' ready: '+result.map.map(m=>m.key));
}finally{await browser.close();}

