// Actual QA-packed game: open G map, check physical parcel shapes, real gate
// visit readiness and direct use of a gate teleport via rendered UI.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{const out=process.env.PROOF_DIR||'/tmp/tarumt-map-runtime';fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
 const page=await b.newPage({viewport:{width:1366,height:768}});let errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
 await page.context().setOffline(true);await page.goto(pathToFileURL(path.resolve(process.argv[2])).href+'?qa=1&stills=1&fast=1&lite=1&autostart=1');
 await page.waitForFunction(()=>window.__campus?.arrivals,null,{timeout:180000});
 if(await page.evaluate(()=>window.__campus.state().paused))await page.locator('#enter').click();
 await page.keyboard.press('g');await page.waitForFunction(()=>document.querySelector('#guide-dialog')?.open,null,{timeout:30000});
 const result=await page.evaluate(()=>({gates:window.__campus.arrivals().filter(a=>/^gate-[2456]$/.test(a.key)),parking:[...document.querySelectorAll('#guide-svg [data-map-parking]')].map(n=>Number(n.dataset.mapParking)),libraryParking:[...document.querySelectorAll('#guide-svg [data-map-library-parking]')].map(n=>Number(n.dataset.mapLibraryParking)),poolWestRings:(document.querySelector('#guide-svg [data-map-parking="174"]')?.getAttribute('d').match(/M/g)||[]).length,roads:[...document.querySelectorAll('#guide-svg .guide-path.road[style]')].length,walkways:document.querySelectorAll('#guide-svg .atlas-walk-surface').length}));
 assert.equal(result.gates.length,4);assert(result.gates.every(g=>g.ready));const {OFFICIAL_PARKING}=await import('../src/campus-packs/official-parking.mjs'); const expected=OFFICIAL_PARKING.filter(l=>l.handling==='registered').map(l=>l.sourceSeq).sort((a,b)=>a-b); assert.deepEqual([...result.parking].sort((a,b)=>a-b),expected);assert(result.roads>15);assert.deepEqual(result.libraryParking.sort((a,b)=>a-b),[-1,1]);assert.equal(result.poolWestRings,2);
 await page.screenshot({path:path.join(out,'G-map-west.png'),timeout:180000});
 await page.locator('[data-guide-region="east"]').click();await page.screenshot({path:path.join(out,'G-map-east.png'),timeout:180000});
 await page.locator('[data-guide-region="west"]').click();
 // Use visible gate route controls, not QA teleport. Open places drawer.
 await page.getByRole('button',{name:'Browse locations'}).click();
 const gt=page.locator('[data-guide-travel="gate-2"]');await gt.click();
 const arrival=await page.evaluate(()=>{const s=window.__campus.state();return {x:s.x,z:s.z,support:s.supportId}});
 assert(Math.hypot(arrival.x+92.6,arrival.z-129.44)<.001);
 fs.writeFileSync(path.join(out,'map-runtime.json'),JSON.stringify({result,arrival,errors},null,2));
 console.log(JSON.stringify({result,arrival,errors}));assert.deepEqual(errors,[]);
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
