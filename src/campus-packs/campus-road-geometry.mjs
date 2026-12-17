// A tiny mesh writer. Colour, normals and UVs are in world space and all road
// objects are merged in cullable cells, not one render call for each kerb.
import {entryPavingCuts} from '../block-l/front-pocket.mjs';
import {rimbaEastToeCut} from '../rimba-east-toe.mjs';
import {dist} from './campus-road-math.mjs';
export const frame=(origin,heading=0)=>{
 const c=Math.cos(heading),s=Math.sin(heading);
 return (u,v)=>[origin[0]+u*c+v*s,origin[1]-u*s+v*c];
};
export const pt=(p,y)=>[p[0],y,p[1]];
function relief(T,lite){
 const N=256,A=new Uint8Array(N*N*4);
 const noise=(x,y)=>{let h=Math.imul(x+347,0x9e3779b9)^Math.imul(y+113,0x4e67c6a7);h^=h>>>15;h=Math.imul(0x85ebca6b,h);return ((h^(h>>>13))>>>0)/4294967296};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  // Coarse aggregate, fines, pinholes and much larger mottled wear.
  // Two periodic smooth scales stop individual slabs repeating a visible grid.
  const value=(period,seed)=>{
   const u=x*period/N,v=y*period/N,i=Math.floor(u),j=Math.floor(v);
   const a=(u-i)**2*(3-2*(u-i)),b=(v-j)**2*(3-2*(v-j));
   const n=(ix,iy)=>noise(ix%period+seed,iy%period+seed);
   return (1-b)*((1-a)*n(i,j)+a*n(i+1,j))+b*((1-a)*n(i,j+1)+a*n(i+1,j+1));
  };
  const stone=noise(x,y),fine=value(106,951),nu=value(17,775),broad=value(4,712);
  const dent=Math.max(0,.35-fine)*126+Math.max(0,.06-stone)*610;
  const t=208+(stone-.5)*67+(fine-.5)*54+(nu-.5)*23+(broad-.5)*20-dent;
  const grain=Math.min(249,Math.max(43,t)),i=(y*N+x)*4;
  A[i]=grain+3;A[i+1]=grain+1;A[i+2]=grain-4;A[i+3]=255;
 }
 const map=new T.DataTexture(A,N,N,T.RGBAFormat);
 map.name='Hand seeded road chips';map.wrapS=map.wrapT=T.RepeatWrapping;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=lite?2:8;map.needsUpdate=true;
 return map;
}
function galvanizing(T){
 const n=96,data=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4,a=Math.imul(x+5,0x84b2abf1)^Math.imul(y+23,0x295c4649);
  const v=236+((a^(a>>>11))&15)+2.0*Math.sin(y*2*Math.PI/3);
  data[i]=v-3;data[i+1]=v-1;data[i+2]=v;data[i+3]=255;
 }
 const m=new T.DataTexture(data,n,n,T.RGBAFormat);
 m.name='Folded sheet / muted powder coat';m.wrapS=m.wrapT=T.RepeatWrapping;
 m.magFilter=T.LinearFilter;m.minFilter=T.LinearMipmapLinearFilter;m.generateMipmaps=true;m.needsUpdate=true;
 return m;
}
export function roadWriter(T,a,{cell=66}={}){
 const detail=relief(T,a.lite),pieces=new Map(),colors=new Map();
 const common={vertexColors:true,roughness:.93,side:T.DoubleSide};
 const micro=a.lite?null:detail.clone();if(micro){micro.colorSpace=T.NoColorSpace;micro.needsUpdate=true;}
 const surface=new T.MeshStandardMaterial({...common,name:'asphalt',map:detail,bumpMap:micro,bumpScale:.026});
 surface.color.setRGB(1.24,1.24,1.24);
 const vertical=new T.MeshStandardMaterial({...common,name:'Campus street fixtures',roughness:.74,map:galvanizing(T)});
 const smooth=new T.MeshStandardMaterial({...common,name:'Enamel / galvanized finish',roughness:.34,metalness:.14});
 const wet=new T.MeshStandardMaterial({...common,name:'Wet aggregate / wet streaks',roughness:.23,metalness:.04,map:detail,bumpMap:micro,bumpScale:.011});
 function group(p,mode){
  const ix=Math.floor(p[0]/cell),iz=Math.floor(p[2]/cell),key=ix+':'+iz+':'+mode;
  if(!pieces.has(key))pieces.set(key,{key,mode,p:[],uv:[],rgb:[],idx:[]});
  return pieces.get(key);
 }
 function tint(value){
  if(!colors.has(value))colors.set(value,new T.Color(value));
  return colors.get(value);
 }
 function emitFace(verts,color,mode=0,factor=1){
  const first=verts[0],g=group(first,mode);
  let n=g.p.length/3;
  const col=tint(color);
  // Paint and paving are finer than the road chips, and enamelled steel
  // uses a separate muted map so it no longer looks sprayed with tar.
  const tile=mode===0?(Math.max(col.r,col.g,col.b)>.45?.71:Math.max(col.r,col.g,col.b)>.17?1.08:2.68):.8;
  for(const [x,y,z] of verts){
   const k=Array.isArray(factor)?factor[g.p.length/3-n]:factor;
   g.p.push(x,y,z);g.rgb.push(col.r*k,col.g*k,col.b*k);
   // One texture frequency for every road, even through a junction.
   g.uv.push((x-.23*z+.33*y)/tile,(.23*x+z+.54*y)/tile);
  }
  for(let j=1;j+1<verts.length;j++)g.idx.push(n,n+j,n+j+1);
 }
 // The two fitted walks around the Rimba meet at an L. Clip only the
 // low, generated street layers; never alter traffic/foley paths or posts.
 const entryPlanes=[...entryPavingCuts,...(a.scene.userData?.libraryPavingCuts??[]),
  {west:-121.54,east:-119.39,north:1.70,south:25.50},
  {west:-119.39,east:-102.30,north:1.26,south:2.94}
 ].map(r=>[[0,r.west,1],[0,r.east,-1],[2,r.north,1],[2,r.south,-1]]);
 // Cut across the walk first; only split the toe's short strip lengthwise.
 // Long diagonal remnants make the unrelated remainder refine against new edges.
 const toe=rimbaEastToeCut;
 entryPlanes.push([[2,toe.north,1],[2,toe.south,-1],[0,toe.west,1],[0,toe.east,-1]]);
 function half(vertices,axis,bound,side){
  if(!vertices.length)return vertices;
  const out=[];let prev=vertices.at(-1),dp=(prev[axis]-bound)*side;
  for(const cur of vertices){
   const dc=(cur[axis]-bound)*side;
   if((dc<0)!==(dp<0)){
    const t=dp/(dp-dc);
    out.push(prev.map((v,i)=>i===axis?bound:v+t*(cur[i]-v)));
   }
   if(dc>=0)out.push(cur);
   prev=cur;dp=dc;
  }
  // A clip through an existing corner can emit the corner twice (or
  // values that round to one vertex in the eventual Float32 buffer).
  return out.filter((p,i)=>{
   const q=out[(i+1)%out.length];
   return Math.fround(p[0])!==Math.fround(q[0])||Math.fround(p[1])!==Math.fround(q[1])||Math.fround(p[2])!==Math.fround(q[2]);
  });
 }
 const hasPavingArea=verts=>verts.length>=3&&Math.abs(verts.reduce((A,p,i)=>{
  const q=verts[(i+1)%verts.length];return A+p[0]*q[2]-p[2]*q[0];
 },0))>1e-10;
 function face(verts,color,mode=0,factor=1,firstCut=0){
  if(a.highRelief!==true||(mode!==0&&mode!==4)||verts.some(p=>Math.abs(p[1])>.25))
   return emitFace(verts,color,mode,factor);
  // A single C-west slab can cross both sides of the L. Subtract the
  // second cut from each retained polygon, not merely the first match.
  let cut=firstCut;
  for(;cut<entryPlanes.length;cut++){
   const planes=entryPlanes[cut];
   if(!planes.every(([axis,bound,side])=>verts.some(p=>(p[axis]-bound)*side>1e-8)))continue;
   // A slanted paving polygon can straddle the toe's bounding box but miss
   // its actual rectangle. Do not split that unrelated surface into slivers.
   if(cut===entryPlanes.length-1&&!hasPavingArea(planes.reduce((p,plane)=>half(p,...plane),verts)))continue;
   break;
  }
  if(cut===entryPlanes.length)return emitFace(verts,color,mode,factor);
  const planes=entryPlanes[cut];
  let inner=verts.map((p,j)=>[...p,Array.isArray(factor)?factor[j]:factor]);
  for(const [axis,bound,side] of planes){
   const outside=half(inner,axis,bound,-side);
   if(hasPavingArea(outside))face(outside,color,mode,outside.map(p=>p[3]),cut+1);
   inner=half(inner,axis,bound,side);
   if(inner.length<3)break;
  }
 }
 function top(points,height,color,mode=0,factor=1){
  const [a,b,c]=points;
  const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  if(Math.abs(cross)<.000000001)return;
  // A short, acute cap can reverse an offset edge. Keep both top triangles
  // upward-facing instead of accumulating an inverted normal at the seam.
  if(points.length===4){
   const d=points[3],s=(c[0]-a[0])*(d[1]-a[1])-(c[1]-a[1])*(d[0]-a[0]);
   if(s*cross<0){top([a,b,c],height,color,mode,factor);top([a,c,d],height,color,mode,factor);return}
  }
  const verts=points.map(p=>pt(p,height));
  if(cross>0)verts.reverse();
  face(verts,color,mode,factor);
 }
 function rect(f,u,v,width,depth,y,color,mode=0,factor=1){
  const x=width*.5,z=depth*.5;
  top([f(u-x,v-z),f(u-x,v+z),f(u+x,v+z),f(u+x,v-z)],y,color,mode,factor);
 }
 function line(A,B,w,y,color,mode=0,factor=1){
  const len=dist(A,B);if(len<1e-4)return;
  const dx=(B[1]-A[1])*w*.5/len,dz=(A[0]-B[0])*w*.5/len;
  top([[A[0]-dx,A[1]-dz],[B[0]-dx,B[1]-dz],[B[0]+dx,B[1]+dz],[A[0]+dx,A[1]+dz]],y,color,mode,factor);
 }
 function prism(points,bottom,y,color,mode=1,factor=1,base=true){
  top(points,y,color,mode,factor);
  if(base)face(points.map(q=>pt(q,bottom)).reverse(),color,mode,factor*.71);
  for(let i=0;i<points.length;i++){
   const A=points[i],B=points[(i+1)%points.length];
   face([pt(A,bottom),pt(B,bottom),pt(B,y),pt(A,y)],color,mode,factor*(i%2?.93:.86));
  }
 }
 function box(f,u,v,y,w,d,h,color,mode=1,factor=1,base=true){
  const x=w*.5,z=d*.5;
  prism([f(u-x,v-z),f(u-x,v+z),f(u+x,v+z),f(u+x,v-z)],y-h*.5,y+h*.5,color,mode,factor,base);
 }
 function post(f,u,v,y,w,d,h,color,mode=1,pad=true){
  box(f,u,v,y+h*.5,w,d,h,color,mode);
  if(pad)box(f,u,v,y+.084,w+.13,d+.13,.168,0x969688,1);
  const p=f(u,v),a1=f(u,v+1);
  a.block?.(p[0],p[1],w+.035,d+.035,Math.atan2(a1[0]-p[0],a1[1]-p[1]));
 }
 function finish(){
  const stats={triangles:0,drawables:0,vertices:0,bytes:0};
  for(const {key,mode,p,uv,rgb,idx} of pieces.values()){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);
   g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
   const obj=new T.Mesh(g,mode===0?surface:mode===2?smooth:mode===4?wet:vertical);
   obj.name='Campus streets / '+key;obj.receiveShadow=true;obj.castShadow=mode!==0&&mode!==4;
   ((mode===3||mode===4)?a.after:a.scene).add(obj);
   stats.triangles+=idx.length/3;stats.drawables++;stats.vertices+=p.length/3;
   stats.bytes+=g.index.array.byteLength+Object.values(g.attributes).reduce((r,b)=>r+b.array.byteLength,0);
  }
  return stats;
 }
 return {face,top,rect,line,prism,box,post,finish,lite:a.lite===true,graded:a.highRelief===true};
}

