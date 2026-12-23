// Physical upper-layer evidence at the *same* centroids; never discards a raw violation.
// Node + Playwright: CHROMIUM_PATH=... node scripts/qa/road-surface-proof.cjs qa.html result.json [previous-grade-input.json]
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const [input,out,historic]=process.argv.slice(2);if(!input||!out)throw Error('Usage: qa.html result.json [previous-grade-input.json]');
 const baseline=historic?JSON.parse(fs.readFileSync(historic)).roadFeet.details:[];
 if(historic&&!Array.isArray(baseline))throw Error('Previous run did not record its centroids.');
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{const p=await b.newPage({viewport:{width:640,height:360}});await p.context().setOffline(true);
  await p.goto(pathToFileURL(path.resolve(input)).href+'?qa=1&stills=1&fast=1'+(process.env.LITE==='1'?'&lite=1':''));
  await p.waitForFunction(()=>!!window.__campus?.roadContactProof,null,{timeout:240000});
  const data=await p.evaluate(rows=>{const q=window.__campus,report=q.roadFootAudit(),prior=rows.map(row=>({...row,playerY:q.supportsAt(row.center[0],row.center[2]).find(s=>s.id==='ground')?.y??null}));
   return {report,residual:q.roadContactProof(report.details),matched:q.roadContactProof(prior)};
  },baseline);
  fs.writeFileSync(out,JSON.stringify(data,null,2)+'\n');console.log(data.residual.length+' raw residual samples; '+data.matched.length+' matched earlier centroids');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
