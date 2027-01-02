// Never draw to the shared canvas during the aerial approach. Consume the
// pending rig synchronously just before the first full ground draw.
const pending=new WeakMap();
export function queueRigDraw(renderer,lights,student){
 pending.set(renderer,{lights,student});
}
export function flushRigDraw(T,renderer,camera,drawGround){
 const job=pending.get(renderer);
 if(!job)return;
 pending.delete(renderer);
 // On a map-first launch no ground pass has run yet. Establish the actual
 // shadow textures before binding the rig, all behind the same landing still.
 drawGround?.();
 primeRigDraw(T,renderer,job.lights,camera,job.student);
}

// ANGLE can defer skinning/input-layout specialization until drawElements.
// Prime those binds under the opaque loading screen, before the final fence.
// Reuse the template, never move an actor or write to the campus shadow map.
export function primeRigDraw(T,renderer,lights,camera,student){
 if(!renderer.isWebGLRenderer||!renderer.getScissor)return;
 const meshes=[];
 student.traverseVisible(o=>{
  if(o.isSkinnedMesh&&o.layers.test(camera.layers))meshes.push(o);
 });
 if(!meshes.length)return;
 student.updateMatrixWorld(true);
 const previous=renderer.getRenderTarget(),rect=renderer.getScissor(new T.Vector4());
 const viewport=renderer.getViewport(new T.Vector4());
 const eye=camera.clone(false);
 eye.position.set(0,1,3);eye.lookAt(0,1,0);
 const test=renderer.getScissorTest(),shadows=renderer.shadowMap;
 const auto=shadows.autoUpdate,dirty=shadows.needsUpdate;
 const count=lights.children.length,update=lights.matrixWorldAutoUpdate;
 try{
  lights.matrixWorldAutoUpdate=false;
  for(const mesh of meshes){
   lights.children.push(Object.assign(Object.create(mesh),{children:[],frustumCulled:false,castShadow:false}));
  }
  shadows.autoUpdate=shadows.needsUpdate=false;
  renderer.setRenderTarget(null);
  renderer.setViewport(0,0,32,32);
  renderer.setScissor(0,0,32,32);
  renderer.setScissorTest(true);
  renderer.render(lights,eye);
 }finally{
  lights.children.length=count;
  lights.matrixWorldAutoUpdate=update;
  shadows.autoUpdate=auto;shadows.needsUpdate=dirty;
  renderer.setViewport(viewport);renderer.setScissor(rect);renderer.setScissorTest(test);
  renderer.setRenderTarget(previous);
 }
}
