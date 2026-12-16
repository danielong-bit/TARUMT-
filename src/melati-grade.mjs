import {makeCurve} from './campus-packs/campus-road-math.mjs';

// Melati is outside the road writer. The legacy boxes sampled the grade
// only at their centres, leaving up to 0.78 units of concrete above the
// moving player's feet. Sweep one closed ribbon per material/detail along
// the existing station normals, then let gradeLegacyScene bend it once.
// Mitered joins share whole cross-sections. No extra supports or colliders.
export function melatiBands(T,a,points){
 if(!a.highRelief)return null;
 const curve=makeCurve({points,round:0,width:3.11});
 return (name,material,centre,width,top,thickness,{from=3,extension=0,step=1.4}={})=>{
  const at=[curve.s[from]-extension];
  for(let k=from;k+1<points.length;k++){
   const lo=at.at(-1),hi=curve.s[k+1]+(k+2===points.length?extension:0);
   const n=Math.ceil((hi-lo)/step);
   for(let i=1;i<=n;i++)at.push(lo+(hi-lo)*i/n);
  }
  const rows=at.length-1,across=Math.ceil(width/step);
  const g=new T.BoxGeometry(1,1,1,across,1,rows);
  const {position:p,uv}=g.attributes;
  for(let i=0;i<p.count;i++){
   const t=at[Math.round((p.getZ(i)+.5)*rows)],u=centre+p.getX(i)*width;
   const s=Math.max(curve.s[from],Math.min(curve.length,t)),over=t-s;
   const [x,z]=curve.at(s,u),[dx,dz]=curve.dir(s);
   // On the first overhang use the selected run's tangent, even when
   // another covered section precedes it on the same alignment.
   const y=typeof top==='function'?top(u):top;
   p.setXYZ(i,x+dx*over,y+(p.getY(i)-.5)*thickness,z+dz*over);
   // Keep the longitudinal grain tied to distance rather than strip count.
   if(Math.abs(g.attributes.normal.getY(i))>.9)uv.setY(i,t/Math.max(2,width));
  }
  g.clearGroups();g.computeVertexNormals();
  const mesh=new T.Mesh(g,material);
  mesh.name='Melati / '+name;mesh.userData.gradeSurface=true;
  mesh.receiveShadow=true;a.scene.add(mesh);
 };
}

// The old 0.106-high joint boxes would hover after the deck is corrected.
// Keep all the fine joints in one draw instead of bending one mesh per post.
export function melatiSeams(T,scene,material,rows){
 const p=[],uv=[],index=[];
 for(const {around,at,L} of rows){
  const base=p.length/3;
  for(let i=0;i<=4;i++){
   for(const edge of [-1,1]){
    const [x,z]=around(at+edge*.014/L,.02+3.07*(i/4-.5));
    p.push(x,.014,z);uv.push(i/4,edge>0?1:0);
   }
   const j=base+2*i;
   if(i)index.push(j-2,j-1,j,j,j-1,j+1);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(index);g.computeVertexNormals();
 const mesh=new T.Mesh(g,material);
 mesh.name='Melati / slab joints';mesh.userData.gradeSurface=true;
 mesh.receiveShadow=true;scene.add(mesh);
}
