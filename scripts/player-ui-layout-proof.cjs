// Low-resource CSS/DOM geometry check using actual player markup and styles.
// Not a full WebGL startup, walking, or GPU proof.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{
 const {control}=await import('../src/overview/icons.mjs');
 const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const part=(start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));
 const css=['src/overview/portal.css','src/theme.css','src/campus-story.css','src/life-student-dialogue.css','src/player-ux.css']
  .map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
 const nav=control('guide','map','Places · G','<span>Places</span>')+
 control('back','layers','Overview · B','<span>Overview</span>')+control('time','moon','Lighting · L')+
 control('shoot-walk','photo','Save to campus album')+control('report','edit','Report issue · F','<span>Report</span>');
 const html='<meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style><body>'+
 '<nav id="oa-walk-tools">'+nav+'</nav>'+part('<aside id="help"','<section id="entry"').replace(' hidden','')+
 '<section id="touch"><div id="stick"><i></i></div><div class="actions"><button>Shift</button><button>Crouch</button></div></section>'+
 '<button id="mute">Sound on</button><button id="pause">Menu</button>'+
 '<aside id="campus-story-hud"><b>Campus story · First encounter</b><span>Meet Yuqing by the Main Library · G Map</span></aside>'+
 '<section id="entry" hidden><div class="spatial-dock-wrap entry-routes">'+part('<div id="options-popover"','<nav class="spatial-dock"').replace(' hidden>','>')+
 '<nav class="spatial-dock"><button>Continue</button><button>Options</button></nav></div></section></body>';
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,
 args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const results=[];
 const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
 try{
 for(const viewport of [{width:320,height:675},{width:360,height:780},{width:390,height:844},{width:844,height:390},{width:1280,height:720}]){
  const mobile=viewport.width<1000,p=await browser.newPage({viewport,hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1});
  await p.setContent(html);
  if(!mobile)await p.locator('#touch').evaluate(e=>e.hidden=true);
  const rects=await p.evaluate(()=>{const get=e=>{const r=e.getBoundingClientRect();return {id:e.id,left:r.left,top:r.top,right:r.right,bottom:r.bottom,w:r.width,h:r.height,visible:r.width>0&&r.height>0};};return {tools:get(document.querySelector('#oa-walk-tools')),controls:[...document.querySelectorAll('#oa-walk-tools button')].map(get),mute:get(document.querySelector('#mute')),pause:get(document.querySelector('#pause')),help:get(document.querySelector('#help')),stick:get(document.querySelector('#stick')),story:get(document.querySelector('#campus-story-hud'))};});
  for(const b of rects.controls){assert.ok(b.visible&&b.w>=44&&b.h>=44,JSON.stringify({viewport,b}));assert(b.left>=0&&b.right<=viewport.width);assert(!overlap(b,rects.mute)&&!overlap(b,rects.pause));}
  assert(!overlap(rects.tools,rects.story),'Story card overlaps toolbar '+JSON.stringify({viewport,rects}));
  if(mobile&&viewport.height>470)assert(!overlap(rects.help,rects.stick),'Help obscures joystick '+JSON.stringify({viewport,rects}));
  await p.locator('#entry').evaluate(e=>e.hidden=false);
  const panel=await p.locator('#options-popover').evaluate(e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,client:e.clientHeight,scroll:e.scrollHeight};});
  assert(panel.top>=0&&panel.bottom<=viewport.height+1,JSON.stringify({viewport,panel}));
  await p.locator('#campus-volume').scrollIntoViewIfNeeded();
  assert(await p.locator('#campus-volume').isVisible(),'Audio slider absent');
  results.push({viewport,rects,panel});await p.close();
 }
 }finally{await browser.close();}
 console.log(JSON.stringify({pass:true,kind:'css-layout-fixture',results},null,2));
})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
