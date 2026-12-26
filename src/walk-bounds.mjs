// Three tests a sphere per mesh. For a long row of railings or a low,
// wide ground tile that sphere reaches far beyond the actual triangles.
// Use a second conservative box test on frozen leaf meshes only.
export function* walkBoundStages(T,roots){
 const items=[],hidden=[],view=new T.Frustum(),water=new T.Frustum();
 const vp=new T.Matrix4(),reflected=new T.Matrix4(),flip=new T.Matrix4();
 const normal=new T.Vector3(),origin=new T.Vector3();
 // Bounds for the instanced batches are built once, in startup slices.
 const stack=roots.slice();
 let visited=0;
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
  if(!source.boundingBox)source.computeBoundingBox();
  const box=source.boundingBox.clone().applyMatrix4(o.matrixWorld).expandByScalar(.04);
  if(box.isEmpty()||!Number.isFinite(box.min.x+box.min.y+box.min.z+box.max.x+box.max.y+box.max.z))continue;
  items.push({o,box,g,position:g.attributes.position,version:g.attributes.position.version,
   instances:o.instanceMatrix,instanceVersion:o.instanceMatrix?.version,count:o.count,world:o.matrixWorld.clone()});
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
 function begin(camera,mirror,sun){
  view.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  // Keep off-screen casters that the sun can still see. The current
  // shadow frustum is needed only on frames rebuilding the shadow map.
  const shadow=sun?.castShadow&&(sun.shadow.needsUpdate||sun.shadow.autoUpdate)?sun.shadow:null;
  if(shadow)shadow.updateMatrices(sun);
  const wet=mirror?.visible;
  if(wet){
   // The reflected horizontal axis changes sign for our centred lens.
   // A shifted lens would require rebuilding the actual reflected camera.
   if(camera.projectionMatrix.elements[8]!==0)return;
   reflectedView(mirror);
  }
  for(let i=0;i<items.length;i++){
   const item=items[i],o=item.o;
   if(!o.visible||!o.layers.test(camera.layers)||shadow&&o.castShadow&&shadow.getFrustum().intersectsBox(item.box)||
      view.intersectsBox(item.box)||wet&&water.intersectsBox(item.box))continue;
   // A changed buffer or moving parent invalidates the immutable box.
   if(o.geometry!==item.g||o.geometry.attributes.position!==item.position||
      item.version!==item.position.version||item.instances!==o.instanceMatrix||
      item.instanceVersion!==o.instanceMatrix?.version||item.count!==o.count||
      o.matrixWorldNeedsUpdate||!item.world.equals(o.matrixWorld))continue;
   hidden.push(o);o.visible=false;
  }
 }
 function end(){
  for(let i=0;i<hidden.length;i++)hidden[i].visible=true;
  hidden.length=0;
 }
 // Run at Three's normal scene callback, after the camera, moving parents
 // and light matrices have been updated. A nested reflection reuses this
 // same selection. Restore visibility even if a pass throws.
 function render(scene,camera,mirror,sun,draw){
  const previous=scene.onBeforeRender;
  scene.onBeforeRender=function(renderer,world,eye,target){
   previous.call(this,renderer,world,eye,target);
   if(eye===camera)begin(eye,mirror,sun);
  };
  try{return draw();}
  finally{scene.onBeforeRender=previous;end();}
 }
 return render;
}
