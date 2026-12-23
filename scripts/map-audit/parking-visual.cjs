// Fixed camera, real shipped renderer and materials. The left-hand control hides ONLY the parking finish.
// npm run dev under TAR_QA=1; same QA_URL/PLAYWRIGHT_PATH/CHROMIUM_PATH options as capture.cjs.
const fs=require('node:fs'),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{const out=process.argv[2];if(!out)throw Error('Set an output stem');const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});try{
 const p=await b.newPage({viewport:{width:820,height:520}}),errors=[];p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('pageerror',e=>errors.push(e.message));
 await p.routeWebSocket('**/*',()=>{});await p.route('**/src/main.mjs*',async r=>{const t=await r.fetch(),s=await t.text(),needle='if(qa)window.__campus={';if(!s.includes(needle))throw Error('Cannot locate QA hook');await r.fulfill({response:t,body:s.replace(needle,'if(qa)window.__visualParking={T,scene,renderer,campusProfile};'+needle),headers:{'content-type':'text/javascript'}})});
 await p.goto((process.env.QA_URL||'http://127.0.0.1:4198')+'/?qa=1&stills=1&fast=1');await p.waitForFunction(()=>!!window.__campus?.arrivals&&!!window.__visualParking,null,{timeout:150000});
 const data=await p.evaluate(()=>{window.__campus.freeze(true);const {T,scene,renderer,campusProfile}=window.__visualParking;const tiles=scene.getObjectByName('V7 · terrain mesh / tiles').children,marked=tiles.filter(t=>t.userData.parkingMask),soil=tiles.find(t=>!t.userData.parkingMask).material;if(!marked.length)throw Error('No optimized parking ground tiles rendered');
 scene.updateMatrixWorld(true); for(const t of tiles)t.visible=true;
 const wx=(146-725)*.34,wz=(386-625)*.34,wy=campusProfile(wx,wz),cam=new T.PerspectiveCamera(47,820/520,.1,1300);cam.position.set(wx-30,wy+35,wz+30);cam.lookAt(wx,wy,wz);cam.updateMatrixWorld(true);
 renderer.setPixelRatio(1);renderer.setSize(820,520,false);renderer.setRenderTarget(null);
 const original=marked.map(m=>m.material),get=()=>{renderer.render(scene,cam);return renderer.domElement.toDataURL('image/png').split(',')[1]};
 for(const m of marked)m.material=soil;const control=get();for(let i=0;i<marked.length;i++)marked[i].material=original[i];const active=get();return {control,active,tiles:marked.length};});
 if(errors.some(e=>/shader|VALIDATE_STATUS|program link/i.test(e)))throw Error('Shaders failed: '+errors.join(';'));for(const key of ['control','active'])fs.writeFileSync(out+'-'+key+'.png',Buffer.from(data[key],'base64'));console.log(data.tiles,'actual parking ground tiles; browser errors:',errors.length,errors.slice(0,2));
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
