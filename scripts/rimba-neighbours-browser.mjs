// Offline desktop WebGL verification of both the original A–B gap and the
// continued west entrance / Rimba stairs / C labs / DK2 walk. This tests navigation, not real distances.
// From the game folder: node scripts/rimba-neighbours-browser.mjs path/to/qa.html output-dir [source-root]
// The first parameter must be a packed build produced with TAR_QA=1.
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const [input,folder,source='.']=process.argv.slice(2); await mkdir(folder,{recursive:true});
const mod=name=>import(pathToFileURL(resolve(source,name)));
const {BLOCK_A_PATH}=await mod('src/block-a-walk.mjs');
const {MALINJA_ROUTE}=await mod('src/malinja-start.mjs');
const {TTSS_WALK,TTSS_THRESHOLD_ID,TTSS_STEPS,TTSS_SHORT}=await mod('src/ttss-visit.mjs');
const {walks}=await mod('test/citc-routes.mjs');
const gap=JSON.parse(await readFile(resolve(source,'test/arrival-routes.json'))).walks.find(r=>r.id==='arrival-ab-link').points;
const gate=walks[0].points;
const viaTTSS=[...MALINJA_ROUTE,...gate.slice(1),...gate.slice(2,-1).reverse(),...TTSS_WALK.slice(1)];
const towardA=[viaTTSS.at(-1),...TTSS_WALK.slice(-4,-1).reverse(),...BLOCK_A_PATH];
const qaSha=createHash('sha256').update(await readFile(input)).digest('hex');
const {BLOCK_AB_LINK,BLOCK_B_PORCH,BLOCK_B_TO_RIMBA}=await mod('src/block-b-walk.mjs');
const crossing=[BLOCK_A_PATH.at(-1),BLOCK_A_PATH.at(-2),BLOCK_AB_LINK[0]];
assert.deepEqual(BLOCK_AB_LINK.at(-1),BLOCK_B_PORCH[0]);assert.deepEqual(BLOCK_B_TO_RIMBA[0],BLOCK_B_PORCH[0]);
const approach=[...crossing,...BLOCK_AB_LINK.slice(1,-1)],fork=approach.at(-1);
const eastGap=[fork,...gap.slice(3)];
const entry=[fork,...BLOCK_B_PORCH];
const rimba=[BLOCK_B_PORCH.at(-1),...BLOCK_B_TO_RIMBA];
// The same q.move collision path as the original regression, no still(),
// map travel, direct actor position writes or teleport between checkpoints.
const {RIMBA_EAST_PATH:toC,BLOCK_C_VIEW}=await mod('src/rimba-east-link.mjs');
const {RIMBA_DK_PATH:toDK,DK_WALK_VIEW}=await mod('src/rimba-west-link.mjs');
const teaching=JSON.parse(await readFile(resolve(source,'test/teaching-walks.json'))).walks;
const room=id=>teaching.find(r=>r.id===id).points;
const c4=room('c004'),c5=room('c005'),c2=room('c002');
const labs=[toC.at(-1),...c4.slice(1,5),...c5.slice(1,4).reverse(),...c2.slice(2,5),toC.at(-1)];
const stairs=[[-113.10,11.9],[-113,9],[-113,4.20],[-108.87,4.20],[-108.87,9],[-108.87,11.9],[-113.10,11.9]];
const junction=[rimba.at(-1),stairs[0],toDK[1],toDK[2],toC[0]];
const west=[toC[0],...toDK.slice(3),...room('dk-representative').slice(0,3)];
const legs={viaTTSS,towardA,approach,eastGap,entry,rimba,stairs,junction,toC,labs,west};
const options={shots:process.env.SHOTS??'gallery,c-approach,c-court,west-canopy,dk2-lecture',width:Number(process.env.WIDTH)||1080,height:Number(process.env.HEIGHT)||648};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--no-zygote','--single-process']});
try{
 const page=await browser.newPage({viewport:{width:options.width,height:options.height},reducedMotion:'reduce',offline:true});
 const errors=[],http=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());else if(m.text().startsWith('walk:'))console.log(m.text());});page.on('request',r=>{if(/^https?:/.test(r.url()))http.push(r.url())});
 await page.exposeFunction('saveCampusFrame',async(name,picture)=>{
  const data=Buffer.from(picture,'base64');assert.ok(data.length>4000);
  await writeFile(resolve(folder,name+'.jpg'),data);
 });
 await page.goto(pathToFileURL(resolve(input)).href+'?qa=1&stills=1&fast=1&film=0');
 await page.waitForFunction(()=>window.__campus,null,{timeout:155000});
 const result=await page.evaluate(async({legs,options,TTSS_THRESHOLD_ID})=>{
  const q=window.__campus;
  const pos=()=>{const {x,z,y,supportId,blend,target}=q.state();return {x,z,y,supportId,blend,target};};
  const initial=pos(),runs=[],frames=[];
  const reverse=xs=>[...xs].reverse();
  function walk(label,points){
   let commands=0,maxRise=0,length=0,up=0,down=0;
   const supports=[pos().supportId],rimbaSteps=[];
   if(Math.hypot(points[0][0]-pos().x,points[0][1]-pos().z)>.005)throw Error('Disconnected '+label+' '+JSON.stringify({points,pos:pos()}));
   for(const [a,b] of points.slice(1)){
    const start=pos(),segment=Math.hypot(a-start.x,b-start.z),n=Math.ceil(segment/.084);
    length+=segment;
    for(let j=1;j<=n;j++){
     const prev=pos(),x=start.x+(a-start.x)*j/n,z=start.z+(b-start.z)*j/n;
     q.move(x-prev.x,z-prev.z);const p=pos();
     if(Math.hypot(p.x-x,p.z-z)>.0035)throw Error('Blocked '+label+' at '+[x,z]+': '+JSON.stringify(p));
     if(supports.at(-1)!==p.supportId)supports.push(p.supportId);
     const rise=p.y-prev.y;up+=Math.max(0,rise);down+=Math.max(0,-rise);
     if(p.supportId!==prev.supportId && (p.supportId==='rimba-tread-middle'||prev.supportId==='rimba-tread-middle'))rimbaSteps.push(rise);
     maxRise=Math.max(maxRise,Math.abs(rise));commands++;
    }
   }
   if(maxRise>.235)throw Error('Abrupt step '+label+' '+maxRise);
   return {label,supports,commands,length,maxRise,up,down,rimbaSteps,arrival:pos()};
  }
  async function frame(label,angle,pitch,fov=58){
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
   const route=[],add=(label,points)=>route.push(walk(label,points));
   add('ttss',legs.viaTTSS);
   if(pos().supportId!==TTSS_THRESHOLD_ID)throw Error('Missed TTSS threshold');
   add('block-a',legs.towardA);
   add('side-turn',legs.approach.slice(0,-2));
   await frame('side-turn',-.071,.084);
   add('shade',legs.approach.slice(-3,-1));
   await frame('approach',-1.178,.124,56);
   add('fork',legs.approach.slice(-2));
   await frame('fork',-.292,.049,64);
   await frame('east',-Math.PI/2,0,62);
   add('east-gap',legs.eastGap);
   add('east-back',reverse(legs.eastGap));
   add('entrance',legs.entry.slice(0,2));
   await frame('entrance',-1.572,-.026,75);
   add('door',legs.entry.slice(1));
   add('out',legs.rimba.slice(0,2));
   await frame('west-walk',-.031,.059,63);
   add('bend',legs.rimba.slice(1,3));
   await frame('bend',.043,.019,63);
   add('upper',legs.rimba.slice(2,4));
   await frame('garden',-.671,.083,65);
   add('step-start',legs.rimba.slice(3,-1));
   await frame('steps',.019,-.166,69);
   add('rimba',legs.rimba.slice(-2));
   await frame('rimba',.029,.086,64);
   await frame('reverse',3.052,.18,60);
   add('aisle',legs.junction.slice(0,2));
   add('west-up',legs.stairs.slice(0,3));
   add('gallery',legs.stairs.slice(2,4));
   await frame('gallery',2.73,-.394,72);
   add('east-down',legs.stairs.slice(3));
   add('east-up',reverse(legs.stairs.slice(3)));
   add('gallery-back',reverse(legs.stairs.slice(2,4)));
   add('west-down',reverse(legs.stairs.slice(0,3)));
   add('crossing',legs.junction.slice(1,3));
   await frame('west-canopy',.063,.051,63);
   add('junction',legs.junction.slice(2));
   add('c-link',legs.toC.slice(0,-2));
   await frame('c-approach',-1.465,.053,61);
   add('c-door',legs.toC.slice(-3,-1));
   await frame('c-door',-1.578,.048,64);
   add('c-court',legs.toC.slice(-2));
   await frame('c-court',-2.245,.036,68);
   add('c004',legs.labs.slice(0,5));
   add('c005',legs.labs.slice(4,8));
   add('c002',legs.labs.slice(7));
   add('labs-back',reverse(legs.labs));
   add('c-back',reverse(legs.toC));
   add('dk-bend',legs.west.slice(0,4));
   await frame('dk-bend',1.22,.056,65);
   add('dk-walk',legs.west.slice(3,-4));
   await frame('dk-walk',1.52,.057,64);
   add('dk2-front',legs.west.slice(-5,-1));
   add('dk2-up',legs.west.slice(-2));
   await frame('dk2-lecture',-1.57,-.161,71);
   add('dk2-down',reverse(legs.west.slice(-2)));
   add('dk-back',reverse(legs.west.slice(0,-1)));
   add('court-back',reverse(legs.junction));
   add('rimba-back',reverse(legs.rimba));
   add('walk-back',reverse(legs.entry));
   add('return-a',reverse(legs.approach));
   add('return-ttss',reverse(legs.towardA));
   add('return-start',reverse(legs.viaTTSS));
   const returned=pos(),commands=route.reduce((a,b)=>a+b.commands,0);
   runs.push({era,route,commands,returned});
   console.log('walk: completed '+era+' '+commands+' physical moves');
  }
  return {initial,runs,frames,map:q.arrivals().filter(r=>['ttss','block-a','block-b','citc-atrium','rimba','block-c','dk-walk','dk2'].includes(r.key))};
 },{legs,options,TTSS_THRESHOLD_ID});
 const required=['ttss','block-a','block-b','citc-atrium','rimba','block-c','dk-walk','dk2'];
 for(const key of required)assert(result.map.some(item=>item.key===key&&item.ready),'Missing map landing '+key);
 const staircase=Array.from({length:TTSS_STEPS},(_,i)=>'ttss-step-'+(i+1));
 const threshold=Array.from({length:TTSS_SHORT.num},(_,i)=>'ttss-threshold-step-'+(i+1));
 for(const {route,returned,era} of result.runs){
   const leg=label=>route.find(e=>e.label===label);
   const st=label=>leg(label).supports.filter(id=>/^ttss-(?:threshold-)?step-/.test(id));
   assert.deepEqual(st('ttss'),[...staircase,...threshold]);
   assert.deepEqual(st('block-a'),[...staircase,...threshold].reverse());
   assert.deepEqual(st('return-start'),[...staircase,...threshold].reverse());
   assert.deepEqual(st('return-ttss'),[...staircase,...threshold]);
   assert.ok(leg('ttss').supports.includes('citc-ground')&&leg('return-start').supports.includes('citc-ground'));
   assert.ok(Math.hypot(returned.x-result.initial.x,returned.y-result.initial.y,returned.z-result.initial.z)<.006&&returned.blend===era);
   assert.equal(leg('door').arrival.supportId,'ground');
   assert.equal(leg('rimba').arrival.supportId,'ground');
   for(const key of ['rimba','rimba-back'])assert.ok(leg(key).supports.includes('rimba-tread-middle'),'Rimba steps not used');
   for(const side of ['west','east']){
     const up=leg(side+'-up'),down=leg(side+'-down');
     const expected=['ground',...Array.from({length:14},(_,i)=>'rimba-'+side+'-'+(i+1)),'rimba-gallery'];
     assert.deepEqual(up.supports,expected);
     assert.deepEqual(down.supports,[...expected].reverse());
     assert.ok(Math.abs(up.up-2.184)<.002&&Math.abs(down.down-2.184)<.002,'Gallery height drifted');
     assert.ok(up.down<.002&&down.up<.002,'Aisle went back up/down without turning');
   }
   for(const id of ['gallery','gallery-back'])assert.deepEqual(leg(id).supports,['rimba-gallery']);
   for(const [id,label,view] of [['block-c','c-door',BLOCK_C_VIEW],['dk-walk','dk-walk',DK_WALK_VIEW]]){
     const map=result.map.find(m=>m.key===id),p=leg(label).arrival;
     assert.deepEqual([map.x,map.z],[...view.p]);
     assert.ok(Math.hypot(p.x-map.x,p.z-map.z)<.005&&p.supportId===map.supportId,'Map/approach mismatch '+id);
   }
   const dkSteps=['dk2-front',...Array.from({length:6},(_,i)=>'dk2-step-'+(i+1)),'dk2-landing'];
   assert.deepEqual(leg('dk2-up').supports,dkSteps);
   assert.deepEqual(leg('dk2-down').supports,[...dkSteps].reverse());
   // Isolate the actual contact changes: a small uphill bevel from
   // the gravel is part of the approach, not a third step.
   for(const [key,rises] of [['rimba',[.12,.13]],['rimba-back',[-.13,-.12]]]){
     const steps=leg(key).rimbaSteps;
     assert.ok(steps.length===2&&steps.every((rise,i)=>Math.abs(rise-rises[i])<.003),'Unexpected Rimba steps '+key+' '+steps);
   }
 }
 assert.deepEqual(errors,[]);assert.deepEqual(http,[]);
 assert.equal(qaSha,createHash('sha256').update(await readFile(input)).digest('hex'),'QA build changed during verification');
 const proof={passed:true,renderer:'Headless desktop Chromium, WebGL via SwiftShader; instrumented offline HTML; collision increments, not physical keystrokes',qaSha,errors,http,legs,...result};
 await writeFile(resolve(folder,'rimba-neighbours-desktop.json'),JSON.stringify(proof,null,2));
 console.log('walk: verified; '+proof.qaSha+' ready: '+result.map.map(m=>m.key));
}finally{await browser.close();}
