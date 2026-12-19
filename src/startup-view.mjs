// compileAsync normally traverses every mesh, including the hidden era and
// culled interiors. Restrict the warm-up to what the first camera can see.
const yieldToBrowser=()=>globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0));

// Upload only the maps used by the first camera. Without this, the first
// interactive draw also has to transfer all the canvas and raster images.
async function uploadMaps(renderer,view,gl){
 if(!renderer.initTexture)return;
 const seen=new Set();
 let start=performance.now();
 for(const object of view.children){
  for(const material of (Array.isArray(object.material)?object.material:[object.material])){
   for(const key of ['map','alphaMap','bumpMap','roughnessMap','emissiveMap']){
    const map=material?.[key];
    if(!map?.image || map.isRenderTargetTexture || seen.has(map))continue;
    if(gl.isContextLost())return;
    seen.add(map);
    renderer.initTexture(map);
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
