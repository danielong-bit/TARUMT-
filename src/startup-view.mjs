// compileAsync normally traverses every mesh, including the hidden era and
// culled interiors. Restrict the warm-up to what the first camera can see.
const yieldToBrowser=()=>globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0));

// Texture objects can be shared by renderers. GPU residency cannot: a new
// WebGL context (or a restored one) needs its own upload, and a revised
// image version must be warmed again. Record only successful uploads.
const uploadedByRenderer=new WeakMap();
function textureCache(renderer,gl){
 let entry=uploadedByRenderer.get(renderer);
 if(!entry||entry.gl!==gl){
  entry={gl,versions:new WeakMap()};uploadedByRenderer.set(renderer,entry);
  gl.canvas?.addEventListener('webglcontextlost',()=>{entry.versions=new WeakMap();});
 }
 return entry;
}
const uploaded=(cache,map)=>cache.versions.has(map)&&cache.versions.get(map)===map.version;
function upload(renderer,cache,map){
 renderer.initTexture(map);
 if(!cache.gl.isContextLost())cache.versions.set(map,map.version);
}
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
 const seen=new Set(),cache=textureCache(renderer,gl);
 let start=performance.now();
 for(const object of view.children){
  for(const material of (Array.isArray(object.material)?object.material:[object.material])){
   for(const key of MAP_KEYS){
    const map=material?.[key];
    if(!map?.image || map.isRenderTargetTexture || seen.has(map) || uploaded(cache,map))continue;
    if(gl.isContextLost())return;
    seen.add(map);
    upload(renderer,cache,map);
    if(performance.now()-start>10){
     await yieldToBrowser();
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
    if(performance.now()-start>12){
     await yieldToBrowser();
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
 let cancel;
 const lost = new Promise(resolve => { cancel = resolve; });
 gl.canvas.addEventListener('webglcontextlost', cancel, {once:true});
 try {
  if (!gl.isContextLost()) await Promise.race([Promise.all([ready,uploadMaps(renderer,view,gl)]), lost]);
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
 const pendingMaps = [], mapSeen = new Set(),cache=textureCache(renderer,gl);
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
    if (map?.image && !map.isRenderTargetTexture && !uploaded(cache,map) && !mapSeen.has(map)) {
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
 for (let i = 0; i < priorityRoots.length; i++) priorityRoots[i]?.traverse?.(collect);
 scene.traverse(collect);
 if (renderer.initTexture && pendingMaps.length) {
  let idx = 0;
  while (idx < pendingMaps.length) {
   await wait(software ? 60 : 16);
   if (isStopped() || gl.isContextLost()) return;
   if (isBusy()) { await new Promise(resolve => setTimeout(resolve, 120)); continue; }
   const sliceStart = performance.now();
   while (idx < pendingMaps.length) {
    const map = pendingMaps[idx++];
    if (!uploaded(cache,map)) {
     upload(renderer,cache,map);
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
