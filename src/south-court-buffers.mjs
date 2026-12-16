// Geometry compiler for the three court shelters and their fixtures.
// Coordinates are metres inside the current campus transform. The buffers
// contain real faces and UVs, not imported screenshots or background cards.
import {skyReflection} from './campus-materials.mjs';
const waterMaps=new WeakMap();
// Dissolved wet edge, shared by both batches. The opacity apron stays
// completely clear, so the polygon underneath never draws a straight edge.
// A soft band of damp acrylic lies around a denser centre and small drips.
function capillary(T){
 if(waterMaps.has(T))return waterMaps.get(T);
 const n=128,pixels=new Uint8Array(n*n*4),{sin,cos,hypot,min,max}=Math;
 const ramp=x=>{x=min(1,max(0,x));return x*x*(3-2*x);};
 const spots=[[.09,.05,.61,.50],[-.36,-.26,.35,.289],[-.27,.31,.393,.342],
   [.34,-.44,.22,.277],[.5,.227,.225,.345],[-.70,-.54,.073,.06],[.31,.7,.124,.076]];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=2*(x+.5)/n-1,v=2*(y+.5)/n-1,i=(y*n+x)*4;
  const ripples=sin(13*u+3*v)*cos(10*v-u*4)+.47*sin(23*u+17*v)+.24*sin(44*u-39*v);
  const a=u+.028*ripples+.033*sin(7*v+2*u),b=v+.031*ripples+.019*cos(17*u-8*v);
  let inside=-3;
  for(const [cx,cy,sx,sy] of spots)inside=max(inside,1-hypot((a-cx)/sx,(b-cy)/sy));
  const wet=ramp((inside+.065)*12),skirt=ramp((inside+.272)*4.5);
  pixels[i]=pixels[i+1]=pixels[i+2]=Math.round(255*(wet*.69+skirt*.29));
  pixels[i+3]=255;
 }
 const map=new T.DataTexture(pixels,n,n,T.RGBAFormat);
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;
 map.magFilter=T.LinearFilter;map.needsUpdate=true;waterMaps.set(T,map);return map;
}
const ortho=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=(v,r)=>{const f=r/Math.hypot(...v);return v.map(x=>x*f);};
const faces=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[1,2,6,5],[0,4,7,3]];
const tint=(c,s)=>[c.r*s,c.g*s,c.b*s];
const colours=new Map();
function gaugeMap(T,diamond){
 // Small punched stencil; alpha-test in the opaque pass. Chain-link at
 // the open bleachers, square cord at the volleyball net.
 const n=64,p=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=(y*n+x)*4;
  const d=diamond?Math.min(Math.abs((x+y+n/2)%n-n/2),Math.abs((x-y+n*1.5)%n-n/2)):
    Math.min(x,y,n-x,n-y);
  const ink=Math.max(0,Math.min(1,3.1-d));
  p[i]=p[i+1]=p[i+2]=Math.floor(255*ink);p[i+3]=255;
 }
 const t=new T.DataTexture(p,n,n,T.RGBAFormat);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
}
export function courtBatches(T,a,tag,originX,originZ,gradeAnchor){
 const lite=!!a.lite,src=new Map(),mats=new Map();
 const prefix='South Courts / '+tag+' / ';
 function mat(k,o={}){
  const m=new T.MeshStandardMaterial({name:prefix+k,vertexColors:true,roughness:.79,
    metalness:.05,side:T.DoubleSide,...o});
  m.forceSinglePass=true;mats.set(k,m);return m;
 }
 mat('steel',{roughness:.68,metalness:.26});
 mat('frame',{roughness:.67,metalness:.17});
 mat('shade');mat('ceramic');
 mat('glass',{roughness:.24,transparent:true,opacity:.34,depthWrite:false});
 mat('link',{alphaMap:gaugeMap(T,true),alphaTest:.32});
 mat('mesh',{alphaMap:gaugeMap(T,false),alphaTest:.3});
 const wet=mat('puddle',{roughness:.13,metalness:.035,transparent:true,opacity:.61,depthWrite:false,
  alphaMap:capillary(T),envMap:skyReflection(T),envMapIntensity:.67,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 // The host clones phase materials and sets opacity during a time shift.
 wet.userData.phaseOpacity=wet.opacity;wet.userData.phaseKeepTransparent=true;
 mat('decay');
 const buckets=[];
 function target(kind,time='scene'){
  const key=time+':'+kind;
  if(!src.has(key)){
   const bin={kind,time,xyz:[],rgb:[],uv:[],ids:[]};
   src.set(key,bin);buckets.push(bin);
  }
  return src.get(key);
 }
 function quad(k,p,q,r,s,colour,scale=1,u=1,v=1,time='scene',tex){
  const entry=target(k,time),i=entry.xyz.length/3;
  if(!colours.has(colour))colours.set(colour,new T.Color(colour));
  const rgb=tint(colours.get(colour),scale);
  entry.xyz.push(...p,...q,...r,...s);
  entry.rgb.push(...rgb,...rgb,...rgb,...rgb);
  entry.uv.push(...(tex??[0,0,0,v,u,v,u,0]));
  entry.ids.push(i,i+1,i+2,i,i+2,i+3);
 }
 function rect(k,x,y,z,w,h,d,colour,time='scene'){
  const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,n=z-d/2,f=z+d/2;
  const p=[[l,b,n],[r,b,n],[r,t,n],[l,t,n],[l,b,f],[r,b,f],[r,t,f],[l,t,f]];
  for(let j=0;j<6;j++){
   const [i0,i1,i2,i3]=faces[j];quad(k,p[i0],p[i1],p[i2],p[i3],colour,j===2?.78:1,1,1,time);
  }
 }
 // Crossed strips for narrow truss bars and laces; exterior columns and
 // fittings use closed solids. No zero-length geometry at arch end points.
 function rod(k,p,q,w,c,time='scene'){
  const v=q.map((t,i)=>t-p[i]),h=w*.5;
  if(Math.hypot(...v)<1e-5)throw Error('Zero-length member in '+prefix);
  const u=norm(ortho(v,Math.abs(v[1])>.95*Math.hypot(...v)?[1,0,0]:[0,1,0]),h);
  const r=norm(ortho(v,u),h);
  for(const n of [u,r])quad(k,p.map((f,i)=>f-n[i]),q.map((f,i)=>f-n[i]),
    q.map((f,i)=>f+n[i]),p.map((f,i)=>f+n[i]),c,1,1,1,time);
 }
 const collisions=[];
 function block(x,z,w,d,note){
  const bx=originX+x,bz=originZ+z;
  if(![bx,bz,w,d].every(Number.isFinite)||Math.min(w,d)<=0)throw Error('Invalid '+note);
  a.block(bx,bz,w,d);collisions.push({x:bx,z:bz,w,d,note});
 }
 function finish(){
  const report={meshes:0,triangles:0,bytes:0,collision:collisions};
  for(const {kind,time,xyz,rgb,uv,ids} of buckets){
   if(!a[time])continue;
   const g=new T.BufferGeometry();
   for(const [attr,list,n] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])
    g.setAttribute(attr,new T.Float32BufferAttribute(list,n));
   g.setIndex(ids);g.computeVertexNormals();g.computeBoundingSphere();
   const mesh=new T.Mesh(g,mats.get(kind));mesh.name=prefix+kind+' / '+time;
   mesh.position.set(originX,0,originZ);mesh.receiveShadow=true;
   if(gradeAnchor)mesh.userData.gradeAnchor=gradeAnchor;
   mesh.castShadow=['steel','roof','shade','ceramic'].includes(kind);
   a[time].add(mesh);report.meshes++;report.triangles+=ids.length/3;
   report.bytes+=g.index.array.byteLength+Object.values(g.attributes).reduce((n,k)=>n+k.array.byteLength,0);
  }
  return report;
 }
 return {T,lite,rect,quad,rod,block,mat,mats,finish};
}
