// Actual discovery and route-panel modules in a lightweight, synthetic map
// shell: no world build, GPU, private records, live auth, or player movement.
// CHROMIUM_PATH=/tmp/chromium PLAYWRIGHT_PATH=... node scripts/player-discovery-layout-proof.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const {build}=require('esbuild');
(async()=>{
 const root=path.resolve(__dirname,'..');
 const {campusPlan}=await import('../src/overview/plan.mjs');
 const places=campusPlan().places;
 const css=['src/theme.css','src/overview/portal.css','src/overview/tools.css','src/player-ux.css'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
 const code=await build({stdin:{resolveDir:root,contents:`
 import {openPlayerMore,openStoryOverview} from './src/overview/player-discovery.mjs';
 import {routePanel} from './src/overview/route-panel.mjs';
 import {control} from './src/overview/icons.mjs';
 const root=document.getElementById('campus-portal'),el=id=>root.querySelector('#oa-'+id);
 const places=${JSON.stringify(places)};
 let capture=[],cleanup=null,state={version:1,enabled:true,phase:'library',met:false,topics:[],dateTopics:[]};
 function panel(section,title,content){
  const p=el('panel');p.hidden=false;p.dataset.section=section;
  p.innerHTML='<div class="oa-title"><strong>'+title+'</strong>'+control('close','close','Close')+'</div>'+content;
  el('close').onclick=()=>{cleanup?.();cleanup=null;p.hidden=true;};p.scrollTop=0;return p;
 }
 const ctx={panel,el,base:null,plan:{places},camera:{
  overlay(){},frame(points){capture.push(['frame',points.length]);},
  project(x,z){return [x,z];}
 },start(action){capture.push(['start',action.start,action.end,action.auto,action.length]);},changed:()=>false};
 function story(){
  cleanup?.();cleanup=null;
  openStoryOverview(ctx,{status:{story:state,living:true,era:0},places,
   onMap:p=>capture.push(['map',p.arrival]),
   onDirections:arrival=>{cleanup=routePanel(ctx,arrival);},
   onBack:more});
 }
 function more(){
  cleanup?.();cleanup=null;
  openPlayerMore(ctx,{owner:false,protocol:'file:',online:true,actions:{story,album:()=>capture.push(['album']),help:()=>capture.push(['help']),bus:()=>capture.push(['bus'])}});
 }
 window.demo={more,story,routeOwner(){
  cleanup?.();cleanup=null;
  const reference={places};ctx.base=reference;ctx.plan={places:[]};cleanup=routePanel(ctx,'library');
 },state:s=>{state=s;},get:()=>capture};
 el('more').onclick=more;more();
 `},bundle:true,write:false,format:'iife',platform:'browser',logLevel:'silent'});
 const html='<meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:#e1e9ec;font-family:system-ui}.fixture-note{position:absolute;bottom:4px;right:8px;font:11px system-ui;color:#3b5362}'+css+'</style><main id="campus-portal"><header><b>TAR UMT · Layout fixture</b><button id="oa-more" type="button">More</button></header><div id="oa-stage"></div><aside id="oa-panel" hidden></aside><i class="fixture-note">Actual modules · synthetic map shell</i></main>';
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const results=[];
 try{
  for(const viewport of [{width:320,height:675},{width:390,height:844},{width:1280,height:720}]){
   const pg=await browser.newPage({viewport,deviceScaleFactor:1,hasTouch:viewport.width<600,isMobile:viewport.width<600});
   const errors=[];pg.on('pageerror',e=>errors.push(String(e)));
   await pg.setContent(html);await pg.addScriptTag({content:code.outputFiles[0].text});
   assert.equal(await pg.locator('#oa-login').count(),0);
   assert.match(await pg.locator('#oa-panel').innerText(),/Owner login requires the hosted campus site/);
   const album=pg.locator('#oa-album'),albumRect=await album.boundingBox();
   assert.ok(albumRect&&albumRect.width>=44&&albumRect.height>=44&&albumRect.x>=0&&albumRect.x+albumRect.width<=viewport.width+.5&&albumRect.y>=0&&albumRect.y+albumRect.height<=viewport.height+.5);
   await album.click();assert.deepEqual((await pg.evaluate(()=>demo.get().at(-1))),['album']);
   await pg.locator('#oa-story').click();assert.equal(await pg.locator('#oa-panel .oa-title strong').innerText(),'First Lunch');
   assert.match(await pg.locator('#oa-panel').innerText(),/Main Library/);
   assert.equal(await pg.evaluate(()=>document.activeElement?.innerText),'First Lunch');
   const bounds=await pg.locator('#oa-panel').boundingBox();
   assert.ok(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=viewport.width+1&&bounds.y+bounds.height<=viewport.height+1,JSON.stringify(bounds));
   assert.equal(await pg.locator('#oa-panel').evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
   await pg.locator('#oa-story-map').click();
   assert.deepEqual(await pg.evaluate(()=>demo.get().at(-1)),['map','library']);
   if(process.env.DISCOVERY_SHOTS&&viewport.width===390){
    fs.mkdirSync(process.env.DISCOVERY_SHOTS,{recursive:true});
    await pg.screenshot({path:path.join(process.env.DISCOVERY_SHOTS,'story-mobile-fixture.png')});
   }
   await pg.locator('#oa-story-route').click();assert.equal(await pg.locator('#oa-to').inputValue(),'library');
   assert.equal(await pg.locator('#oa-from').inputValue(),'gate-1');
   assert.equal(await pg.locator('#oa-manual').isEnabled(),true);
   await pg.locator('#oa-manual').click();
   const route=await pg.evaluate(()=>demo.get().at(-1));
   assert.deepEqual(route.slice(0,4),['start','gate-1','library',false]);assert.ok(route[4]>150&&route[4]<215);
   await pg.evaluate(()=>{demo.state({version:1,enabled:true,phase:'pending',met:true,topics:['study','campus'],dateTopics:[]});demo.story();});
   assert.match(await pg.locator('#oa-panel').innerText(),/Yum Yum/);
   await pg.locator('#oa-story-route').click();
   assert.equal(await pg.locator('#oa-to').inputValue(),'yum-yum');
   await pg.locator('#oa-manual').click();
   assert.deepEqual((await pg.evaluate(()=>demo.get().at(-1))).slice(0,4),['start','gate-1','yum-yum',false]);
   await pg.evaluate(()=>demo.routeOwner());
   assert.equal(await pg.locator('#oa-to').inputValue(),'library');
   assert.equal(await pg.locator('#oa-manual').isEnabled(),true);
   assert.deepEqual(errors,[]);
   results.push({viewport,albumRect,panelBounds:bounds,publicLibraryRoute:route,ownerOriginalReference:true});
   await pg.close();
  }
 }finally{await browser.close();}
 console.log(JSON.stringify({pass:true,kind:'actual-module synthetic-map DOM fixture',results},null,2));
})().catch(e=>{console.error(e.stack||e);process.exitCode=1;});
