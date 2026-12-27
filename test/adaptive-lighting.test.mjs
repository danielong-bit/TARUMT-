import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {cameraFilm} from '../src/film.mjs';
import {createCinematic} from '../src/cinematic.mjs';

// Record the actual render targets and material settings, including frames
// where the exposure pass is intentionally skipped.
function recorder(){
 const size=new T.Vector2(1920,1080),camera=new T.PerspectiveCamera(65,16/9,.065,1250);
 const world=new T.Scene(),passes=[];
 let target=null;
 const renderer={
  extensions:{has:key=>key==='EXT_color_buffer_float'},
  autoClear:true,autoClearColor:true,autoClearDepth:true,clears:0,
  clear(){this.clears++;},
  getDrawingBufferSize:v=>v.copy(size),
  getRenderTarget:()=>target,setRenderTarget:t=>{target=t;},
  render(scene){
   const material=scene===world?null:scene.children[0].material;
   passes.push({target,material,width:target?.width,height:target?.height});
  }
 };
 const film=cameraFilm(T,renderer,camera);
 function draw(tier,power=1){
  passes.length=0;
  film.render(world,{dt:1/60,tier,power});
  return passes;
 }
 return {film,draw,size,renderer,camera};
}

test('DPR tiers resize only intermediate effects, preserving the scene and exposure history',()=>{
 const {film,draw,size,renderer}=recorder();
 const first=draw(0),rt=first[0].target,history=first.at(-2).target;
 const materials=first.map(p=>p.material);
 assert.equal(first.length,7);
 assert.equal(first[1].target.texture.format,T.RGFormat);
 assert.equal(first[1].target.texture.type,T.HalfFloatType);
 assert.equal(first[1].target.depthBuffer,false);
 assert.equal(first.at(-2).material.uniforms.fresh.value,1);
 assert.equal(first.at(-1).material.uniforms.meterTex.value,history.texture);
 assert.equal(first.at(-1).target,null);
 assert.equal(first[3].material.uniforms.compact.value,false);
 let invalidations=0;
 for(const item of [rt,history])item.addEventListener('dispose',()=>invalidations++);
 for(const [tier,w,h] of [[1,640,360],[2,480,270],[3,480,270],[0,960,540]]){
  const frame=draw(tier);
  assert.equal(frame[0].target,rt);
  assert.deepEqual([rt.width,rt.height],[1920,1080]);
  assert.equal(invalidations,0);
  if(tier===1){
   const meter=frame.at(-2).material.uniforms;
   assert.equal(meter.prev.value,history.texture);
   assert.equal(meter.fresh.value,0);
  }
  for(let i=1;i<=4;i++){
   assert.equal(frame[i].material,materials[i]);
   assert.deepEqual([frame[i].width,frame[i].height],[w,h]);
   assert.equal(frame[i].material.version,0);
  }
  assert.equal(frame[3].material.uniforms.compact.value,tier>0);
  assert.equal(frame[3].target.texture,frame[4].material.uniforms.tex.value);
  assert.equal(frame[4].target.texture,frame.at(-1).material.uniforms.bloomTex.value);
  assert.equal(frame[1].target.texture,frame.at(-1).material.uniforms.fxTex.value);
  assert.equal(frame.at(-1).target,null);
 }
 assert.equal(renderer.clears,0);
 const frame=draw(2),fx=frame[1].target;
 fx.addEventListener('dispose',()=>invalidations++);
 for(let i=0;i<50;i++)draw(i%2?2:3,i%2?.58:1);
 assert.equal(invalidations,0,'short-lived power changes must not rebuild targets');
 renderer.autoClear=false;
 size.set(1,3);
 for(const {target} of draw(3).slice(1,5))assert.deepEqual([target.width,target.height],[1,1]);
 assert.equal(renderer.clears,1);
 film.dispose();
});

test('Lite and devices without floating-point render targets still bypass all film passes',()=>{
 const {film,camera,renderer}=recorder();
 assert.equal(cameraFilm(T,renderer,camera,{lite:true}),null);
 renderer.extensions.has=()=>false;
 assert.equal(cameraFilm(T,renderer,camera),null);
 film.dispose();
});

test('filtered sun shadows adjust through a shared tier uniform without changing material programs',()=>{
 for(const lite of [true,false]){
  const scene=new T.Scene(),sun=new T.DirectionalLight(),geometry=new T.PlaneGeometry();
  const materials=[new T.MeshStandardMaterial(),new T.MeshLambertMaterial()];
  sun.castShadow=true;
  scene.add(new T.Mesh(geometry,materials));
  const air=createCinematic(T,{scene,sun,lite,adaptive:true,samples:8});
  const shaders=materials.map((m,i)=>{
   const shader={fragmentShader:T.ShaderLib[i?'lambert':'standard'].fragmentShader,uniforms:{}};
   m.onBeforeCompile(shader);
   return shader;
  });
  const tier=shaders[0].uniforms.uCampusTier;
  assert.equal(tier,shaders[1].uniforms.uCampusTier);
  const keys=materials.map(m=>[m.version,m.customProgramCacheKey()]);
  for(const {fragmentShader:s} of shaders){
   assert.match(s,/uniform int uCampusTier;/);
   assert.match(s,/uCampusTier >= 2[\s\S]*texture\(shadowMap, shadowCoord.xyz\)/);
   assert.ok(s.includes('vogelDiskSample( 4, 5, phi )'));
   if(lite)assert.doesNotMatch(s,/liveTaps/);
   else assert.match(s,/airReach \/ float\(liveTaps\)/);
  }
  for(const n of [0,1,2,3,1,0]){
   air.update(.35,true,0,n);
   air.setShafts(false);air.setShafts(true);
   assert.equal(tier.value,n);
   if(!lite)assert.equal(shaders[0].uniforms.uAirScale.value,1);
   assert.deepEqual(materials.map(m=>[m.version,m.customProgramCacheKey()]),keys);
  }
  air.dispose();
  geometry.dispose();materials.forEach(m=>m.dispose());
 }
});
