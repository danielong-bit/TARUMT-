// compileAsync normally traverses every mesh, including the hidden era and
// culled interiors. Restrict the warm-up to what the first camera can see.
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
  if (!gl.isContextLost()) await Promise.race([ready, lost]);
 } finally {
  gl.canvas.removeEventListener('webglcontextlost', cancel);
 }
}
