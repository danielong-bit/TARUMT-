/**
 * East courtyard planting. Reuse the scene's own fig, palm, forest, fern
 * and contact-shade prototypes after their seeded generation has finished.
 * No additional species material, texture, random sequence or network I/O.
 * All coordinates use the same July map frame. No inventory of real trees
 * is implied by the aerial view.
 */
export const EAST_PLANTING={
 fig:[[1587,520,.79],[1638,521,.91],[1566,565,.81]],
 palm:[[1695,567,.86],[1558,611,.72],[1645,638,.81],[1551,519,.71],[1663,624,.67]],
 canopy:[
  [1610,527,.97],[1651,543,.83],[1702,573,.72],[1628,550,.76],[1555,592,.85],
  [1588,674,.92],[1570,674,.88],[1522,663,.9],[1537,427,.88],[1499,438,.92],
  [1511,413,.92],[1543,403,.74],[1453,426,.76],[1696,412,.82],[1644,388,.81],
  [1451,390,.68],[1385,437,.78],[1451,604,.71],[1765,652,.97],[1407,488,.83],
  [1575,406,.87],[1658,413,.86]
 ]
};
export function addEastPlanting(T,nature,map){
 const species={
  palm:['royal palms'],fig:['strangler figs','fig branchlets'],
  canopy:['hillside canopy','canopy branchlets']
 };
 const lookup=new Map(nature.meshes.map(m=>[m.name,m]));
 const s=(key)=>lookup.get('Setapak • '+key);
 const stem=[],reused=[];
 const matrix=new T.Matrix4(),scale=new T.Vector3(),tone=new T.Color();
 const countBefore=nature.trunks.length;
 function add(key,pts){
  const source=s(key);
  if(!source?.parent||!source.isInstancedMesh||!pts.length)return;
  const mesh=new T.InstancedMesh(source.geometry,source.material,pts.length);
  mesh.name='Setapak • East court / '+key;
  mesh.castShadow=source.castShadow;mesh.receiveShadow=source.receiveShadow;
  mesh.renderOrder=source.renderOrder;
  for(const [i,p] of pts.entries()){
   matrix.makeRotationY(p.r).scale(scale.set(p.sx,p.sy,p.sz)).setPosition(p.x,p.y,p.z);
   mesh.setMatrixAt(i,matrix);
   if(source.instanceColor)mesh.setColorAt(i,tone.setRGB(p.tint,p.tint,p.tint));
  }
  mesh.computeBoundingSphere();source.parent.add(mesh);reused.push(mesh);
 }
 for(const [kind,rows] of Object.entries(EAST_PLANTING)){
  if(!s(species[kind][0]))continue;
  const pts=rows.map(([u,v,size])=>{
   const [x,z]=map(u,v),angle=(u*2.408+v*.317);
   const r=size*(kind==='palm'?.25:kind==='fig'?.6:.38);
   nature.trunks.push({x,y:0,z,r,type:kind});
   const t={x,y:0,z,r:angle,sx:size,sy:size*(1+.075*Math.sin(v)),sz:size,tint:.94+.106*Math.cos(u)};
   stem.push({...t,kind});return t;
  });
  for(const key of species[kind])add(key,pts);
 }
 const feet=stem.map(t=>({...t,y:.026,sx:t.sx*(t.kind==='palm'?1.7:3.9),sz:t.sz*(t.kind==='palm'?1.43:3.2),sy:1}));
 add('soft contact shadows',feet);
 const leaves=stem.filter(t=>t.x>274&&t.z<8&&t.z> -45).flatMap(t=>[0,1,2].map(i=>{
  const a=t.r+i*2.0944;
  return {...t,x:t.x+.64*Math.cos(a),z:t.z+.64*Math.sin(a),r:a,sx:.76*t.sx,sz:.76*t.sz};
 }));
 add('bird’s-nest ferns',leaves);
 add('wild ginger and velvet ferns',leaves.filter((_,i)=>i%2===0));
 add('fallen palm fronds',stem.filter(t=>t.kind==='palm').map(t=>({...t,y:.039})));
 // Do not add to nature.meshes: their originals own the shared materials/geometry.
 // This companion hook removes only the added instances on ordinary scene disposal.
 const previous=nature.dispose;
 if(previous)nature.dispose=function(){
  for(const clone of reused){clone.removeFromParent();clone.dispose?.();}
  return previous.call(this);
 };
 return {instances:stem.length,extraDrawGroups:reused.length,addedTrunks:nature.trunks.length-countBefore};
}
