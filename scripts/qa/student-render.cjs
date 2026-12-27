// node scripts/qa/student-render.cjs original.glb optimized.glb [picture-directory]
// Exercise the game's actual browser decoder, rig, materials and Walk animation.
const {chromium}=require('playwright');
const {buildSync}=require('esbuild');
const {readFileSync,mkdirSync,writeFileSync}=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');

async function run(){
 const [before,after,pictures]=process.argv.slice(2);
 assert.ok(before&&after,'Pass the original and candidate GLBs');
 const script=buildSync({stdin:{resolveDir:process.cwd(),contents:`
  import * as T from 'three';
  import {prepareStudentModel} from './src/life-student-model.mjs';
  window.studentTest={T,prepareStudentModel};
 `},bundle:true,write:false,platform:'browser'}).outputFiles[0].text;
 const files={'/before.glb':readFileSync(before),'/after.glb':readFileSync(after)};
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,
  args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200));});
  await page.route('http://127.0.0.1/**',route=>{
   const path=new URL(route.request().url()).pathname;
   if(path==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Student model comparison</title>'});
   if(files[path])return route.fulfill({contentType:'model/gltf-binary',body:files[path]});
   return route.abort();
  });
  await page.goto('http://127.0.0.1/');
  await page.addScriptTag({content:script});
  const {stats,images}=await page.evaluate(async capture=>{
   const {T,prepareStudentModel}=window.studentTest;
   const w=440,h=600,scene=new T.Scene();
   const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
   renderer.setSize(w,h);
   renderer.toneMapping=T.ACESFilmicToneMapping;
   renderer.setClearColor(0xe4efec);
   const gl=renderer.getContext();
   const key=new T.DirectionalLight(0xfff3da,2.3),rim=new T.DirectionalLight(0xd4e7ff,1.4);
   key.position.set(2,4,3);rim.position.set(-3,1,-2);
   scene.add(key,rim,new T.HemisphereLight(0xffffff,0xdad6de,1.9));
   const rigs=await Promise.all(['before','after'].map(tag=>prepareStudentModel(T,'/'+tag+'.glb')));
   const actors=rigs.map(rig=>rig.instantiate());
   const images={},stats={views:0,pixels:0,changed:0,maxDelta:0,minVisible:Infinity,triangles:[]};
   // In the export 1,224 dressBack vertices coincide with dress vertices.
   // The original decoded their maps independently. Its two possible draw
   // orders can give different pixels even when compared against itself.
   // Use the glTF mesh order (also used by multiplayer wardrobe clones) for
   // the reference only. Let the candidate render exactly as it does in game.
   actors[0].wrapper.traverse(o=>{if(o.material?.name==='dressBack')o.renderOrder=1;});
   for(const actor of actors){
    actor.wrapper.scale.setScalar(1.67/rigs[0].originalHeight);
    scene.add(actor.wrapper);
   }
   for(const framing of ['walk','detail'])for(const angle of [0,60,180,270]){
    const close=framing==='detail',y=close?1.46:.85,dy=close?.32:.96,dx=dy*w/h;
    const camera=new T.OrthographicCamera(-dx,dx,dy,-dy,.01,10);
    const yaw=angle*Math.PI/180;
    camera.position.set(4*Math.sin(yaw),y+.06,4*Math.cos(yaw));
    camera.lookAt(0,y,0);
    for(const step of close?[0]:[0,1,2,3]){
     const frames=actors.map((actor,i)=>{
      actors.forEach((a,j)=>a.wrapper.visible=j===i);
      actor.mixer.setTime(step*rigs[0].walk.duration/4);
      renderer.render(scene,camera);
      const frame=new Uint8Array(w*h*4);
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,frame);
      if(!stats.views)stats.triangles.push(renderer.info.render.triangles);
      if(capture&&!step)images[(i?'after':'before')+'-'+framing+'-'+angle]=renderer.domElement.toDataURL();
      return frame;
     });
     const [a,b]=frames;
     let visible=0;
     for(let i=0;i<a.length;i+=4){
      if(a[i]!==a[0]||a[i+1]!==a[1]||a[i+2]!==a[2])visible++;
      const diff=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]),Math.abs(a[i+3]-b[i+3]));
      if(diff)stats.changed++;
      stats.maxDelta=Math.max(stats.maxDelta,diff);
     }
     stats.minVisible=Math.min(stats.minVisible,visible);
     stats.views++;stats.pixels+=w*h;
    }
   }
   actors.forEach(a=>a.clear());rigs.forEach(r=>r.dispose());renderer.dispose();
   return {stats,images};
  },!!pictures);
  if(pictures){
   mkdirSync(pictures,{recursive:true});
   for(const [name,png] of Object.entries(images))writeFileSync(join(pictures,name+'.png'),Buffer.from(png.split(',')[1],'base64'));
  }
  console.log(JSON.stringify(stats));
  assert.deepEqual(errors,[]);
  assert.ok(stats.minVisible>10000&&stats.triangles[0]>0,'Empty reference frame');
  assert.equal(stats.triangles[1],stats.triangles[0]);
  assert.equal(stats.changed,0);
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
