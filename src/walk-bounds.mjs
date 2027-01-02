import {terrainRuns,terrainRunSize,reflectionClipped} from './frame-budget.mjs';
import {fragmentOnlyHooks} from './cinematic.mjs';
import {streamWalkFrame} from './walk-stream.mjs';

// Three tests a sphere per mesh. For a long row of railings or a low,
// wide ground tile that sphere reaches far beyond the actual triangles.
// Use a second conservative box test on frozen leaf meshes only.
export function* walkBoundStages(T,roots){
 const groups=[],hidden=[],trimmed=[],view=new T.Frustum(),water=new T.Frustum();
 const vp=new T.Matrix4(),reflected=new T.Matrix4(),flip=new T.Matrix4();
 const crop=new T.Matrix4(),patch=new T.Frustum();
 const normal=new T.Vector3(),origin=new T.Vector3();
 const matrix=new T.Matrix4(),instanceBox=new T.Box3();
 const instanceRunSize=32;
 // Compute the same local bounds as InstancedMesh.computeBoundingBox.
 // Save intermediate bounds for long runs of fixed railings, furniture,
 // etc. Only a suffix can be skipped without changing the instance IDs.
 function* instanceRuns(o){
  const g=o.geometry,runs=[],box=new T.Box3();
  if(!g.boundingBox)g.computeBoundingBox();
  for(let i=0;i<o.count;i++){
   if(i&&i%512===0)yield;
   if(i%instanceRunSize===0)runs.push(new T.Box3());
   o.getMatrixAt(i,matrix);
   runs[runs.length-1].union(instanceBox.copy(g.boundingBox).applyMatrix4(matrix));
  }
  for(const run of runs)box.union(run);
  o.boundingBox=box;
  return runs;
 }
 // Bounds for the instanced batches are built once, in startup slices.
 const stack=[];
 let visited=0;
 for(const root of roots){
  const items=[];
  groups.push({root,items});
  stack.push(root);
  while(stack.length){
   const o=stack.pop();
   for(const child of o.children)stack.push(child);
   if(++visited%64===0)yield;
   const g=o.geometry,m=o.material;
   if(!o.isMesh||o.isSkinnedMesh||o.children.length||o.parent?.isLOD||o.matrixAutoUpdate||o.userData.dynamic||
      !o.frustumCulled||!g?.attributes?.position||o.morphTargetInfluences||o.morphTexture||
      !m||Array.isArray(m)||m.isShaderMaterial||m.displacementMap||m.name.startsWith('Monsoon / ')||
      o.onBeforeRender!==T.Mesh.prototype.onBeforeRender||o.onAfterRender!==T.Mesh.prototype.onAfterRender)continue;
   const source=o.isInstancedMesh?o:g;
   const terrain=terrainRuns.get(o);
   let runs=terrain?.geometry===g?terrain.runs:null;
   if(o.isInstancedMesh&&o.count>instanceRunSize&&!o.boundingBox&&o.boundingSphere&&
      !o.customDepthMaterial&&!o.customDistanceMaterial&&m.onBeforeCompile===T.Material.prototype.onBeforeCompile&&
      o.onBeforeShadow===T.Mesh.prototype.onBeforeShadow&&o.onAfterShadow===T.Mesh.prototype.onAfterShadow){
    runs=yield* instanceRuns(o);
   }
   if(!source.boundingBox)source.computeBoundingBox();
   const box=source.boundingBox.clone().applyMatrix4(o.matrixWorld).expandByScalar(.04);
   if(box.isEmpty()||!Number.isFinite(box.min.x+box.min.y+box.min.z+box.max.x+box.max.y+box.max.z))continue;
   if(runs)runs=runs.map(run=>run.clone().applyMatrix4(o.matrixWorld).expandByScalar(.04));
   items.push({o,box,g,runs,index:g.index,indexVersion:g.index?.version,position:g.attributes.position,version:g.attributes.position.version,
    instances:o.instanceMatrix,instanceVersion:o.instanceMatrix?.version,count:o.count,world:o.matrixWorld.clone()});
  }
 }
 // Reflect the view side planes across the water. The oblique near/far
 // planes belong to the reflector, so never exclude anything by depth here.
 function reflectedView(mirror){
  normal.set(0,0,1).transformDirection(mirror.matrixWorld);
  origin.setFromMatrixPosition(mirror.matrixWorld);
  const {x,y,z}=normal,d=2*origin.dot(normal);
  flip.set(1-2*x*x,-2*x*y,-2*x*z,d*x,
   -2*y*x,1-2*y*y,-2*y*z,d*y,
   -2*z*x,-2*z*y,1-2*z*z,d*z,0,0,0,1);
  water.setFromProjectionMatrix(reflected.multiplyMatrices(vp,flip));
  for(let i=4;i<6;i++)water.planes[i].constant=Infinity;
 }
 function unchanged(item,o){
  return o.geometry===item.g&&o.geometry.attributes.position===item.position&&
   item.version===item.position.version&&item.instances===o.instanceMatrix&&
   item.instanceVersion===o.instanceMatrix?.version&&item.count===o.count&&
   !o.matrixWorldNeedsUpdate&&item.world.equals(o.matrixWorld);
 }
 // The same draw range feeds the camera and its puddle reflection.
 // Reject only runs outside both projections, retaining original instance IDs.
 function outside(box,wet){
  return !view.intersectsBox(box)&&(!wet||!water.intersectsBox(box));
 }
 function trim(item,wet){
  const {o,g,runs}=item;
  let start=0,end=runs.length;
  while(end&&outside(runs[end-1],wet))end--;
  if(!o.isInstancedMesh)while(start<end-1&&outside(runs[start],wet))start++;
  if(!start&&end===runs.length)return;
  if(!unchanged(item,o)||o.material.displacementMap)return;
  if(!o.isInstancedMesh&&(g.index!==item.index||item.indexVersion!==g.index?.version||
    g.drawRange.start!==0||g.drawRange.count!==Infinity||o.material.wireframe))return;
  if(!end){hidden.push(o);o.visible=false;return;}
  if(o.isInstancedMesh){
   o.count=end*instanceRunSize;
  }else{
   g.setDrawRange(start*terrainRunSize,Math.min(g.index.count,end*terrainRunSize)-start*terrainRunSize);
  }
  trimmed.push(item);
 }
 function begin(camera,mirror,sun){
  view.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  // Keep off-screen casters that the sun can still see. The current
  // shadow frustum is needed only on frames rebuilding the shadow map.
  const shadow=sun?.castShadow&&(sun.shadow.needsUpdate||sun.shadow.autoUpdate)?sun.shadow:null;
  if(shadow)shadow.updateMatrices(sun);
  // Turning away from the puddles must not keep an extra reflected
  // frustum active for all buildings when the mirror won't draw.
  if(mirror?.visible&&reflectionClipped(mirror,camera)){
   hidden.push(mirror);mirror.visible=false;
  }
  const wet=mirror?.visible;
  if(wet){
   // The reflected horizontal axis changes sign for our centred lens.
   // A shifted lens would require rebuilding the actual reflected camera.
   if(camera.projectionMatrix.elements[8]!==0)return;
   reflectedView(mirror);
  }
  // Only horizontal water has the known reflection geometry. Keep full
  // draw ranges for vertical and arbitrarily tilted secondary cameras.
  const trimSafe=!shadow&&(!wet||Math.abs(normal.y)>.999999);
  // Skip the entire hidden era. During a transition both roots still run.
  for(const {root,items} of groups){
   if(!root.visible)continue;
   for(let i=0;i<items.length;i++){
    const item=items[i],o=item.o;
    if(!o.visible||!o.layers.test(camera.layers)||shadow&&o.castShadow&&shadow.getFrustum().intersectsBox(item.box))continue;
    if(!outside(item.box,wet)){
     if(item.runs&&trimSafe)trim(item,wet);
     continue;
    }
    // A changed buffer or moving parent invalidates the immutable box.
    if(!unchanged(item,o))continue;
    hidden.push(o);o.visible=false;
   }
  }
 }
 function end(){
  for(let i=0;i<trimmed.length;i++){
   const {o,g,count}=trimmed[i];
   if(o.isInstancedMesh)o.count=count;
   else g.setDrawRange(0,Infinity);
  }
  trimmed.length=0;
  for(let i=0;i<hidden.length;i++)hidden[i].visible=true;
  hidden.length=0;
 }
 // Only static meshes with immutable bounds can be omitted from the
 // small window sampled by puddles. Keep the actual projection untouched
 // and retain the sky, animated objects and every custom/deformed surface.
 function restrictReflection(eye,target){
  const {width,height,scissor:{x,y,z:w,w:h}}=target;
  crop.set(width/w,0,0,(width-2*x-w)/w,
   0,height/h,0,(height-2*y-h)/h,0,0,1,0,0,0,0,1);
  patch.setFromProjectionMatrix(crop.multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse));
  // The reflector owns the oblique depth clip. Use the four side planes only.
  patch.planes[4].constant=patch.planes[5].constant=Infinity;
  for(const {root,items} of groups){
   if(!root.visible)continue;
   for(let i=0;i<items.length;i++){
    const item=items[i],o=item.o;
    if(!o.visible||!o.layers.test(eye.layers)||patch.intersectsBox(item.box))continue;
    const hook=o.material.onBeforeCompile;
    if(hook!==T.Material.prototype.onBeforeCompile&&!fragmentOnlyHooks.has(hook))continue;
    if(!unchanged(item,o))continue;
    hidden.push(o);o.visible=false;
   }
  }
 }
 // Run at Three's normal scene callback, after the camera, moving parents
 // and light matrices have been updated. A nested reflection reuses this
 // same selection. Restore visibility even if a pass throws.
 function render(scene,camera,mirror,sun,draw){
  const previous=scene.onBeforeRender,after=scene.onAfterRender;
  let nested=null,base=0;
  scene.onBeforeRender=function(renderer,world,eye,target){
   previous.call(this,renderer,world,eye,target);
   if(eye===camera){streamWalkFrame(renderer,world,eye,target);begin(eye,mirror,sun);}
   else if(!nested&&target?.scissorTest&&target===mirror?.getRenderTarget?.()){
    nested=eye;base=hidden.length;restrictReflection(eye,target);
   }
  };
  scene.onAfterRender=function(renderer,world,eye){
   if(nested===eye){
    while(hidden.length>base)hidden.pop().visible=true;
    nested=null;
   }
   after.call(this,renderer,world,eye);
  };
  try{return draw();}
  finally{scene.onBeforeRender=previous;scene.onAfterRender=after;end();}
 }
 return render;
}
