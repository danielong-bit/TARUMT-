// Evidence runner: compare immutable QA packs via the actual game renderer.
// Usage: PROOF_DIR=/tmp/tarumt-reference-proof node scripts/campus-reference-proof.cjs /tmp/tarumt-camera-flight-qa.html /tmp/candidate-qa.html
// Full normal film/shaders unless FAST=1; LITE=1 selects the lighter path. GPU=hardware requires a physical GPU. No reports
// are submitted: each pack runs offline in its own disposable browser context.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{createHash}=require('node:crypto'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const out=process.env.PROOF_DIR||'/tmp/tarumt-reference-proof',baseline=path.resolve(process.argv[2]||'/tmp/tarumt-camera-flight-qa.html'),candidate=process.argv[3]&&path.resolve(process.argv[3]);
const expectedBaseline='5211f4bb4e4f6798c0a7d414ed16cb86ff4205741a7b0c41c597cc577b517049';
const viewport={width:1440,height:900},lite=process.env.LITE==='1',fast=process.env.FAST==='1',software=process.env.GPU!=='hardware',timeout=Number(process.env.QA_TIMEOUT||360000),fov=62;
const hash=b=>createHash('sha256').update(b).digest('hex'),fileHash=p=>hash(fs.readFileSync(p));
const query='?qa=1&overview=1&stills=1'+(fast?'&fast=1':'')+(lite?'&lite=1':'');
const walking={x:-250.286,z:-76.314,yaw:Math.atan2(17.9,22.1),pitch:.25,supportId:'ground',fov};
const report={viewport,lite,fast,softwareRequested:software,query,expectedBaseline,walking,method:'Offline actual WebGL. Aerial proof: original JPEG and exact unrounded actual camera pose exported by the existing local Report map issue tool. Walking proof: original PNG and QA state from the game camera, no mocked scene.',runs:[],comparisons:[]};
const save=()=>fs.writeFileSync(path.join(out,'reference-proof.json'),JSON.stringify(report,null,2));
function writeData(file,url,kind){assert(url.startsWith('data:image/'+kind+';base64,'));const raw=Buffer.from(url.split(',')[1],'base64');fs.writeFileSync(file,raw);return {file:path.basename(file),bytes:raw.length,sha256:hash(raw)};}
const closeEnough=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<=tol,`${a} != ${b}`);
const isFinitePose=(p,keys)=>{for(const key of keys)assert(Number.isFinite(p[key]),'Missing finite pose '+key);};
async function waitOverview(page){
 await page.waitForFunction(()=>document.querySelector('#oa-tour')&&!document.querySelector('#loading-view')?.open&&!document.querySelector('.oa-curtain')&&!document.querySelector('#campus-portal').hidden,null,{timeout});
}
async function choose(page,name){
 // Select by existing unchanged marker, not CITC's moved marker. Its real
 // click handler works even if the initial overview does not display it.
 const pin=page.locator(`#oa-pins button[data-place="${name}"]`);
 assert.equal(await pin.count(),1,'Missing unchanged anchor '+name);
 await pin.evaluate(p=>p.click());await page.waitForFunction(()=>document.getElementById('oa-panel')?.dataset.section==='place');
}
async function pan(page,dir,n){await page.locator('#oa-stage').focus();for(let i=0;i<n;i++)await page.keyboard.press('Arrow'+dir);}
async function rotateUp(page,pixels){
 // Pointer-captured real right drag. Find a non-pin stage location from a
 // fixed list so the overlay never steals the actual camera input.
 const p=await page.evaluate(()=>[[1000,550],[1080,620],[800,610],[840,430]].find(([x,y])=>{const e=document.elementFromPoint(x,y);return e?.closest('#oa-stage')&&!e.closest('button');}));
 assert(p,'No unobstructed camera drag location');await page.mouse.move(...p);await page.mouse.down({button:'right'});await page.mouse.move(p[0],p[1]-pixels,{steps:1});await page.mouse.up({button:'right'});return p;
}
async function aerialProof(page,dir,label){
 // Capture the full UI separately. Authoritative evidence is the second
 // capture, the unannotated native canvas JPEG with its own pose metadata.
 await page.screenshot({path:path.join(dir,label+'-ui.png'),timeout});
 await page.locator('#oa-stage').focus();await page.keyboard.press('f');
 const description=page.locator('dialog.oa-dialog[open] textarea');await description.waitFor({state:'visible',timeout});
 await description.fill('Offline matched-camera engineering acceptance: '+label+'. No issue is submitted.');
 await page.locator('#oa-feedback-local').click();
 await page.waitForFunction(()=>{const e=document.getElementById('oa-feedback-local');return !!document.getElementById('oa-feedback-export')||e?.innerText==='Export report bundle';},null,{timeout});
 const exportBtn=page.locator('#oa-feedback-export').or(page.getByRole('button',{name:'Export report bundle',exact:true}));
 // The primary receipt or local-storage fallback may expose the same button.
 const download=page.waitForEvent('download',{timeout});await exportBtn.first().click();const d=await download;
 const bundle=path.join(dir,label+'-original-report.json');await d.saveAs(bundle);
 const data=JSON.parse(fs.readFileSync(bundle,'utf8'));
 assert.equal(data.marks.length,0);assert.equal(data.photo,'');assert.equal(data.view.mode,'3D');isFinitePose(data.view,['x','z','d','a','t','height']);
 const shot=writeData(path.join(dir,label+'-actual.jpg'),data.scene,'jpeg');
 assert(shot.bytes>10000,'Unexpectedly small aerial capture');await page.locator('#oa-feedback-close').click();
 return {label,pose:data.view,source:'Actual local report capture; original JPEG, no annotation',shot,bundle:path.basename(bundle)};
}
async function walkingProof(page,dir,label,era,period){
 const data=await page.evaluate(({walking,era,viewport})=>{
  const q=window.__campus,a=window.__audit,T=a.T;
  q.lens(walking.fov);q.still(walking.x,walking.z,walking.yaw,walking.pitch,era,viewport.width,viewport.height,walking.supportId);
  const s=q.state(),cam=new T.PerspectiveCamera(walking.fov,viewport.width/viewport.height,.01,2000);
  cam.position.set(s.x,s.eyeY,s.z);cam.rotation.set(s.renderPitch,s.renderYaw,0,'YXZ');cam.updateMatrixWorld();
  a.scene.updateMatrixWorld(true);
  const tagged=new Map(),samples=[],matrix=new T.Matrix4(),world=new T.Vector3(),screen=new T.Vector3();
  a.scene.traverse(o=>{
   const mats=Array.isArray(o.material)?o.material:[o.material];
   for(const m of mats){if(!m?.userData?.melatiPoweredLens)continue;
    const current=tagged.get(m.uuid)||{name:m.name,emissiveIntensity:m.emissiveIntensity,instances:0};
    const count=o.isInstancedMesh?o.count:1;current.instances+=count;tagged.set(m.uuid,current);
    for(let i=0;i<count;i++){
     if(o.isInstancedMesh){o.getMatrixAt(i,matrix);world.setFromMatrixPosition(matrix).applyMatrix4(o.matrixWorld);}else world.setFromMatrixPosition(o.matrixWorld);
     screen.copy(world).project(cam);const dist=world.distanceTo(cam.position);
     if(dist<24&&Math.abs(screen.x)<.96&&Math.abs(screen.y)<.96&&screen.z>-1&&screen.z<1)samples.push({world:world.toArray(),pixel:[(screen.x+1)*viewport.width/2,(1-screen.y)*viewport.height/2],distance:dist,intensity:m.emissiveIntensity});
    }
   }
  });
  return {image:a.renderer.domElement.toDataURL('image/png'),pose:{x:s.x,y:s.y,z:s.z,eyeY:s.eyeY,yaw:s.yaw,pitch:s.pitch,renderYaw:s.renderYaw,renderPitch:s.renderPitch,support:s.supportId,fov:walking.fov},target:s.target,blend:s.blend,weather:s.tourWeather,mix:s.weatherMix,drawCalls:s.drawCalls,triangles:s.triangles,fixtures:[...tagged.values()],fixturesInFrame:samples};
 },{walking,era,viewport});
 const {image,...state}=data,p=state.pose;
 isFinitePose(p,['x','y','z','eyeY','yaw','pitch','renderYaw','renderPitch','fov']);
 closeEnough(p.x,walking.x,.002);closeEnough(p.z,walking.z,.002);closeEnough(p.eyeY-p.y,1.68,.03);closeEnough(p.renderYaw,walking.yaw,.002);closeEnough(p.renderPitch,walking.pitch,.002);assert.equal(p.support,walking.supportId);
 assert.equal(state.target,era);closeEnough(state.blend,era,.002);assert.equal(state.weather.period,period);assert(state.drawCalls>0);
 const shot=writeData(path.join(dir,label+'-actual.png'),image,'png');assert(shot.bytes>10000,'Unexpectedly small walking capture');
 return {label,...state,shot};
}
async function run(browser,file,id){
 const dir=path.join(out,id);fs.mkdirSync(dir,{recursive:true});const result={id,file,sha256:fileHash(file),captures:[],errors:[]};report.runs.push(result);save();
 const ctx=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'reduce',acceptDownloads:true});await ctx.setOffline(true);
 const page=await ctx.newPage();page.setDefaultTimeout(timeout);page.on('pageerror',e=>result.errors.push(e.message));page.on('console',e=>{if(e.type()==='error')result.errors.push(e.text());});
 try{
  await page.goto(pathToFileURL(file).href+query);await waitOverview(page);
  await page.locator('#oa-day').click();await page.locator('#oa-home').click();await choose(page,'Gate 2');await page.locator('#oa-close').click();
  await page.locator('#oa-minus').click();await page.locator('#oa-minus').click();await pan(page,'Left',5);await pan(page,'Up',2);
  result.captures.push(await aerialProof(page,dir,'citc-gate2-day'));save();
  await page.locator('#oa-home').click();await choose(page,'Taman Melati');await page.locator('#oa-close').click();
  await page.locator('#oa-plus').click();await pan(page,'Right',10);await pan(page,'Down',4);result.melatiDrag=await rotateUp(page,40);
  result.captures.push(await aerialProof(page,dir,'melati-cantilever-day'));save();
  await choose(page,'Taman Melati');await page.locator('#oa-walk').click();
  await page.waitForFunction(()=>window.__campus?.still&&document.querySelector('#campus-portal').hidden&&!document.querySelector('#loading-view')?.open&&!window.__campus.state().paused,null,{timeout});
  result.renderer=await page.evaluate(()=>{const g=window.__audit.renderer.getContext(),ext=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:g.RENDERER);});
  result.captures.push(await walkingProof(page,dir,'melati-walk-2026-day',0,'day'));save();
  // The game's documented walking L toggle transitions day → dusk → night.
  // This uses the actual input handlers; night may intentionally be wet.
  for(const period of ['dusk','night']){
   await page.evaluate(()=>dispatchEvent(new KeyboardEvent('keydown',{key:'l',code:'KeyL',bubbles:true})));
   await page.waitForFunction(p=>window.__campus.state().tourWeather.period===p,period,{timeout});
  }
  result.captures.push(await walkingProof(page,dir,'melati-walk-2026-night',0,'night'));save();
  result.captures.push(await walkingProof(page,dir,'melati-walk-2126-night',1,'night'));save();
  assert.deepEqual(result.errors,[]);result.pass=true;save();
 }catch(e){result.failure=e.message;result.pass=false;save();throw e;}finally{await ctx.close();}
}
(async()=>{
 assert(candidate,'Provide immutable candidate QA pack as second argument');assert.notEqual(baseline,candidate);assert.equal(fileHash(baseline),expectedBaseline,'Pre-change baseline SHA256 mismatch');
 fs.mkdirSync(out,{recursive:true});save();
 const args=['--no-sandbox','--disable-dev-shm-usage',...(software?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']:[])];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args});
 try{await run(b,baseline,'before');await run(b,candidate,'after');}finally{await b.close();}
 const [old,now]=report.runs;
 for(let i=0;i<old.captures.length;i++){
  const a=old.captures[i],b=now.captures[i];assert.equal(a.label,b.label);assert.deepEqual(Object.keys(a.pose),Object.keys(b.pose));
  const delta={};for(const key of Object.keys(a.pose)){
   if(typeof a.pose[key]==='number'){delta[key]=Math.abs(a.pose[key]-b.pose[key]);closeEnough(a.pose[key],b.pose[key],a.pose.mode==='3D'?1e-8:.002);}else assert.equal(a.pose[key],b.pose[key]);
  }
  report.comparisons.push({label:a.label,delta,pixelsIdentical:a.shot.sha256===b.shot.sha256});
 }
 const frames=now.captures.filter(c=>c.label.startsWith('melati-walk-'));
 for(const frame of frames){assert(frame.fixtures.length>0,'Candidate lacks tagged fixture materials');assert(frame.fixturesInFrame.length>0,'Actual fixture center not projected into walking camera');for(const m of frame.fixtures){if(frame.label==='melati-walk-2026-night')assert(m.emissiveIntensity>.1,'Present night fixture unpowered');else closeEnough(m.emissiveIntensity,0,.001);}}
 for(const frame of frames.slice(1)){for(const k of ['x','y','z','eyeY','yaw','pitch','renderYaw','renderPitch','fov'])closeEnough(frame.pose[k],frames[0].pose[k],.002);}
 report.pass=true;save();console.log(JSON.stringify({output:out,comparisons:report.comparisons,fixtures:frames.map(({label,fixtures,fixturesInFrame})=>({label,fixtures,projectedFixtureCount:fixturesInFrame.length}))},null,2));
})().catch(e=>{report.pass=false;report.failure=e.message;if(fs.existsSync(out))save();console.error(e);process.exitCode=1;});
