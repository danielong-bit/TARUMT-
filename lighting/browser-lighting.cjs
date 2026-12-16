// Optional true WebGL check; uses a temporary, instrumented Vite build only.
// Run with Playwright available; CHROMIUM_PATH may point to a local Chromium.
const {chromium}=require('playwright');
const {mkdtempSync,writeFileSync,rmSync}=require('node:fs');
const {join,resolve}=require('node:path');
const {tmpdir}=require('node:os');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
  const root=resolve(__dirname,'..'),tmp=mkdtempSync(join(tmpdir(),'campus-preview-'));
  const {build}=await import('vite');
  process.env.TAR_QA='1';
  const sample=process.argv.includes('--samples-only');
  const only=process.argv.includes('--geometry-only');
  const audit=only||process.argv.includes('--geometry');
  const capture=audit?await import('./surface-scene.mjs'):null;
  const result=await build({root,logLevel:'error',build:{write:false,minify:false},
    plugins:[{name:'temp-local-light-check',enforce:'pre',transform(code,id){
      if(!id.endsWith('/src/main.mjs'))return;
      if(sample)return "import {checkSampling} from '../lighting/verify-sampling.mjs';window.__lightingV5=checkSampling();";
      const append=`
if(qa) window.__lightingV5=()=>{
  const gl=renderer.getContext();
  const programs=renderer.info.programs.map(o=>o.program).filter(Boolean);
  const used=(s)=>programs.filter(o=>gl.getUniformLocation(o,s)!==null).length;
  return {
    webgl:gl.getParameter(gl.VERSION),error:gl.getError(),
    film:!!film,litMaterials:baked.materialCount,floor:baked.surfaceMaterialCount,volume:baked.volumeMaterialCount,
    linked:programs.every(o=>gl.getProgramParameter(o,gl.LINK_STATUS)),
    activeFloor:used('uWalkLightmap'),activeVolume:used('uWalkVolume'),
    programCount:programs.length
  };
};`;
      if(audit){
        const anchor='function batchFlatBoxes(group){';
        if(!code.includes(anchor))throw Error('Geometry QA hook is stale');
        if(only)code=code.slice(0,code.indexOf(anchor))+anchor+'}';
        code=code.replace(anchor,`import {captureBrowserMesh} from '../lighting/mesh-audit.mjs';
          window.__tempCampusTriangles=captureBrowserMesh(T,{scene:common,present,after},${JSON.stringify(capture.crop)});
          ${anchor}`);
      }
      return code+'\n'+(only?'window.__lightingV5=true;':append);
    }}]});
  const files=(Array.isArray(result)?result[0]:result).output;
  const js=files.find(o=>o.type==='chunk'&&o.isEntry).code;
  const css=files.find(o=>o.fileName.endsWith('.css'))?.source||'';
  const pageSource=files.find(o=>o.fileName==='index.html').source
    .replace(/<script type="module"[^>]+src="[^"]+"><\/script>/,()=>'<script type="module">'+js.replace(/<\/script/ig,'<\\/script')+'</script>')
    .replace(/<link rel="stylesheet"[^>]+href="[^"]+">/,()=>'<style>'+css+'</style>');
  const html=join(tmp,'preview.html');writeFileSync(html,pageSource);
  let browser;
  try{
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
      args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--no-zygote','--single-process']});
    const p=await browser.newPage({viewport:{width:720,height:405},deviceScaleFactor:1});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
    p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,2600));}});
    await p.goto(pathToFileURL(html).href+'?qa=1&stills=1&fast=1',{timeout:150000});
    await p.waitForFunction(()=>!!window.__lightingV5,null,{timeout:150000});
    if(sample){
      const q=await p.evaluate(()=>window.__lightingV5);console.log('Numerical volume and floor GPU checks:',q);
      assert(q.samples>=28&&q.partialCoverage>0&&q.maxByteError<=2&&q.glError===0);
      assert(q.floor.samples===24&&q.floor.maxByteError<=2&&q.floor.glError===0);
      assert.deepEqual(errors,[]);return;
    }
    if(audit){
      const browserMesh=await p.evaluate(()=>window.__tempCampusTriangles);
      const {compareBrowserMesh}=await import('./mesh-audit.mjs');
      const bushes={};
      const geometry=compareBrowserMesh(await import('three'),capture.capture(bushes),browserMesh,bushes);
      console.log('Browser triangle overlap',JSON.stringify(geometry));
      for(const q of Object.values(geometry)){
        assert.equal(q.missingNonBush,0,'A non-shrub triangle no longer matches the browser');
        assert(q.extraNonBush<=12,'Unexpected extra browser architecture');
      }
      if(only){assert.deepEqual(errors,[]);return;}
    }
    for(const [name,x,z,yaw,pitch,era] of [
      ['gate',-23,60,-.3,-.12,0],
      ['bayu',1.15,18.8,.12,-.13,0],
      ['gate-after',-23,60,-.3,-.12,1],
      ['bayu-after',1.15,18.8,.12,-.13,1],
      ['gate-mid',-23,60,-.3,-.12,.5]
    ]){
      const shot=await p.evaluate(pose=>{
        __campus.still(...pose,720,405);
        const state=__campus.state(),canvas=document.querySelector('#world canvas');
        const jpg=canvas.toDataURL('image/jpeg',.91).split(',')[1];
        return {x:state.x,z:state.z,blend:state.blend,diagnostics:__lightingV5(),jpg};
      },[x,z,yaw,pitch,era]);
      const {jpg,...log}=shot;console.log(name,JSON.stringify(log));
      const d=shot.diagnostics;
      assert.equal(shot.x,x);assert.equal(shot.z,z);assert.equal(shot.blend,era);
      assert.equal(d.error,0);assert(d.linked&&d.floor&&d.volume&&d.activeFloor&&d.activeVolume);
      if(process.env.LIGHT_QA_OUT)writeFileSync(join(process.env.LIGHT_QA_OUT,name+'.jpg'),Buffer.from(jpg,'base64'));
    }
    assert.deepEqual(errors,[]);
  }finally{
    if(browser)await browser.close();
    rmSync(tmp,{recursive:true,force:true});
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
