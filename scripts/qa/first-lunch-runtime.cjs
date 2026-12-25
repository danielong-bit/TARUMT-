// First Lunch: actual packed 3D world, local adult fictional persona, real guide
// and dialogue controls. QA staging only places the player on collision-proven
// supports within ordinary conversation range; it never advances story/state.
// Never publish the QA pack. Offline Chromium. Optional STORY_SHOT=1.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const file=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]||'/tmp/first-lunch-runtime');
const viewport={width:640,height:480},errors=[],report={file:path.basename(file),viewport,errors,checks:[]};
const STORY_KEY='tarumt.story.first-lunch.v1';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport,hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  await page.context().setOffline(true);page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(180000);
  const url=pathToFileURL(file).href+'?qa=1&stills=1&fast=1&lite=1&autostart=1&look=original';
  const ready=async()=>{await page.waitForFunction(()=>window.__campus?.state&&window.__campus.state().campusLife.model==='ready',null,{timeout:240000});await page.evaluate(()=>{window.__campus.freeze(true);window.__campus.step(16);});};
  const snapshot=()=>page.evaluate(key=>{const s=window.__campus.state(),p=document.querySelector('.student-dialogue-prompt'),panel=document.querySelector('.student-dialogue-panel');return {
   player:{x:s.x,y:s.y,z:s.z,support:s.supportId,paused:s.paused},story:s.campusStory,actor:s.campusLife.visibleActors.find(a=>a.storyId==='yuqing')||null,
   socialTargetId:s.campusLife.socialTargetId,talkingId:s.campusLife.talkingId,dialogue:s.studentDialogue.open,dialogueName:s.studentDialogue.current?.storyId,
   prompt:p&&!p.hidden?p.textContent:null,panel:panel&&!panel.hidden?{name:panel.querySelector('.student-dialogue-name').textContent,line:panel.querySelector('.student-dialogue-line').textContent,choices:[...panel.querySelectorAll('.student-dialogue-choice')].filter(b=>!b.hidden).map(b=>b.textContent)}:null,
   target:s.target,blend:s.blend,hud:!document.querySelector('#campus-story-hud').hidden,stored:JSON.parse(localStorage.getItem(key)||'null')};},STORY_KEY);
  const checkpoint=async(name,check)=>{const s=await snapshot();check(s);report.checks.push({name,state:s});console.log('PASS',name);return s;};
  const step=async(n=1)=>page.evaluate(n=>{const q=window.__campus;for(let i=0;i<n;i++)q.step(55);},n);
  const click=async(sel)=>page.locator(sel).click();
  const choose=async(re)=>{await page.locator('.student-dialogue-choice:visible').filter({hasText:re}).click();};
  const guide=async(key)=>{
   const node=await page.evaluate(key=>window.__campus.arrivals().find(a=>a.key===key),key);assert(node?.ready,'Guide not ready: '+key);
   await click('#oa-guide');await click('#guide-dialog .atlas-index');const target=page.locator('[data-guide-travel="'+key+'"]');await target.scrollIntoViewIfNeeded();await target.click();await step();
   const s=await snapshot();assert(!s.player.paused&&Math.hypot(s.player.x-node.x,s.player.z-node.z)<.01&&s.player.support===node.supportId,'Named arrival did not land: '+key);
   return s;
  };
  // Use actual authored reading and first dining seat. Scan *only* a small ring
  // within TALK_RANGE, with the same mover, supports, admission and social ray
  // test the game uses. Intermediate renders are skipped to avoid wasting GPU.
  // Restore renderer and draw the successful real view before pressing E/tap.
  const stage=async(kind)=>{
   const pose=await page.evaluate(kind=>{
    const q=window.__campus,renderer=window.__audit.renderer,mover=window.__audit.mover,render=renderer.render;
    const station=q.state().campusLife.activityStations.find(s=>s.kind===kind);
    if(!station)throw Error('Missing actual '+kind+' activity station');
    const tries=[];
    renderer.render=()=>{};
    try{
     for(const d of [1.55,1.85,2.2,1.1,2.45])for(let i=0;i<16;i++){
      const angle=i*Math.PI/8,x=station.x+d*Math.sin(angle),z=station.z+d*Math.cos(angle);
      for(const f of q.supportsAt(x,z).filter(f=>Math.abs(f.y-station.y)<.75)){
       const feet={bodyHeight:1.76};
       if(!mover.place(feet,{x,z,id:f.id}))continue;
       const dx=station.x-x,dz=station.z-z,eye=feet.y+1.68,endY=station.y+(kind==='eat'?.99:1.39),endF=kind==='eat'?(d-.48)/d:1,n=Math.ceil(d*endF/.19);
       let sight=true;for(let j=1;j<=n;j++){const t=j/n*endF;if(!mover.openSight(x+dx*t,eye+(endY-eye)*t,z+dz*t,.055)){sight=false;break;}}
       if(!sight||!q.teleport(x,z,f.id,1.76))continue;
       q.view(Math.atan2(-dx,-dz),Math.atan2(endY-eye,d));q.step(16);
       const s=q.state(),actor=s.campusLife.visibleActors.find(a=>a.storyId==='yuqing');
       tries.push({x,z,support:s.supportId,target:s.campusLife.socialTargetId,actor:actor?.id??null,distance:actor?.distance??null});
       if(actor&&actor.role===kind&&s.campusLife.socialTargetId===actor.id&&actor.distance<=2.55)return {station,tries,position:{x:s.x,y:s.y,z:s.z,support:s.supportId},actor};
      }
     }
     throw Error('No safe visible story approach: '+JSON.stringify({station,tries}));
    }finally{renderer.render=render;}
   },kind);
   await step();const s=await snapshot();assert(s.actor&&s.socialTargetId===s.actor.id&&s.actor.role===kind&&s.prompt?.includes('Yuqing'),'Yuqing not interactable after real render');return pose;
  };
  const shot=async(name)=>{if(process.env.STORY_SHOT==='1'){const img=await page.evaluate(()=>document.querySelector('#world canvas').toDataURL('image/jpeg',.85));assert(img.startsWith('data:image/jpeg;base64,')&&img.length>4000);fs.writeFileSync(path.join(out,name+'.jpg'),Buffer.from(img.split(',')[1],'base64'));}};
  const menuToggle=async(id,on)=>{await click('#pause');await click('#options-toggle');const checkbox=page.locator('#'+id);if(await checkbox.isChecked()!==on)await page.locator('label:has(#'+id+')').click();assert.equal(await checkbox.isChecked(),on);await click('#enter');await step();};
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:240000});await ready();
  await checkpoint('fresh optional story, no automatic progress',s=>{assert.equal(s.story.phase,'library');assert.equal(s.story.score,0);assert.equal(s.dialogue,false);});
  await guide('library');report.libraryStage=await stage('read');await shot('library-approach');
  await page.keyboard.press('KeyE');
  await checkpoint('actual E talks to designated 21-year-old fictional adult',s=>{assert(s.dialogue&&s.dialogueName==='yuqing'&&s.actor?.storyAge===21&&s.panel.name==='Yuqing Lin');assert.equal(s.story.score,1);});
  await choose(/Invite her to lunch/);await checkpoint('early invite does not skip required conversation',s=>{assert.equal(s.story.phase,'library');assert.equal(s.story.score,1);assert.match(s.panel.line,/get to know each other/);});
  await choose(/Ask about her studies/);await choose(/Ask about her studies/);
  await checkpoint('study once; repeated choice does not farm rapport',s=>{assert.equal(s.story.score,2);assert.deepEqual(s.story.topics,['study']);});
  await choose(/Talk about campus/);await checkpoint('two topics unlock invitation',s=>{assert.equal(s.story.score,3);assert.deepEqual(s.story.topics,['study','campus']);});
  await choose(/Invite her to lunch/);
  await checkpoint('real invitation accepted with clear rendezvous',s=>{assert.equal(s.story.phase,'pending');assert.equal(s.story.score,4);assert.match(s.panel.line,/Yum Yum/);assert.equal(s.panel.choices.length,2);});
  await click('.student-dialogue-exit');await step(3);
  await checkpoint('actor remains in library view while appointment pending',s=>{assert.equal(s.story.phase,'pending');assert.equal(s.actor.role,'read');assert(!s.dialogue);});
  await guide('round-tables');
  await checkpoint('real guide arrival outside library range switches appointment to lunch',s=>{assert.equal(s.story.phase,'lunch');assert.equal(s.story.score,4);assert(Math.hypot(s.player.x+31.95,s.player.z+81.13)>60);});
  report.lunchStage=await stage('eat');await shot('yum-lunch');
  await page.locator('.student-dialogue-prompt:visible').tap();
  await checkpoint('actual touch prompt talks to same Yuqing at dining table',s=>{assert(s.dialogue&&s.dialogueName==='yuqing'&&s.panel.name==='Yuqing Lin');assert.equal(s.actor.role,'eat');assert.equal(s.actor.id,report.libraryStage.actor.id);assert.match(s.panel.line,/saved you a spot/);});
  await choose(/Say see you again/);await checkpoint('early finish stays in lunch phase',s=>{assert.equal(s.story.phase,'lunch');assert.match(s.panel.line,/stay a little longer/);});
  await choose(/Enjoy lunch together/);await choose(/Talk about next time/);
  await checkpoint('both lunch topics completed',s=>assert.deepEqual(s.story.dateTopics,['lunch','future']));
  await choose(/Say see you again/);await checkpoint('full story completed at five rapport and saved locally',s=>{assert.equal(s.story.phase,'complete');assert.equal(s.story.score,5);assert.equal(s.stored.phase,'complete');assert.match(s.panel.line,/nice time today/);});
  await click('.student-dialogue-exit');await step();
  await menuToggle('campus-story',false);
  await checkpoint('story opt-out preserves progress but removes designated actor and HUD',s=>{assert.equal(s.story.enabled,false);assert.equal(s.story.phase,'complete');assert(!s.actor&&!s.hud);assert(!s.stored.enabled);});
  await menuToggle('campus-story',true);
  await checkpoint('opt-in restores completion, not a new forced quest',s=>{assert(s.story.enabled);assert.equal(s.story.phase,'complete');assert.equal(s.story.score,5);});
  await menuToggle('living-campus',false);
  await checkpoint('Living Campus off gates dialogue without deleting story',s=>{assert(!s.actor&&!s.prompt&&!s.dialogue&&!s.hud);assert.equal(s.story.phase,'complete');});
  await menuToggle('living-campus',true);
  await page.keyboard.press('KeyT');await step();
  await checkpoint('2126 gates the present-era interaction',s=>{assert.equal(s.target,1);assert(!s.prompt&&!s.dialogue&&!s.hud);assert.equal(s.story.phase,'complete');});
  await page.keyboard.press('KeyT');await step();
  await checkpoint('return to 2026 keeps story completion',s=>{assert.equal(s.target,0);assert.equal(s.story.phase,'complete');});
  await page.reload({waitUntil:'domcontentloaded',timeout:240000});await ready();
  await checkpoint('actual reload restores complete local story',s=>{assert.equal(s.story.phase,'complete');assert.equal(s.story.score,5);assert.deepEqual(s.story.dateTopics,['lunch','future']);assert.equal(s.stored.phase,'complete');assert(!s.dialogue);});
  assert.deepEqual(errors,[]);report.pass=true;
 }catch(e){report.pass=false;report.error=String(e?.stack||e);console.error(e);process.exitCode=1;}
 finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();}
 console.log(JSON.stringify({pass:report.pass,checks:report.checks.length,errors,output:path.join(out,'report.json')},null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
