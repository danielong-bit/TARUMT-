// Starts its own local-only Vite server and actual Chromium for this QA.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const output=process.argv[2]||'/tmp/student-skin-rigs.json';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 let result,server;const errors=[],external=[];
 try{
  const {createServer}=await import('vite');server=await createServer({root:path.resolve(__dirname,'../..'),configFile:false,assetsInclude:['**/*.glb'],server:{host:'127.0.0.1',port:4175,strictPort:true,hmr:false}});await server.listen();const origin='http://127.0.0.1:'+server.httpServer.address().port;
  const page=await browser.newPage({viewport:{width:480,height:320}});page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin===origin)return route.continue();external.push(u.origin);return route.abort();});
  await page.goto(origin+'/scripts/qa/skin-bounds-models.html',{waitUntil:'domcontentloaded',timeout:240000});
  await page.waitForFunction(()=>window.__skinRigResult?.done,null,{timeout:240000});
  result=await page.evaluate(()=>window.__skinRigResult.report);result.pageErrors=errors;result.external=external;
  assert(result.pass&&result.models.length===3,JSON.stringify(result.errors));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 }catch(e){result??={pass:false,errors,pageErrors:errors,external};result.failure=e.stack;console.error(e.message);process.exitCode=1;}
 finally{fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');await browser.close();await server?.close();}
 console.log(JSON.stringify({pass:result.pass,models:result.models?.map(m=>({name:m.name,prepared:m.prepared,updater:m.updater,vertexCount:m.vertexCount,envelopes:m.envelopes,prepareMs:m.prepareMs,phases:m.phases.length,checked:m.phases.reduce((a,b)=>a+b.vertices,0),maxOutside:Math.max(...m.phases.map(p=>p.maxOutside)),renders:m.renders})),errors:result.errors,failure:result.failure}));
})().catch(e=>{console.error(e);process.exitCode=2});
