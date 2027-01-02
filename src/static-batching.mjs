// The lane arrows were graded one plane at a time. Their geometry differs,
// so instance batching cannot combine them. Preserve each graded vertex.
export function mergeGatePaint(T,root,merge){
 const sets=new Map();
 root.traverse(o=>{
  if(!o.isMesh||o.material?.name!=='gate road paint'||o.children.length||
    o.isInstancedMesh||!o.visible||o.userData.dynamic||o.userData.leaveUnchanged||
    o.name&&!o.name.startsWith('Gate 1 / lane arrow '))return;
  const k=[o.parent.id,o.material.id,o.renderOrder,o.castShadow,o.receiveShadow,o.layers.mask].join('/');
  if(!sets.has(k))sets.set(k,[]);
  sets.get(k).push(o);
 });
 let saved=0;
 for(const group of sets.values()){
  if(group.length<2)continue;
  const first=group[0],parent=first.parent;
  const parts=group.map(o=>{
   if(o.matrixAutoUpdate)o.updateMatrix();
   return o.geometry.clone().applyMatrix4(o.matrix);
  });
  const combined=merge(parts,false);
  for(const g of parts)g.dispose();
  if(!combined)continue;
  const paint=new T.Mesh(combined,first.material);
  paint.name='Gate 1 / graded markings';
  paint.castShadow=first.castShadow;paint.receiveShadow=first.receiveShadow;
  paint.layers.mask=first.layers.mask;paint.renderOrder=first.renderOrder;
  for(const mesh of group)parent.remove(mesh);
  parent.add(paint);saved+=group.length-1;
 }
 return saved;
}
// Batch only matching unnamed sibling meshes. This generator shares the
// startup frame budget: source scanning, matrix conversion and culling bounds
// all yield, rather than doing another uninterruptible instance pass at the end.
export function* stageStaticMeshBatches(T,group){
 if(!group||group.isLOD||!group.children?.length)return;
 const by=new Map(),kids=group.children.slice();
 for(let i=0;i<kids.length;i++){
  const o=kids[i];
  if((i&511)===0)yield;
  if(o.children.length&&!o.isLOD)yield* stageStaticMeshBatches(T,o);
  if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.children.length||!o.visible||o.name)continue;
  if(!o.geometry||!o.material||Array.isArray(o.material)||o.morphTargetInfluences||o.onBeforeRender!==T.Mesh.prototype.onBeforeRender||o.onAfterRender!==T.Mesh.prototype.onAfterRender||o.onBeforeShadow!==T.Mesh.prototype.onBeforeShadow||o.onAfterShadow!==T.Mesh.prototype.onAfterShadow)continue;
  if(o.userData?.dynamic||o.userData?.leaveUnchanged||o.userData?.gradeSurface||o.customDepthMaterial||o.customDistanceMaterial)continue;
  const key=o.geometry.uuid+':'+o.material.uuid+':'+o.castShadow+':'+o.receiveShadow+':'+o.renderOrder+':'+o.layers.mask+':'+o.frustumCulled;
  let a=by.get(key);if(!a)by.set(key,a=[]);a.push(o);
 }
 const matrix=new T.Matrix4(),sphere=new T.Sphere();
 for(const a of by.values()){
  if(a.length<2)continue;
  const first=a[0],m=new T.InstancedMesh(first.geometry,first.material,a.length);
  m.castShadow=first.castShadow;m.receiveShadow=first.receiveShadow;m.renderOrder=first.renderOrder;
  m.layers.mask=first.layers.mask;m.frustumCulled=first.frustumCulled;
  if(first.geometry.boundingSphere===null)first.geometry.computeBoundingSphere();
  m.boundingSphere=new T.Sphere().makeEmpty();
  for(let i=0;i<a.length;i++){
   if((i&127)===0)yield;
   const o=a[i];
   if(o.matrixAutoUpdate)o.updateMatrix();
   m.setMatrixAt(i,o.matrix);
   // Same Float32 instance transforms and Sphere.union order as Three's
   // computeBoundingSphere(), but calculated within the existing yield slices.
   m.getMatrixAt(i,matrix);
   m.boundingSphere.union(sphere.copy(first.geometry.boundingSphere).applyMatrix4(matrix));
   group.remove(o);
  }
  group.add(m);
 }
}
