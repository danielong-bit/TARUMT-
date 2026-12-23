// Union of the two red SB paths in the supplied July 2026 KL Campus Map, p.1.
// Local game units, already in the existing SB frame (-π/2); no new world datum.
export const SB_OUTLINE = [
 [-18.71,5.35],[-18.61,-2.56],[-15.58,-2.54],[-15.63,-8.00],[15.90,-8.25],
 [15.95,-2.32],[18.82,-2.30],[18.71,5.61],[-0.66,8.62]
];
const roofAt = v => 8.25 - Math.abs(v)*.082;
// Split at the ridge so concave corners and both slopes triangulate correctly.
function half(points, side) {
 const out=[];
 for(let i=0;i<points.length;i++){
  const a=points[i], b=points[(i+1)%points.length], aa=side*a[1]>=0, bb=side*b[1]>=0;
  if(aa)out.push(a);
  if(aa!==bb)out.push([a[0] + (b[0]-a[0])*(-a[1])/(b[1]-a[1]),0]);
 }
 return out;
}
export function installSbShell(T,b,a){
 // Only the plan-view boundary is authoritative; do not move a ground wall onto
 // the tested covered-walk end. Preserve the old 34.6 × 13.5 lower enclosure.
 b.slab(0,0,35.10,14.55,'#b3aea2',.095);
 b.wall(0,1.79,0,34.60,3.58,13.50,'#8f8f97');
 b.put(0,3.64,0,34.88,.27,13.86,'#a6a8a8');
 for(const side of [-1,1]) for(const sign of [-1,1]) for(let j=0;j<5;j++) {
  const x=sign*(3.15+(j+.5)*2.72),z=side*6.81;
  b.pane(x,1.73,z,1.62,1.52,.084,'#283a41');
  b.put(x,2.59,z+.18*side,1.96,.09,.42,'#b3b9bb');
 }
 b.put(0,1.47,6.822,3.10,2.94,.138,'#454d50');
 b.pane(0,1.48,6.913,2.86,2.64,.052,'#344956');
 b.put(0,3.16,7.65,4.23,.14,1.90,'#454d50',0,.087);
 b.word('CPSR   /   SB',0,2.77,6.965,2.74,.48);
 if(!T||!a.scene)return;
 const vertices=[], colors=[];
 const emit=(p,q,r,hex)=>{
  const c=new T.Color(hex); vertices.push(...p,...q,...r); for(let n=0;n<3;n++)colors.push(c.r,c.g,c.b);
 };
 const bottom = T.ShapeUtils.triangulateShape(SB_OUTLINE.map(([x,z])=>new T.Vector2(x,z)),[]);
 for(const [i,j,k] of bottom){
  const v=n=>[SB_OUTLINE[n][0],3.765,SB_OUTLINE[n][1]];emit(v(i),v(j),v(k),'#cfcdc4');
 }
 for(const side of [-1,1]){
  const pts=half(SB_OUTLINE,side), faces=T.ShapeUtils.triangulateShape(pts.map(([x,z])=>new T.Vector2(x,z)),[]);
  for(const [i,j,k] of faces){
   const vert=n=>[pts[n][0],roofAt(pts[n][1]),pts[n][1]];
   emit(vert(k),vert(j),vert(i),'#c4c2bd'); // +Y normal
  }
 }
 for(let i=0;i<SB_OUTLINE.length;i++){
  const p=SB_OUTLINE[i],q=SB_OUTLINE[(i+1)%SB_OUTLINE.length],dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx),nx=dz/len,nz=-dx/len;
  const at=(s,off)=>[p[0]+s*dx+off*nx,p[1]+s*dz+off*nz];
  const dims=[[3.765,3.94,'#a6a8a8'],[3.94,7.43,'#e5dfd5'],[7.43,null,'#b3b9bb']];
  for(const [bot,top,hex] of dims){
   const a0=[p[0],bot,p[1]], b0=[q[0],bot,q[1]], a1=[p[0],top??roofAt(p[1]),p[1]], b1=[q[0],top??roofAt(q[1]),q[1]];
   emit(a0,a1,b1,hex); emit(a0,b1,b0,hex);
   if(top===null && p[1]*q[1]<0) {const [u,v]=at(-p[1]/dz,0);emit(a1,[u,roofAt(0),v],b1,hex);}
  }
  if(len>6) {
   const count=Math.floor(len/3.18);
   for(let n=0;n<count;n++){
    const s=(n+.5)/count;
    const [x,z]=at(s,.04);
    {const y=5.16;
     b.pane(x,y,z,1.62,1.52,.085,'#283a41',yaw);
     const [u,v]=at(s,.18);
     b.put(u,y+.83,v,1.95,.095,.42,'#b3b9bb',yaw);
    }
   }
  }
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geom.computeVertexNormals(); geom.computeBoundingSphere();
 const body=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,roughness:.84}));
 const [cx,cz]=b.point(0,0); body.position.set(cx,0,cz);body.rotation.y=-Math.PI/2;
 body.userData.gradeAnchor=[cx,cz]; body.name='Campus / SB map-traced shell'; body.castShadow=true;body.receiveShadow=true;a.scene.add(body);
}
