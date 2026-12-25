// Actual journal and route-panel modules/CSS in a synthetic map shell.
// No world build, GPU, live player movement or private records.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const {build}=require(root+'/node_modules/esbuild');
(async()=>{
 const {campusPlan}=await import(root+'/src/overview/plan.mjs');const places=campusPlan().places;
 const css=['src/theme.css','src/overview/portal.css','src/overview/tools.css','src/player-ux.css'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
 const code=await build({stdin:{resolveDir:root,contents:`
 import {openPlayerMore,openVisitJournal} from './src/overview/player-discovery.mjs';
 import {makeVisitJournal} from './src/visit-journal.mjs';
 import {guideArrivals} from './src/guide-travel.mjs';
 import {gateEntranceSpawn,gateEntranceYaw} from './src/gate-alignment.mjs';
 import {routePanel} from './src/overview/route-panel.mjs';
 import {control} from './src/overview/icons.mjs';
 const root=document.getElementById('campus-portal'),el=id=>root.querySelector('#oa-'+id);
 const places=${JSON.stringify(places)},db=new Map();
 let writes=0;const memory={getItem:k=>db.get(k)??null,setItem:(k,v)=>{writes++;db.set(k,v);}};
 const journal=makeVisitJournal(memory);
 const nodes=guideArrivals({v9:true,gate:gateEntranceSpawn,gateYaw:gateEntranceYaw});journal.register(nodes);
 let capture=[],cleanup=null,owner=false;
 function panel(section,title,content){const p=el('panel');p.hidden=false;p.dataset.section=section;p.innerHTML='<div class="oa-title"><strong>'+title+'</strong>'+control('close','close','Close')+'</div>'+content;el('close').onclick=()=>{cleanup?.();cleanup=null;p.hidden=true;};p.scrollTop=0;return p;}
 const ctx={panel,el,base:null,plan:{places},camera:{overlay(){},frame(points){capture.push(['frame',points.length]);},project(x,z){return[x,z];}},start(action){capture.push(['start',action.start,action.end,action.auto,action.length]);},changed:()=>false};
 function visit(){cleanup?.();cleanup=null;openVisitJournal(ctx,{journal,places,onDirections:arrival=>{cleanup=routePanel(ctx,arrival);},onBack:more});}
 function more(){cleanup?.();cleanup=null;openPlayerMore(ctx,{owner,protocol:'file:',online:true,actions:{visits:visit}});}
 window.demo={more,visit,mark(key,allowed=true,support){const n=nodes.find(n=>n.key===key);journal.sample({...n,supportId:support??n.supportId},allowed);},owner(){owner=true;more();},state:()=>journal.snapshot(),writes:()=>writes,get:()=>capture};
 el('more').onclick=more;more();
 `},bundle:true,write:false,format:'iife',platform:'browser',logLevel:'silent'});
 const html='<meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:#e1e9ec;font-family:system-ui}'+css+'</style><main id="campus-portal"><header><b>TAR UMT · Layout fixture</b><button id="oa-more" type="button">More</button></header><div id="oa-stage"></div><aside id="oa-panel" hidden></aside></main>';
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});const results=[];
 try{
 for(const viewport of [{width:320,height:675},{width:390,height:844},{width:1280,height:720}]){
  const pg=await browser.newPage({viewport,deviceScaleFactor:1,hasTouch:viewport.width<600,isMobile:viewport.width<600});const errors=[];pg.on('pageerror',e=>errors.push(String(e)));
  await pg.setContent(html);await pg.addScriptTag({content:code.outputFiles[0].text});
  await pg.locator('#oa-visits').focus();await pg.keyboard.press('Enter');A.equal(await pg.evaluate(()=>document.activeElement?.innerText),'Campus visit journal');
  A.equal(await pg.locator('#oa-panel progress').getAttribute('value'),'0');A.equal(await pg.locator('#oa-visit-next').count(),0);A.equal((await pg.evaluate(()=>demo.state())).enabled,false);
  const bounds=await pg.locator('#oa-panel').boundingBox();A.ok(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=viewport.width+1&&bounds.y+bounds.height<=viewport.height+1,JSON.stringify(bounds));
  A.equal(await pg.locator('#oa-panel').evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
  const toggle=await pg.locator('#oa-visit-toggle').boundingBox();A.ok(toggle.height>=44&&toggle.x>=0&&toggle.x+toggle.width<=viewport.width+1,JSON.stringify(toggle));
  await pg.evaluate(()=>{demo.mark('gate-1');demo.mark('library');});A.equal(await pg.evaluate(()=>demo.writes()),0);A.equal((await pg.evaluate(()=>demo.state())).visited.length,0);
  await pg.keyboard.press('Tab');A.equal(await pg.evaluate(()=>document.activeElement?.id),'oa-close');
  await pg.keyboard.press('Tab');A.equal(await pg.evaluate(()=>document.activeElement?.id),'oa-visit-toggle');
  await pg.keyboard.press('Enter');A.equal((await pg.evaluate(()=>demo.state())).enabled,true);
  A.equal(await pg.evaluate(()=>demo.writes()),1);A.equal(await pg.evaluate(()=>document.activeElement?.innerText),'Campus visit journal');
  await pg.evaluate(()=>{demo.mark('gate-1');demo.mark('gate-1');demo.mark('library',false);demo.mark('library',true,'roof');demo.visit();});
  A.equal(await pg.evaluate(()=>demo.writes()),2);A.equal(await pg.locator('#oa-panel progress').getAttribute('value'),'1');
  await pg.locator('#oa-visit-next').click();A.equal(await pg.locator('#oa-to').inputValue(),'library');await pg.locator('#oa-manual').click();const route=await pg.evaluate(()=>demo.get().at(-1));A.deepEqual(route.slice(0,4),['start','gate-1','library',false]);A.ok(route[4]>207&&route[4]<209);
  await pg.evaluate(()=>demo.visit());await pg.locator('#oa-visit-toggle').focus();await pg.keyboard.press('Enter');A.equal((await pg.evaluate(()=>demo.state())).enabled,false);A.equal(await pg.locator('#oa-panel progress').getAttribute('value'),'1');
  await pg.evaluate(()=>demo.mark('library'));A.equal(await pg.evaluate(()=>demo.writes()),3);
  pg.once('dialog',d=>d.dismiss());await pg.locator('#oa-visit-clear').click();A.equal(await pg.locator('#oa-panel progress').getAttribute('value'),'1');A.equal(await pg.evaluate(()=>demo.writes()),3);
  pg.once('dialog',d=>d.accept());await pg.locator('#oa-visit-clear').focus();await pg.keyboard.press('Enter');A.equal(await pg.locator('#oa-panel progress').getAttribute('value'),'0');A.equal(await pg.evaluate(()=>demo.writes()),4);
  A.equal(await pg.evaluate(()=>document.activeElement?.innerText),'Campus visit journal');
  await pg.locator('#oa-visit-back').focus();await pg.keyboard.press('Enter');A.equal(await pg.evaluate(()=>document.activeElement?.innerText),'More options');
  await pg.evaluate(()=>demo.owner());A.ok(await pg.locator('#oa-studio').count());A.ok(await pg.locator('#oa-visits').count());A.equal(await pg.locator('#oa-login').count(),0);A.deepEqual(errors,[]);
  results.push({viewport,bounds,toggle,libraryRoute:route,headingFocus:true,keyboardActivation:true,progressPersisted:true,clearCancelledAndConfirmed:true,storageWrites:4,ownerBoundary:true});await pg.close();
 }
 }finally{await browser.close();}
 console.log(JSON.stringify({pass:true,kind:'actual modules/CSS, synthetic map DOM only, no gameplay/GPU proof',results},null,2));
})().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
