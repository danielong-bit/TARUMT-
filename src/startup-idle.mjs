import {primeEraPreview} from './era-preview.mjs';
import {drainGpu,hasUploaded,rememberUpload,MAP_KEYS,waitIdle,textureBytes,materialsOf} from './startup-resources.mjs';
import {programSignature} from './startup-materials.mjs';
import {shadowViews,settlePrograms,buildLightScene,visibleLights,compileSlices} from './startup-programs.mjs';

const firstVisit=new WeakSet(),gateRequests=new WeakMap(),deferred=new WeakMap();
export function expectGate(renderer){firstVisit.add(renderer);}
export function beginGate(renderer,{primeTurn=false}={}){
 if(firstVisit.has(renderer))gateRequests.set(renderer,primeTurn);
}
export function endGate(renderer,entered=false){
 gateRequests.delete(renderer);
 if(entered)firstVisit.delete(renderer);
 else deferred.delete(renderer);
}
export const preparingGate=renderer=>gateRequests.has(renderer);
export const primingTurn=renderer=>gateRequests.get(renderer)===true;
export function deferTurn(renderer,near,upcoming,visible){
 const visibleSet=new Set(visible);
 deferred.set(renderer,near.filter(o=>!visibleSet.has(o)).concat(upcoming));
}

// Progressively warm remaining campus textures and unique shader variants during
// sustained idle time so teleports and era switches do not stall active walking
// on Windows ANGLE/D3D11 FXC shader links.
export async function warmCampusIdle(T, renderer, scene, camera, offscreen, { isStopped = () => false, isBusy = () => false, software = false, priorityRoots = [], idleMs = software ? 120 : 800, skipShadowPrecompile = !software, batchSize = software ? 4 : 2 } = {}) {
 const gl = renderer.getContext();
 if (isStopped() || gl.isContextLost()) return;
 const wait = (ms) => software ? new Promise(resolve => setTimeout(resolve, ms)) : waitIdle(ms);
 const halted=()=>isStopped()||gl.isContextLost();
 const pauseBetween=(ms)=>new Promise(resolve=>setTimeout(resolve,ms));
 const waitSustainedIdle=async()=>{
  let idleSince=0;
  while(!halted()){
   if(isBusy()){idleSince=0;await pauseBetween(180);continue;}
   const now=performance.now();
   if(!idleSince){idleSince=now;}
   const left=idleMs-(now-idleSince);
   if(left<=0)return true;
   await pauseBetween(Math.min(180,Math.max(24,left)));
  }
  return false;
 };
 const quiet=async()=>{while(isBusy()&&!halted())await wait(140);return !halted();};
 // Recheck after the delay, not before it. A user can start turning while
 // the idle timer is pending or while the previous upload fence retires.
 const permit=async()=>{await wait(software?90:60);return quiet();};

 const pendingMaps = [], mapSeen = new Set();
 const pendingMeshes = [], shaderSeen = new Set();
 const collect = o => {
  if (!(o.isMesh || o.isLine || o.isPoints) || !o.material) return;
  const mats = materialsOf(o);
  for (let i = 0; i < mats.length; i++) {
   const m = mats[i];
   for (let j = 0; j < MAP_KEYS.length; j++) {
    const map = m[MAP_KEYS[j]];
    if (map?.image && !map.isRenderTargetTexture && !hasUploaded(renderer,map) && !mapSeen.has(map)) {
     mapSeen.add(map);
     pendingMaps.push(map);
    }
   }
   if (m.isShaderMaterial && m.uniforms) {
    for (const u of Object.values(m.uniforms)) {
     const map = u?.value;
     if (map?.isTexture && map.image && !map.isRenderTargetTexture && !hasUploaded(renderer,map) && !mapSeen.has(map)) {
      mapSeen.add(map);
      pendingMaps.push(map);
     }
    }
   }
   const key=programSignature(o,m);
   if (!shaderSeen.has(key)) {
    shaderSeen.add(key);
    pendingMeshes.push(o);
   }
  }
 };
 // After landing, submit the two era layouts before the whole-campus
 // texture queue. Skip on software GL and while the overview owns the scene.
 if(!software&&!firstVisit.has(renderer)&&!gateRequests.has(renderer)){
  // requestIdleCallback can starve while the campus is animating. Give
  // the reveal a paint, then yield between small batches on the timer.
  await primeEraPreview(T,renderer,scene,camera,offscreen,priorityRoots,halted,isBusy,pauseBetween);
 }
 // Wait for sustained idle before starting the background traversal.
 if(!await waitSustainedIdle())return;
 // Don't traverse the whole campus in the same task as the first walk.
 const visited=new Set();
 // At startup the walk camera is already at Gate 1. Prioritize that
 // frustum while the visitor explores the map, ahead of the hidden era.
 const overview=firstVisit.has(renderer)&&!gateRequests.has(renderer);
 let frustum;
 if(overview){
  scene.updateMatrixWorld();
  camera.updateMatrixWorld();
  frustum=new T.Frustum().setFromProjectionMatrix(
   new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));

 }
 const turns=deferred.get(renderer)??[];
 const stack=overview?[scene]:[scene,...priorityRoots.slice().reverse(),...turns.slice().reverse()].filter(Boolean);
 while(stack.length){
  await wait(software?40:16);
  if(halted())return;
  if(isBusy()){if(!await waitSustainedIdle())return;continue;}
  const start=performance.now();
  do{
   const object=stack.pop();
   if(visited.has(object))continue;
   if(overview&&!object.visible)continue;
   visited.add(object);
   if(!overview||object.isMesh&&object.layers.test(camera.layers)&&
      (!object.frustumCulled||frustum.intersectsObject(object)))collect(object);
   for(let k=object.children.length-1;k>=0;k--)stack.push(object.children[k]);
  }while(stack.length&&performance.now()-start<4);
 }
 if(turns.length)deferred.delete(renderer);
 async function upload(){
  if(!renderer.initTexture||!pendingMaps.length)return;
  let idx = 0;
  const maxBytes = software ? 2*1024*1024 : 1536*1024;
  while (idx < pendingMaps.length) {
   await wait(software ? 40 : 48);
   if (halted()) return;
   if (isBusy()) { if(!await waitSustainedIdle())return; continue; }
   const sliceStart = performance.now();
   let queued=0;
   while (idx < pendingMaps.length) {
    const map = pendingMaps[idx++];
    if (!hasUploaded(renderer,map)) {
     renderer.initTexture(map);
     rememberUpload(renderer,map);
     queued+=textureBytes(map);
    }
    if (queued>=maxBytes||performance.now() - sliceStart > 4) break;
   }
   if(queued)await drainGpu(gl);
  }
 }
 const programsFirst=overview||turns.length>0;
 if(!programsFirst)await upload();
 if(halted())return;
 if (typeof renderer.compile === 'function' && pendingMeshes.length) {
  const batch = new T.Group();
  const target = offscreen ? new T.WebGLRenderTarget(1, 1) : null;
  const idleLights = renderer.info?.programs ? visibleLights(scene, camera) : null;
  const idleScene = idleLights ? buildLightScene(T, scene, idleLights) : scene;
  // On hardware ANGLE/D3D11, compiling 8 meshes synchronously can block for 1-5s;
  // trickle 1-2 unique variants per sustained idle slice so frames stay smooth.
  const step = Math.max(1, batchSize);
  try {
   for (let i = 0; i < pendingMeshes.length; i += step) {
    await wait(software ? 60 : 80);
    if (halted()) return;
    if (isBusy() && !await waitSustainedIdle()) return;
    const slice = pendingMeshes.slice(i, i + step);
    const masks = slice.map(o => o.layers.mask);
    const vis = slice.map(o => o.visible);
    const previous = renderer.getRenderTarget();
    try {
     for (let k = 0; k < slice.length; k++) { slice[k].layers.mask = 1; slice[k].visible = true; }
     batch.children = slice.map(o=>o.children.length?Object.assign(Object.create(o),{children:[]}):o);
     renderer.setRenderTarget(target);
     renderer.compile(batch, camera, idleScene);
    } finally {
     renderer.setRenderTarget(previous);
     for (let k = 0; k < slice.length; k++) { slice[k].layers.mask = masks[k]; slice[k].visible = vis[k]; }
     batch.children = [];
    }
    if(renderer.info?.programs){
     if(!await permit())return;
     await settlePrograms(renderer,gl,halted,permit,software,quiet);
    }
   }
   // Shadow depth variants are cheap on demand during real shadow passes; skip
   // precompiling them in the live walking loop on hardware to avoid FXC hitches.
   if(!skipShadowPrecompile&&renderer.info?.programs&&renderer.shadowMap?.enabled){
    const shadowTarget=target??new T.WebGLRenderTarget(1,1);
    const shadowLighting={scene:idleScene,key:'idle'};
    try{
     for(let i=0;i<pendingMeshes.length;i+=step){
      await wait(software?60:80);
      if(!await waitSustainedIdle())return;
      const depth=await shadowViews(T,renderer,scene,camera,pendingMeshes.slice(i,i+step),true,halted,idleLights);
      if(!isBusy()&&depth.views.length){
       await compileSlices(T,renderer,scene,camera,depth.views,shadowTarget,{depth:true,stopped:halted,lighting:shadowLighting});
       if(!await permit())return;
       await settlePrograms(renderer,gl,halted,permit,software,quiet);
      }
     }
    }finally{if(shadowTarget!==target)shadowTarget.dispose();}
   }
  } finally {
   target?.dispose();
  }
 }
 if(programsFirst&&!halted())await upload();
}
