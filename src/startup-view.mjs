import {afterPaint,framePause} from './build-stages.mjs';

// compileAsync normally traverses every mesh, including the hidden era and
// culled interiors. Restrict the warm-up to what the first camera can see.
// Drivers without KHR_parallel_shader_compile can report "ready" while the
// compiler is still running. Never block the UI thread waiting on a fence.
export async function drainGpu(gl){
 if(!gl.fenceSync||gl.isContextLost())return;
 const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
 if(!fence)return;
 try{
  gl.flush();
  const start=performance.now();
  while(!gl.isContextLost()&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){
   if(performance.now()-start>10000)break;
   await afterPaint();
  }
 }finally{gl.deleteSync(fence);}
}

const uploadedMaps=new WeakSet();
// Include the actual surface slots used by the campus. In particular, the
// pool water and metalwork otherwise upload their normal/sky maps at arrival.
const MAP_KEYS=['map','alphaMap','bumpMap','roughnessMap','emissiveMap','normalMap','envMap'];
const waitIdle=(delay)=>typeof globalThis.requestIdleCallback==='function'
 ?new Promise(resolve=>globalThis.requestIdleCallback(()=>resolve(),{timeout:1500}))
 :new Promise(resolve=>setTimeout(resolve,delay));

// Upload only the maps used by the first camera. Without this, the first
// interactive draw also has to transfer all the canvas and raster images.
async function uploadMaps(renderer,view,gl){
 if(!renderer.initTexture)return;
 const seen=new Set();
 let start=performance.now();
 for(const object of view.children){
  for(const material of (Array.isArray(object.material)?object.material:[object.material])){
   for(const key of MAP_KEYS){
    const map=material?.[key];
    if(!map?.image || map.isRenderTargetTexture || seen.has(map) || uploadedMaps.has(map))continue;
    if(gl.isContextLost())return;
    seen.add(map);
    uploadedMaps.add(map);
    renderer.initTexture(map);
    if(performance.now()-start>6){
     await afterPaint();
     start=performance.now();
    }
   }
  }
 }
}

export async function prepareStartupView(T, renderer, scene, camera, offscreen) {
 const gl = renderer.getContext();
 if (gl.isContextLost() || typeof renderer.compileAsync !== 'function') return;
 scene.updateMatrixWorld();
 camera.updateMatrixWorld();
 const frustum = new T.Frustum().setFromProjectionMatrix(
  new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
 );
 const view = new T.Group();
 scene.traverseVisible(o => {
  if (!(o.isMesh || o.isLine || o.isPoints) || !o.layers.test(camera.layers)) return;
  if (o.frustumCulled && !frustum.intersectsObject(o)) return;
  // Read-only references. Object3D.add would reparent live campus geometry.
  view.children.push(o);
 });
 // Environment map preparation can flush pending GPU work. Do it before
 // submitting the other shaders to the driver for parallel compilation.
 view.children.sort((a,b) => Number(!!b.material?.envMap) - Number(!!a.material?.envMap));
 const previous = renderer.getRenderTarget();
 const before=new Set(renderer.info?.programs);
 // Three selects different shader variants for linear offscreen rendering.
 // Match the existing film pass without allocating another full-size buffer.
 const target = offscreen ? new T.WebGLRenderTarget(1,1) : null;
 let ready;
 try {
  // Large submissions can saturate the driver's command buffer and block
  // input. Submit small groups first, yielding with the real target restored.
  // compileAsync then checks the cached programs for the complete view.
  if(view.children.length>64 && renderer.compile){
   const batch=new T.Group();
   let start=performance.now();
   for(let i=0;i<view.children.length;i+=24){
    if(gl.isContextLost())return;
    batch.children=view.children.slice(i,i+24);
    renderer.setRenderTarget(target);
    renderer.compile(batch,camera,scene);
    renderer.setRenderTarget(previous);
    if(performance.now()-start>6){
     await afterPaint();
     start=performance.now();
    }
   }
  }
  if(gl.isContextLost())return;
  renderer.setRenderTarget(target);
  ready = renderer.compileAsync(view, camera, scene);
 } finally {
  renderer.setRenderTarget(previous);
  target?.dispose();
 }
 // A lost context invalidates the programs being polled. Let the recovery
 // handler resume rendering even if the old compile promise never resolves.
 let cancel,aborted=false;
 const lost = new Promise(resolve => { cancel = ()=>{aborted=true;resolve();}; });
 gl.canvas.addEventListener('webglcontextlost', cancel, {once:true});
 try {
  if(gl.isContextLost())return;
  await Promise.race([ready,lost]);
  if(aborted||gl.isContextLost())return;
  const fresh=renderer.info?.programs?.filter(program=>!before.has(program))??[];
  if(fresh.length){
   // Three defers uniform/attribute lookup until the first real draw.
   // Resolve those new programs incrementally, before texture uploads
   // can flush the compiler queue in the middle of a frame.
   await drainGpu(gl);
   const pause=framePause();
   for(const program of fresh){
    if(aborted||gl.isContextLost())return;
    program.getUniforms?.();
    await pause();
   }
  }
  if(aborted||gl.isContextLost())return;
  await uploadMaps(renderer,view,gl);
  await drainGpu(gl);
 } finally {
  gl.canvas.removeEventListener('webglcontextlost', cancel);
 }
}

