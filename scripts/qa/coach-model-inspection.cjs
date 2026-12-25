const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
 const dir=process.env.PROOF_DIR||'/tmp/tarumt-coach-studio';fs.mkdirSync(dir,{recursive:true});
 await page.goto((process.env.QA_URL||'http://127.0.0.1:5173/qa/coach-inspection.html')+(process.env.TEST_LITE==='1'?'?lite=1':''));await page.waitForFunction(()=>window.__coach?.bus().occupants.driver,null,{timeout:120000});
 const shots=[['front-3q',[7,2.5,10,0,1.45,0,36]],['front',[0,1.6,8.5,0,1.48,0,34]],['rear-3q',[7,2.5,-10,0,1.4,0,36]],['rear',[0,1.7,-7.9,0,1.43,0,34]],['side',[11,2.0,0,0,1.42,0,40]],['glass',[3.4,2.2,7.0,0,1.95,2.5,35]],['front-light',[2.1,1.18,5.9,.67,1.07,3.85,35]],['tail-exhaust',[1.8,.8,-6.0,.68,.70,-3.85,36]],['wheel',[3.8,1.0,2.02,.9,.50,2.02,36]]];
 for(const [name,view] of shots){await page.evaluate(a=>window.__coach.view(...a),view);await page.screenshot({path:dir+'/'+name+'.png'});}
 const result=await page.evaluate(()=>({bus:window.__coach.bus(),render:window.__coach.root(),meshes:window.__coach.names()}));assert.deepEqual(errors,[]);fs.writeFileSync(dir+'/result.json',JSON.stringify({result,errors,shots:shots.map(s=>s[0])},null,2));console.log(JSON.stringify({driver:result.bus.occupants.driver,seats:result.bus.occupants.seated,draw:result.render.draw,triangles:result.render.triangles,errors}));
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
