// Actual packed QA scene; only the QA harness toggles cull flags to measure
// exact same-pose rendering. Production has no user-facing override.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const file=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]),expect=process.env.SKIN_EXPECT||'baseline';
const full=process.env.SKIN_FULL==='1',viewport={width:480,height:300};fs.mkdirSync(out,{recursive:true});
const report={file:path.basename(file),sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),viewport,expect,tier:full?'full':'lite',errors:[]};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport,reducedMotion:'reduce'});await page.context().setOffline(true);page.on('pageerror',e=>report.errors.push(e.message));page.setDefaultTimeout(240000);
  await page.goto(pathToFileURL(file).href+'?qa=1&stills=1&fast=1&autostart=1&look=original'+(full?'':'&lite=1'),{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__campus?.state&&window.__campus.state().campusLife.model==='ready');
  // Same real Rimba route setup as the existing arrival proof. The scan
  // advances only normal game ticks and restores actual WebGL for the test.
  report.stage=await page.evaluate(()=>{
   const q=window.__campus,n=q.arrivals().find(a=>a.key==='rimba'),renderer=window.__audit.renderer,original=renderer.render;
   if(!n?.ready)throw Error('Rimba unavailable');q.freeze(true);if(!q.teleport(-114,18.3,'ground'))throw Error('staging blocked');q.view(0,.045);q.resized(320,200);q.step(16);
   renderer.render=()=>{};try{for(let i=0;i<900;i++){for(const a of q.state().campusLife.visibleActors.filter(a=>a.location==='Rimba walk'&&a.role==='walk')){
    if(Math.hypot(a.x-n.x,a.z-n.z)<=.42&&a.distance>2.35)return {id:a.id,steps:i,arrival:n};
   }q.step(55);}throw Error('no scheduled Rimba walker');}finally{renderer.render=original;}
  });
  report.arrival=await page.evaluate(({id,viewport})=>{
   const q=window.__campus;document.querySelector('#oa-guide').click();const guide=document.querySelector('#guide-dialog'),directory=guide.querySelector('.atlas-index');if(directory?.getAttribute('aria-expanded')!=='true')directory?.click();
   const b=guide.querySelector('[data-guide-travel="rimba"]');if(!guide.open||!b||b.disabled)throw Error('normal guide unavailable');b.click();
   q.resized(viewport.width,viewport.height);q.step(16);for(let i=0;i<10;i++)q.step(40);
   const s=q.state(),a=s.campusLife.visibleActors.find(a=>a.id===id);if(!a)throw Error('arrival actor not visible');
   return {x:s.x,y:s.y,z:s.z,support:s.supportId,actor:a,skinCulling:s.campusLife.skinCulling};
  },{id:report.stage.id,viewport});
  const result=await page.evaluate(({actorId,full})=>{
   const q=window.__campus,{T,scene,renderer}=window.__audit,people=scene.getObjectByName('Present-era 3D students');
   if(!people)throw Error('actual student group not found');
   let mainCamera=null,activeMode='normal',draws=0,triangles=0,hookMs=[],wrapped=new Map();
   const previous=scene.onBeforeRender;
   const visible=(o)=>{for(let p=o;p&&p!==scene;p=p.parent)if(!p.visible)return false;return true;};
   const list=()=>{const meshes=[];people.traverse(o=>{if(o.isSkinnedMesh&&visible(o))meshes.push(o);});return meshes;};
   const instrument=()=>{for(const m of list())if(!wrapped.has(m)){
    const before=m.onBeforeRender;wrapped.set(m,before);
    m.onBeforeRender=function(r,s,c,g,mat,group){
     draws++;triangles+=(group?.count??g.index?.count??g.attributes.position.count)/3;
     before?.call(this,r,s,c,g,mat,group);
    };
   }};
   scene.onBeforeRender=function(r,s,c,target){
    const t=performance.now();previous?.call(this,r,s,c,target);hookMs.push(performance.now()-t);
    if(!mainCamera)mainCamera=c;
    if(activeMode==='unculled')for(const m of list())m.frustumCulled=false;
   };
   const frames=[],images={};const point=new T.Vector3();
   try{
    const first=q.state(),actor=first.campusLife.visibleActors.find(a=>a.id===actorId);
    const centerYaw=Math.atan2(first.x-actor.x,first.z-actor.z);
    for(const [name,angle] of (full?[['face',0],['right',Math.PI*.5],['away',Math.PI]]:[['face',0],['right',Math.PI*.5],['away',Math.PI],['left',-Math.PI*.5],['diagonal',Math.PI*.75]])){
     q.view(centerYaw+angle,.03);mainCamera=null;activeMode='normal';q.step(16);
     if(!mainCamera)throw Error('actual camera unavailable');
     const meshes=list();instrument();const flags=meshes.map(m=>m.frustumCulled),camera=mainCamera;
     // Prove every actual skinned vertex is contained by the exact world
     // sphere Three will use for every render camera.
     let checked=0,maxOutside=0;
     for(const m of meshes)if(m.frustumCulled){
      const bound=m.boundingSphere.clone().applyMatrix4(m.matrixWorld);
      for(let i=0;i<m.geometry.attributes.position.count;i++){
       m.getVertexPosition(i,point).applyMatrix4(m.matrixWorld);
       maxOutside=Math.max(maxOutside,bound.distanceToPoint(point));checked++;
      }
     }
     const draw=(mode,capture)=>{
      activeMode=mode;draws=0;triangles=0;hookMs=[];mainCamera=camera;
      for(let i=0;i<meshes.length;i++)meshes[i].frustumCulled=mode==='unculled'?false:flags[i];
      const start=performance.now();renderer.render(scene,camera);const submissionMs=performance.now()-start;
      const image=capture?renderer.domElement.toDataURL('image/png'):null;
      return {draws,triangles,submissionMs,hookMs,rendererInfo:{calls:renderer.info.render.calls,triangles:renderer.info.render.triangles},image};
     };
     // Both draws use exactly the same real scene pose/camera and no cycle
     // step between them. This is actual direct WebGL rendering in QA, not a
     // separate synthetic reconstruction or a hardware FPS benchmark.
     const unculled=draw('unculled',name==='face'||name==='away'),bounded=draw('normal',name==='face'||name==='away');
     if(unculled.image)images[name]={unculled:unculled.image,bounded:bounded.image};delete unculled.image;delete bounded.image;
     frames.push({name,meshes:meshes.length,boundedMeshes:flags.filter(Boolean).length,checked,maxOutside,unculled,bounded,actors:q.state().campusLife.visibleActors.map(a=>({id:a.id,x:a.x,y:a.y,z:a.z,role:a.role}))});
     for(let i=0;i<meshes.length;i++)meshes[i].frustumCulled=flags[i];
    }
    return {frames,images,skinCulling:q.state().campusLife.skinCulling};
   }finally{activeMode='normal';scene.onBeforeRender=previous;for(const [m,b] of wrapped)m.onBeforeRender=b;}
  },{actorId:report.stage.id,full});
  const {images,...data}=result;report.render=data;
  for(const [name,pair] of Object.entries(images)){for(const [mode,img] of Object.entries(pair)){assert(img.startsWith('data:image/png;base64,'));const buf=Buffer.from(img.split(',')[1],'base64');fs.writeFileSync(path.join(out,name+'-'+mode+'.png'),buf);report.render.frames.find(f=>f.name===name)[mode].pngSHA=crypto.createHash('sha256').update(buf).digest('hex');}}
  if(expect==='fixed'){
   assert(data.frames.every(f=>f.boundedMeshes>0&&f.checked>0&&f.maxOutside<=1e-6),'a real vertex is not bounded or real culling inactive');
   assert(data.frames.some(f=>f.bounded.draws<f.unculled.draws),'no actual student draw reduction');
   assert(data.frames.some(f=>f.bounded.draws>0),'facing visible student disappeared');
  }
  assert.deepEqual(report.errors,[]);report.pass=true;
 }catch(e){report.pass=false;report.failure=e.stack;console.error(e.message);process.exitCode=1;}finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();}
 console.log(JSON.stringify({pass:report.pass,arrival:report.arrival,frames:report.render?.frames.map(f=>({name:f.name,meshes:f.meshes,boundedMeshes:f.boundedMeshes,checked:f.checked,maxOutside:f.maxOutside,unculled:f.unculled.draws,bounded:f.bounded.draws,triangles:[f.unculled.triangles,f.bounded.triangles],pixels:f.unculled.pngSHA&&f.unculled.pngSHA===f.bounded.pngSHA})),failure:report.failure}));
})().catch(e=>{console.error(e);process.exitCode=2});
