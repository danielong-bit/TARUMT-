// Discard distant small detail before submission. Keep full shells and horizons,
// preserve other systems' visible flags, and never remove colliders or supports.
export function viewCells(T,roots,lite){
 const bins=new Map(),ball=new T.Sphere();
 for(const root of roots){
  root.updateMatrixWorld(true);
  root.traverse(o=>{
   if(!o.isMesh||o.isSkinnedMesh||o.layers.mask!==1||!o.frustumCulled||!o.geometry?.attributes?.position)return;
   const src=o.isInstancedMesh?o:o.geometry;
   if(!src.boundingSphere)src.computeBoundingSphere();
   ball.copy(src.boundingSphere).applyMatrix4(o.matrixWorld);
   if(!Number.isFinite(ball.radius)||ball.radius>62)return;
   const x=Math.round(ball.center.x/12)*12,z=Math.round(ball.center.z/12)*12;
   const dist=(ball.radius<.55?48:ball.radius<2?76:ball.radius<7?110:ball.radius<19?154:220)*(lite?.78:1)+10;
   const key=x+' '+z+' '+dist;
   if(!bins.has(key))bins.set(key,{x,z,dist,list:[],on:true});
   bins.get(key).list.push(o);
  });
 }
 let px=Infinity,pz=Infinity;
 return (x,z)=>{
  if((x-px)**2+(z-pz)**2<4)return;
  px=x;pz=z;
  for(const b of bins.values()){
   const on=(x-b.x)**2+(z-b.z)**2<(b.dist+(b.on?6:0))**2;
   if(on===b.on)continue;
   b.on=on;for(const o of b.list)o.layers.mask=on?1:0;
  }
 };
}
