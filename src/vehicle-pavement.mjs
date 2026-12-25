// Spatially index rendered drivable triangles only. Never use a cabinet, a wheel,
// the under-car contact shadow, or a roof as a road. Scene-coordinate metres.
export function vehiclePavement(T, root, bounds) {
 const cell=4, bins=new Map(), v=new T.Vector3(), shadow=new T.Color(3356730), color=new T.Color(), box=new T.Box3();
 const key=(x,z)=>Math.floor(x/cell)+':'+Math.floor(z/cell);
 root?.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||(!/^(?:asphalt|gate asphalt|Gate 1 terracotta setts)$/.test(o.material?.name??'')&&o.name!=='Gate 2 / grade-following interlocking apron'))return;
  const g=o.geometry,pos=g?.attributes?.position,idx=g?.index;if(!pos)return;
  g.boundingBox??g.computeBoundingBox();o.updateWorldMatrix(true,false);
  box.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
  if(box.min.x>bounds.east||box.max.x<bounds.west||box.min.z>bounds.south||box.max.z<bounds.north)return;
  const verts=g.attributes.color,coord=i=>v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld).toArray();
  for(let i=0;i<(idx?.count??pos.count);i+=3){
   const vi=n=>idx?idx.getX(i+n):i+n;
   if(verts){color.fromBufferAttribute(verts,vi(0));if(Math.abs(color.r-shadow.r)<1e-5&&Math.abs(color.g-shadow.g)<1e-5&&Math.abs(color.b-shadow.b)<1e-5)continue;}
   const [x,y,z]=coord(vi(0)),[x1,y1,z1]=coord(vi(1)),[x2,y2,z2]=coord(vi(2));
   const lo=Math.max(bounds.west,Math.min(x,x1,x2)),hi=Math.min(bounds.east,Math.max(x,x1,x2)),n=Math.max(bounds.north,Math.min(z,z1,z2)),s=Math.min(bounds.south,Math.max(z,z1,z2));
   if(lo>hi||n>s)continue;
   const a=x1-x,b=z1-z,c=x2-x,d=z2-z,det=a*d-b*c;if(Math.abs(det)<1e-8)continue;
   const tri={x,y,z,a,b,c,d,det,dy1:y1-y,dy2:y2-y};for(let ix=Math.floor(lo/cell);ix<=Math.floor(hi/cell);ix++)for(let iz=Math.floor(n/cell);iz<=Math.floor(s/cell);iz++){
    const k=ix+':'+iz;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(tri);
   }
  }
 });
 return (x,z,ref)=>{let best=-Infinity;for(const t of bins.get(key(x,z))??[]){
  const X=x-t.x,Z=z-t.z,u=(X*t.d-Z*t.c)/t.det,v=(Z*t.a-X*t.b)/t.det;
  if(u<-.000001||v<-.000001||u+v>1.000001)continue;
  const y=t.y+u*t.dy1+v*t.dy2;if(Math.abs(y-ref)<.55)best=Math.max(best,y);
 }return best===-Infinity?null:best;};
}
