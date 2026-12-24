// Real rendered adult story actor, local dialogue and save/reload. Requires a private QA pack.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),fs=require('node:fs');
(async()=>{
 const file=path.resolve(process.argv[2]||'release/TAR-UMT-The-Campus-After.html');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:960,height:540},locale:'en-US',reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await page.context().setOffline(true);page.setDefaultTimeout(30000);
  await page.goto(pathToFileURL(file).href+'?qa=1&stills=1&fast=1&lite=1');await page.waitForFunction(()=>window.__campus?.state);
  console.log('QA ready');await page.evaluate(()=>document.getElementById('enter').click());console.log('entered',await page.evaluate(()=>window.__campus.state().paused));
  async function approach(key){
   // Position via a registered QA arrival, not a fabricated social actor.
   await page.evaluate(k=>{const q=window.__campus,a=q.arrivals().find(n=>n.key===k);if(!a||!q.teleport(a.x,a.z,a.supportId))throw Error('Unavailable story arrival '+k);q.step(16);},key);console.log('arrival',key,await page.evaluate(()=>{const s=window.__campus.state(),a=s.campusLife;return {x:s.x,z:s.z,paused:s.paused,model:a.model,modelError:a.modelError,visible:a.visible,actors:a.visibleActors.filter(a=>a.storyId)}}));
   await page.waitForFunction(()=>{const q=window.__campus;q.step(16);return q.state().campusLife.visibleActors.some(a=>a.storyId==='yuqing')},null,{timeout:180000,polling:500});
   console.log('story actor visible',key);return page.evaluate(()=>{
    const q=window.__campus,a=q.state().campusLife.visibleActors.find(a=>a.storyId==='yuqing');if(a.storyAge!==21)throw Error('Unexpected story actor age');
    // Use real floor and sight checks when finding a nearby facing position.
    for(const r of [1.7,2.1,2.4,1.2])for(let n=0;n<12;n++){
     const angle=n*Math.PI/6,x=a.x+Math.cos(angle)*r,z=a.z+Math.sin(angle)*r;
     const floors=q.supportsAt(x,z).sort((a,b)=>Math.abs(a.y-q.state().y)-Math.abs(b.y-q.state().y));
     for(const floor of floors){if(Math.abs(floor.y-a.y)>.9||!q.teleport(x,z,floor.id))continue;
      q.view(Math.atan2(x-a.x,z-a.z),0);q.step(16);q.step(16);
      if(q.state().campusLife.socialTargetId===a.id)return {id:a.id,age:a.storyAge,role:a.role,x:a.x,z:a.z};}
    }
    throw Error('Cannot establish visible talk target for story actor');
   });
  }
  const click=cls=>page.evaluate(cls=>{const el=document.querySelector(cls);if(!el||el.hidden)throw Error('Missing or hidden control: '+cls);el.click();},cls);
  async function talk(){console.log('prompt',await page.evaluate(()=>({hidden:document.querySelector('.student-dialogue-prompt').hidden,text:document.querySelector('.student-dialogue-prompt').innerText})));await click('.student-dialogue-prompt');assert.equal(await page.evaluate(()=>document.querySelector('.student-dialogue-panel').hidden),false);}
  const choice=i=>click('.student-dialogue-choice:nth-child('+(i+1)+')');
  const first=await approach('library');console.log('story actor first',first);await talk();
  assert.match(await page.locator('.student-dialogue-name').innerText(),/Yuqing/);
  await choice(2);assert.match(await page.locator('.student-dialogue-line').innerText(),/get to know/);
  await choice(0);await choice(1);await choice(2);
  assert.equal(await page.evaluate(()=>window.__campus.state().campusStory.phase),'pending');
  await click('.student-dialogue-exit');
  const lunch=await approach('yum-yum');console.log('story actor lunch',lunch);assert.equal(lunch.id,first.id);await talk();
  assert.equal(await page.evaluate(()=>window.__campus.state().campusStory.phase),'lunch');
  await choice(0);
  await page.evaluate(()=>{document.querySelector('.student-dialogue-input').value='What should we do next time?';document.querySelector('.student-dialogue-form').requestSubmit();});
  await page.evaluate(()=>{document.querySelector('.student-dialogue-input').value='See you next time';document.querySelector('.student-dialogue-form').requestSubmit();});
  const complete=await page.evaluate(()=>window.__campus.state().campusStory);assert.equal(complete.phase,'complete');assert.equal(complete.score,5);
  await page.reload();await page.waitForFunction(()=>window.__campus?.state);const reloaded=await page.evaluate(()=>window.__campus.state().campusStory);assert.equal(reloaded.phase,'complete');assert.equal(reloaded.score,5);
  const result={first,lunch,complete,reloaded,errors};console.log(JSON.stringify(result,null,2));assert.deepEqual(errors,[]);if(process.env.PROOF)fs.writeFileSync(process.env.PROOF,JSON.stringify(result,null,2)+'\n');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
