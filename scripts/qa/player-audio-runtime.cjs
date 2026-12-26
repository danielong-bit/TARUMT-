// Actual public offline browser and native Sound recordings. Observe only
// Web Audio lifecycle, decoded buffer counts and master gain targets; no
// audio creation, transcription, substitution, capture or waveform export.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const [file,out]=process.argv.slice(2),zeroMode=process.env.AUDIO_ZERO_EXPECT||'none',report={zeroMode,file:path.basename(file),sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),checks:[],errors:[]};
function instrument(){
 const seen=new Map(),master=new WeakSet(),data={decoded:0,decodeErrors:0,loops:0,oneShots:0,masterTargets:[],resumes:0,suspends:0};
 const base=globalThis.BaseAudioContext?.prototype,ctx=globalThis.AudioContext?.prototype;
 if(!base||!ctx)return;
 function wrap(proto,name,f){const old=proto[name];if(typeof old==='function')proto[name]=function(...args){return f.call(this,old,args);};}
 wrap(base,'createGain',function(old,args){const g=old.apply(this,args);if(!seen.has(this)){seen.set(this,g);master.add(g.gain);}return g;});
 wrap(base,'decodeAudioData',function(old,args){const p=old.apply(this,args);if(p?.then)p.then(()=>data.decoded++,()=>data.decodeErrors++);return p;});
 wrap(AudioBufferSourceNode.prototype,'start',function(old,args){const r=old.apply(this,args);if(this.loop)data.loops++;else data.oneShots++;return r;});
 wrap(AudioParam.prototype,'setTargetAtTime',function(old,args){if(master.has(this))data.masterTargets.push(args[0]);return old.apply(this,args);});
 wrap(ctx,'resume',function(old,args){data.resumes++;return old.apply(this,args);});
 wrap(ctx,'suspend',function(old,args){data.suspends++;return old.apply(this,args);});
 window.__soundCheck=()=>({...data,contexts:[...seen.keys()].map(c=>c.state)});
}
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:640,height:480},hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  await p.context().setOffline(true);await p.addInitScript(instrument);p.on('pageerror',e=>report.errors.push(e.message));p.setDefaultTimeout(180000);
  const url=pathToFileURL(path.resolve(file)).href+'?lite=1';
  const ready=mode=>p.waitForFunction(mode=>{const l=document.getElementById('loading-view'),portal=document.getElementById('campus-portal'),walk=document.getElementById('oa-walk-tools');return !l?.open&&(mode==='map'?!portal.hidden:portal.hidden&&!walk.hidden);},mode,{timeout:180000});
  const click=id=>p.locator('#'+id).click();
  const snap=()=>p.evaluate(()=>({audio:window.__soundCheck(),prefs:JSON.parse(localStorage.getItem('tarumt.player.audio.v1')||'null'),mute:document.getElementById('mute').textContent}));
  const check=async(name,predicate)=>{const v=await snap();assert(predicate(v),JSON.stringify({name,v}));report.checks.push({name,...v});console.log('PASS',name);};
  const wait=fn=>p.waitForFunction(fn,null,{timeout:60000});
  await p.goto(url,{waitUntil:'commit'});await ready('map');
  await check('no audio context created before entering',v=>!v.audio.contexts.length);
  await click('oa-start');await ready('walk');await wait(()=>window.__soundCheck().decoded>=2);
  await check('default only two native clips and one loop',v=>v.audio.decoded===2&&v.audio.loops===1&&v.audio.contexts.includes('running')&&v.audio.masterTargets.at(-1)===1);
  await click('pause');await p.locator('#entry').waitFor();await wait(()=>window.__soundCheck().contexts.includes('suspended'));
  await check('menu mutes and suspends actual context',v=>v.audio.masterTargets.at(-1)===0&&v.audio.contexts.includes('suspended'));
  await click('options-toggle');await p.locator('#campus-volume').waitFor();await p.locator('label').filter({hasText:'Campus ambience (optional)'}).click();
  const slider=p.locator('#campus-volume');await slider.focus();await p.keyboard.press('Home');for(let i=0;i<7;i++)await p.keyboard.press('ArrowRight');
  await wait(()=>window.__soundCheck().decoded>=6);await check('optional four beds decode once while pause stays quiet',v=>v.audio.decoded===6&&v.audio.loops===5&&v.audio.masterTargets.at(-1)===0&&v.prefs.atmosphere&&v.prefs.volume===.35);
  await click('enter');await ready('walk');await wait(()=>window.__soundCheck().masterTargets.at(-1)===.35&&window.__soundCheck().contexts.includes('running'));
  await check('resume restores 35% master and no duplicate beds',v=>v.audio.decoded===6&&v.audio.loops===5&&v.audio.masterTargets.at(-1)===.35);
  await click('mute');await wait(()=>window.__soundCheck().contexts.includes('suspended'));await check('manual mute silences and saves preference',v=>v.prefs.muted&&v.audio.masterTargets.at(-1)===0&&v.mute.includes('off'));
  await p.reload({waitUntil:'commit'});await ready('map');await check('actual reload keeps chosen sound settings',v=>v.prefs.muted&&v.prefs.volume===.35&&v.prefs.atmosphere&&!v.audio.contexts.length);
  await click('oa-start');await ready('walk');await wait(()=>window.__soundCheck().decoded>=6&&window.__soundCheck().contexts.includes('suspended'));
  await check('re-enter stays muted with persisted optional beds',v=>v.audio.decoded===6&&v.audio.loops===5&&v.audio.masterTargets.at(-1)===0&&v.mute.includes('off'));
  await click('mute');await wait(()=>window.__soundCheck().masterTargets.at(-1)===.35&&window.__soundCheck().contexts.includes('running'));
  await check('unmute restores remembered 35% without re-decode',v=>!v.prefs.muted&&v.audio.decoded===6&&v.audio.loops===5);
  if(zeroMode!=='none'){
   await click('pause');await p.locator('#entry').waitFor();await click('options-toggle');await p.locator('#campus-volume').waitFor();
   await slider.focus();await p.keyboard.press('Home');
   await click('enter');await ready('walk');
   if(zeroMode==='fixed')await wait(()=>window.__soundCheck().contexts.includes('suspended')&&window.__soundCheck().masterTargets.at(-1)===0);
   else await wait(()=>window.__soundCheck().contexts.includes('running')&&window.__soundCheck().masterTargets.at(-1)===0);
   await check('volume zero '+(zeroMode==='fixed'?'suspends actual silent context':'reproduces needless running silent context'),v=>!v.prefs.muted&&v.prefs.volume===0&&v.audio.contexts.includes(zeroMode==='fixed'?'suspended':'running')&&v.audio.masterTargets.at(-1)===0&&v.audio.decoded===6&&v.audio.loops===5);
   await click('pause');await p.locator('#entry').waitFor();await click('options-toggle');await p.locator('#campus-volume').waitFor();await slider.focus();for(let i=0;i<7;i++)await p.keyboard.press('ArrowRight');
   await click('enter');await ready('walk');await wait(()=>window.__soundCheck().masterTargets.at(-1)===.35&&window.__soundCheck().contexts.includes('running'));
   await check('raise volume resumes 35% without changing mute or reloading beds',v=>!v.prefs.muted&&v.prefs.volume===.35&&v.audio.decoded===6&&v.audio.loops===5);
  }
  assert.deepEqual(report.errors,[]);report.pass=true;
 }catch(e){report.pass=false;report.failure=e.stack;console.error(e.message);process.exitCode=1;}
 finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));await b.close();}
})().catch(e=>{console.error(e);process.exitCode=2});
