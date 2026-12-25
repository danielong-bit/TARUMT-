// Real owner editor + draft persistence, synthetic plan/camera. Browser
// navigation and localStorage are real; no GPU, map geometry or remote writes.
const A=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const {build}=require(root+'/node_modules/esbuild');
const baseline=process.env.OWNER_DRAFT_BASELINE==='1';
const key='tarumt-kl-model-v1';
(async()=>{
 const built=await build({stdin:{resolveDir:root,contents:`
 import {prepareDraft,editorPanel} from './src/overview/editor.mjs';
 import {emptyDraft} from './src/overview/draft.mjs';
 const base={wings:[{name:'Library',x:2,z:4,h:12},{name:'BLOCK B',x:12,z:14,h:10}],places:[{label:'Library',x:2,z:4,h:12},{label:'Block B',x:12,z:14,h:10}],roads:[['walk',[[0,0],[10,10]],2,'fixture']],trees:[]};
 const plan=structuredClone(base),el=id=>document.getElementById('oa-'+id);
 let notify=0,cleanup=null,writes=0,failWrites=false;
 const setItem=Storage.prototype.setItem;
 Storage.prototype.setItem=function(k,v){if(k==='tarumt-kl-model-v1'){writes++;if(failWrites)throw Error('Fixture storage unavailable');}return setItem.call(this,k,v);};
 const draft=prepareDraft(base,plan,()=>{notify++;});
 const ctx={el,panel(id,title,html){const p=el('panel');p.hidden=false;p.innerHTML='<h2>'+title+'</h2>'+html;return p;},base,plan,...draft,
  camera:{frame(){},overlay(){},pose:()=>({flat:false,d:50}),project:(x,z)=>[x,z],view(){},schedule(){}},rebuild:async()=>true};
 function open(){if(!cleanup)cleanup=editorPanel(ctx);}
 function close(){cleanup?.();cleanup=null;el('panel').replaceChildren();el('panel').hidden=true;}
 document.getElementById('open-editor').onclick=open;document.getElementById('close-editor').onclick=close;document.getElementById('duplicate-editor').onclick=()=>window.open(location.href,'_blank');
 window.demo={open,close,state(){return {draft:draft.read(),dirty:draft.dirty?.()??null,origin:draft.origin?.()??null,writes,notify,stored:JSON.parse(localStorage.getItem('tarumt-kl-model-v1'))};},
  warned(){const e=new Event('beforeunload',{cancelable:true});window.dispatchEvent(e);return e.defaultPrevented;},
  failWrites(on){failWrites=on;},fixtureFile(scale){const d=emptyDraft();d.buildings.Library={x:2,z:4,scale};return d;}};
 open();
 `},bundle:true,write:false,format:'iife',platform:'browser',logLevel:'silent'});
 const js=built.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
 const html='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><div id="loading-view" hidden><svg class="kl-mark" xmlns="http://www.w3.org/2000/svg"></svg></div><button id="duplicate-editor">Open second fixture</button><button id="open-editor">Models</button><button id="close-editor">Other tool</button><div id="oa-stage"></div><aside id="oa-panel"></aside><script>'+js+'</script>';
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const results=[];
 const page=await browser.newPage({viewport:{width:390,height:844}});page.setDefaultTimeout(5000);
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.context().route('https://draft-fixture.invalid/**',route=>route.fulfill({status:200,contentType:'text/html',body:html}));
 const url='https://draft-fixture.invalid/';
 const slider=page.locator('#oa-range input'),status=page.locator('#oa-edited');
 const state=()=>page.evaluate(()=>demo.state()),warned=()=>page.evaluate(()=>demo.warned());
 const bump=async()=>{await slider.focus();await page.keyboard.press('ArrowRight');await page.waitForFunction(()=>!document.querySelector('#oa-edited')?.textContent.includes('Updating'))};
 const record=async(name,fn)=>{try{await fn();results.push({name,pass:true});console.error('PASS:',name);}catch(e){results.push({name,pass:false,error:String(e.message)});console.error('FAIL:',name,String(e.message));}};
 try{
 await page.goto(url);
 A.equal(await warned(),false);A.equal((await state()).stored,null);
 await record('dirty edit arms native warning and same-navigation tool switch retains unsaved selection',async()=>{
  await bump();A.equal(await slider.inputValue(),'101');A.equal(await warned(),true,'Unsaved edit did not arm beforeunload');
  A.match(await status.innerText(),/Unsaved draft/);A.equal((await state()).writes,0);
  await page.locator('#close-editor').click();await page.locator('#open-editor').click();A.equal(await slider.inputValue(),'101');
  A.equal(await warned(),true);A.equal((await state()).stored,null);
 });
 if(baseline){console.log(JSON.stringify({baseline,results,errors},null,2));if(results.every(r=>r.pass))process.exitCode=1;return;}
 await record('actual deliberate reload cancellation preserves dirty edits',async()=>{
  let saw=false;const dialog=page.waitForEvent('dialog',{timeout:5000}).catch(()=>null);
  await page.evaluate(()=>setTimeout(()=>location.reload(),0));
  const warning=await dialog;A.ok(warning,'No native beforeunload warning');saw=warning.type()==='beforeunload';await warning.dismiss();
  A.equal(saw,true);await slider.waitFor();A.equal(await slider.inputValue(),'101');A.equal(await warned(),true);
 });
 await record('Undo-to-baseline removes warning without writing local storage',async()=>{
  await page.locator('#oa-undo').click();A.equal(await slider.inputValue(),'100');A.equal(await warned(),false);A.equal((await state()).writes,0);
 });
 await record('explicit save removes warning; real reload restores the selected building height',async()=>{
  await bump();await page.locator('#oa-save').click();A.equal(await warned(),false);A.equal((await state()).writes,1);
  A.equal((await state()).stored.buildings.Library.scale,1.01);A.match(await status.innerText(),/Saved locally/);
  let unexpected=0;const onDialog=async d=>{unexpected++;await d.accept();};page.on('dialog',onDialog);await page.reload();page.off('dialog',onDialog);
  await slider.waitFor();A.equal(unexpected,0);A.equal(await slider.inputValue(),'101');A.equal(await warned(),false);A.equal((await state()).writes,0);
 });
 await record('new changes and undo compare with saved baseline, not original map',async()=>{
  await bump();A.equal(await warned(),true);await page.locator('#oa-undo').click();A.equal(await slider.inputValue(),'101');A.equal(await warned(),false);
  await bump();A.equal(await warned(),true);await page.locator('#oa-load').click();
  A.equal(await slider.inputValue(),'101');A.equal(await warned(),false);A.equal((await state()).writes,0);
 });
 await record('imported file becomes recoverable baseline without autosave; further changes arm warning',async()=>{
  const data=await page.evaluate(()=>demo.fixtureFile(1.2));
  await page.locator('#oa-file').setInputFiles({name:'fixture-draft.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await page.waitForFunction(()=>document.querySelector('#oa-range input')?.value==='120');
  A.equal(await warned(),false);A.match(await status.innerText(),/Imported draft/);A.equal((await state()).stored.buildings.Library.scale,1.01);A.equal((await state()).writes,0);
  await bump();A.equal(await warned(),true);await page.locator('#oa-undo').click();A.equal(await slider.inputValue(),'120');A.equal(await warned(),false);
 });
 await record('storage failure keeps dirty warning and explicit local save can recover',async()=>{
  await bump();await page.evaluate(()=>demo.failWrites(true));await page.locator('#oa-save').click();
  A.equal(await warned(),true);A.match(await status.innerText(),/Local storage unavailable/);A.equal((await state()).stored.buildings.Library.scale,1.01);
  await page.evaluate(()=>demo.failWrites(false));await page.locator('#oa-save').click();A.equal(await warned(),false);
  A.equal((await state()).stored.buildings.Library.scale,1.21);
 });
 await record('dirty script-opened window has same native leave guard when closed',async()=>{
  const event=page.waitForEvent('popup');await page.locator('#duplicate-editor').click();const popup=await event;
  const input=popup.locator('#oa-range input');await input.waitFor();
  A.equal(await input.inputValue(),'121');await input.focus();await popup.keyboard.press('ArrowRight');
  await popup.waitForFunction(()=>demo.warned());A.equal(await input.inputValue(),'122');
  const dialog=popup.waitForEvent('dialog',{timeout:5000}).catch(()=>null);
  await popup.evaluate(()=>setTimeout(()=>window.close(),0));const warning=await dialog;
  A.ok(warning,'Browser closed the dirty script-opened window without its native warning');A.equal(warning.type(),'beforeunload');await warning.dismiss();
  A.equal(popup.isClosed(),false);A.equal(await input.inputValue(),'122');
  await popup.locator('#oa-undo').click();A.equal(await popup.evaluate(()=>demo.warned()),false);
  await popup.close();
 });
 A.deepEqual(errors,[]);
 console.log(JSON.stringify({baseline,kind:'actual editor and draft persistence, synthetic plan/camera; real Chromium reload and localStorage',results,errors},null,2));
 if(results.some(r=>!r.pass))process.exitCode=1;
 }finally{await browser.close();}
})().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