// Progressively warm remaining campus textures and unique shader variants during
// idle time so first teleports and era switches do not hitch on GPU upload/link.
export async function warmCampusIdle(T, renderer, scene, camera, offscreen, { isStopped = () => false, isBusy = () => false, software = false, priorityRoots = [] } = {}) {
 const gl = renderer.getContext();
 if (isStopped() || gl.isContextLost()) return;
 const wait = (ms) => software ? new Promise(resolve => setTimeout(resolve, ms)) : waitIdle(ms);
 const pendingMaps = [], mapSeen = new Set();
 const pendingMeshes = [], shaderSeen = new Set();
 const collect = o => {
  if (!(o.isMesh || o.isLine || o.isPoints) || !o.material) return;
  const mats = Array.isArray(o.material) ? o.material : [o.material];
  for (let i = 0; i < mats.length; i++) {
   const m = mats[i];
   if (!m) continue;
   let slots = 0;
   for (let j = 0; j < MAP_KEYS.length; j++) {
    const map = m[MAP_KEYS[j]];
    if (map) slots |= 1 << j;
    if (map?.image && !map.isRenderTargetTexture && !uploadedMaps.has(map) && !mapSeen.has(map)) {
     mapSeen.add(map);
     pendingMaps.push(map);
    }
   }
   const key = (m.type ?? '') + '|' + (m.customProgramCacheKey?.() ?? '') + '|' + slots + '|' + (m.side ?? '') + '|' + (m.normalMap ? m.normalMapType : '') + '|' + Number(!!m.transparent) + Number(m.alphaTest > 0) + Number(!!m.vertexColors) + Number(!!o.isInstancedMesh) + Number(!!o.isSkinnedMesh);
   if (!shaderSeen.has(key)) {
    shaderSeen.add(key);
    pendingMeshes.push(o);
   }
  }
 };
 // Don't traverse the whole campus in the same task as the first walk.
 const visited=new Set();
 const stack=[scene,...priorityRoots.slice().reverse()].filter(Boolean);
 while(stack.length){
  await wait(software?60:16);
  if(isStopped()||gl.isContextLost())return;
  if(isBusy()){await new Promise(resolve=>setTimeout(resolve,120));continue;}
  const start=performance.now();
  do{
   const object=stack.pop();
   if(visited.has(object))continue;
   visited.add(object);collect(object);
   for(let k=object.children.length-1;k>=0;k--)stack.push(object.children[k]);
  }while(stack.length&&performance.now()-start<3);
 }
 if (renderer.initTexture && pendingMaps.length) {
  let idx = 0;
  while (idx < pendingMaps.length) {
   await wait(software ? 60 : 16);
   if (isStopped() || gl.isContextLost()) return;
   if (isBusy()) { await new Promise(resolve => setTimeout(resolve, 120)); continue; }
   const sliceStart = performance.now();
   while (idx < pendingMaps.length) {
    const map = pendingMaps[idx++];
    if (!uploadedMaps.has(map)) {
     uploadedMaps.add(map);
     renderer.initTexture(map);
    }
    if (performance.now() - sliceStart > 4) break;
   }
  }
 }
 if (typeof renderer.compile === 'function' && pendingMeshes.length) {
  const batch = new T.Group();
  const target = offscreen ? new T.WebGLRenderTarget(1, 1) : null;
  try {
   for (let i = 0; i < pendingMeshes.length; i += 4) {
    await wait(software ? 90 : 24);
    if (isStopped() || gl.isContextLost()) return;
    while (isBusy()) {
     await new Promise(resolve => setTimeout(resolve, 140));
     if (isStopped() || gl.isContextLost()) return;
    }
    const slice = pendingMeshes.slice(i, i + 4);
    const masks = slice.map(o => o.layers.mask);
    const vis = slice.map(o => o.visible);
    const previous = renderer.getRenderTarget();
    try {
     for (let k = 0; k < slice.length; k++) { slice[k].layers.mask = 1; slice[k].visible = true; }
     batch.children = slice;
     renderer.setRenderTarget(target);
     renderer.compile(batch, camera, scene);
    } finally {
     renderer.setRenderTarget(previous);
     for (let k = 0; k < slice.length; k++) { slice[k].layers.mask = masks[k]; slice[k].visible = vis[k]; }
     batch.children = [];
    }
   }
  } finally {
   target?.dispose();
  }
 }
}
