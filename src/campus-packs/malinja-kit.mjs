// Small, isolated writer for Jalan Malinja 2. All vertex positions are in
// the same (r, y, s) frame; the base transform is applied once, at the parent.
// No random draws are taken from the game's shared world generator.
import {malinjaPoint, MALINJA_TURN} from './malinja-profile.mjs';

const tau=2*Math.PI;
export const seeded=(state=129943)=>()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
const add=(a,b,d=1)=>a.map((n,k)=>n+b[k]*d);
const unit=a=>{const k=Math.hypot(...a)||1;return a.map(n=>n/k)};
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];

function texture(T){
 const size=128,rgba=new Uint8Array(size*size*4),rng=seeded(88217);
 for(let i=0;i<size*size;i++){
   const a=218+32*rng()-(rng()<.02?36:0);
   rgba.set([a+2,a+1,a,255],i*4);
 }
 const tex=new T.DataTexture(rgba,size,size,T.RGBAFormat);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.name='Malinja / seeded mineral flecks';tex.needsUpdate=true;return tex;
}
export function malinjaKit(T,a,baseY=0){
 const groups=[a.scene,a.after??a.scene].map((root,i)=>{
   const g=new T.Group();g.name='Malinja / '+(i?'rain':'public street');
   g.position.y=baseY;g.userData.malinja=true;g.userData.leaveUnchanged=true;g.userData.fixedSitePad=true;
   root.add(g);return g;
 });
 const grain=texture(T),bins=new Map(),tints=new Map(),rng=seeded(4671383);
 const mats=[
  new T.MeshStandardMaterial({name:'Jalan Malinja 2 / paving',map:grain,vertexColors:true,side:T.DoubleSide,roughness:.94}),
  new T.MeshStandardMaterial({name:'Taman Bunga Raya / plaster & leaves',map:grain,vertexColors:true,side:T.DoubleSide,roughness:.84}),
  new T.MeshStandardMaterial({name:'Malinja / coated frames',vertexColors:true,side:T.DoubleSide,roughness:.42,metalness:.12}),
  new T.MeshStandardMaterial({name:'Malinja / wet verge',map:grain,vertexColors:true,side:T.DoubleSide,roughness:.2,metalness:.09})
 ];
 // Reuse the campus’s own hand-drawn spray cutout if the arrival pack is present.
 // The standalone geometry does not require DOM, another texture or a fetch.
 a.scene.traverse?.(o=>{if(!mats[4]&&o.material?.map?.name==='Arrival · raintree sprays'&&o.material.vertexColors)mats[4]=o.material;});
 const stats={triangles:0,drawables:0,vertices:0,bytes:0,barriers:0,signs:0};
 function face(c,pts,m=1,gain=1){
   const key=(pts[0][2]<38?0:pts[0][2]<73?1:2)+':'+m;
   if(!bins.has(key))bins.set(key,{p:[],uv:[],rgb:[],ix:[],m});
   const {p,uv,rgb,ix}=bins.get(key),n=p.length/3;
   if(!tints.has(c))tints.set(c,new T.Color(c));
   const col=tints.get(c);
   let i=0;
   for(const [r,y,s] of pts){
     const [x,z]=malinjaPoint(r,s),k=Array.isArray(gain)?gain[i++]:gain;
     if(m===4){const j=p.length/3-n;uv.push(+(j===1||j===2),+(j>1));}
     else uv.push((r+.13*s+.42*y)/2.4,(s-.13*r+.73*y)/2.4);
     p.push(x,y,z);
     rgb.push(col.r*k,col.g*k,col.b*k);
   }
   for(let j=2;j<pts.length;j++)ix.push(n,n+j-1,n+j);
 }
 function box(r,y,s,w,h,d,c,m=1,v=1){
   const x=r-w/2,X=r+w/2,z=s-d/2,Z=s+d/2,L=y-h/2,H=y+h/2;
   const A=[x,L,z],B=[x,L,Z],C=[X,L,Z],D=[X,L,z],E=[x,H,z],F=[x,H,Z],G=[X,H,Z],I=[X,H,z];
   face(c,[E,F,G,I],m,v);face(c,[D,C,B,A],m,v*.58);
   face(c,[A,B,F,E],m,v*.92);face(c,[D,I,G,C],m,v*.94);
   face(c,[A,E,I,D],m,v);face(c,[B,C,G,F],m,v*.91);
 }
 function rod(a,b,r,c,m=1,n=5,r2=r){
   const axis=unit(add(b,a,-1)),u=unit(cross(axis,Math.abs(axis[1])>.875?[1,0,0]:[0,1,0])),v=cross(axis,u);
   const q=(p,k,w)=>add(add(p,u,w*Math.cos(k*tau/n)),v,w*Math.sin(k*tau/n));
   for(let k=0;k<n;k++)face(c,[q(a,k,r),q(a,k+1,r),q(b,k+1,r2),q(b,k,r2)],m,.98-.062*(k%3));
 }
 function block(r,s,w,d,angle=0){
   const [x,z]=malinjaPoint(r,s);a.block?.(x,z,w,d,MALINJA_TURN+angle);stats.barriers++;
 }
 // Procedural road furniture. Visible words are intentionally limited to
 // public wayfinding; no business marks, home numbers, names or phone numbers.
 function sign(label,r,y,s,w,h,background,color='#fffcec',angle=Math.PI){
   const [x,z]=malinjaPoint(r,s);
   const obj=a.sign?.(label,x,y,z,w,h,{background,color,yaw:MALINJA_TURN+angle});
   if(obj?.isObject3D){obj.name='Malinja / '+label;groups[0].add(obj);stats.signs++;}
 }
 function finish(){
   for(const [key,{p,uv,rgb,ix,m}] of bins){
     const geo=new T.BufferGeometry();
     geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
     // These vertex tints are in linear space and normals are unit vectors.
     // Normalized bytes avoid two extra 3×float streams for 100k vertices.
     const colors=new Uint8Array(rgb.length);
     for(let i=0;i<rgb.length;i++)colors[i]=Math.round(Math.min(1,Math.max(0,rgb[i]))*255);
     geo.setAttribute('color',new T.BufferAttribute(colors,3,true));
     geo.setIndex(ix);geo.computeVertexNormals();
     const values=geo.attributes.normal.array,normals=new Int8Array(values.length);
     for(let i=0;i<values.length;i++)normals[i]=Math.round(values[i]*127);
     geo.setAttribute('normal',new T.BufferAttribute(normals,3,true));
     geo.computeBoundingBox();geo.computeBoundingSphere();
     const mesh=new T.Mesh(geo,mats[m]);mesh.name='Malinja / batch '+key;
     mesh.receiveShadow=true;mesh.castShadow=m===1||m===2;
     groups[m===3?1:0].add(mesh);stats.drawables++;stats.triangles+=ix.length/3;stats.vertices+=p.length/3;
     stats.bytes+=geo.index.array.byteLength+Object.values(geo.attributes).reduce((n,attr)=>n+attr.array.byteLength,0);
   }
   return stats;
 }
 return {face,box,rod,block,sign,rng,groups,finish,sprays:!!mats[4],lite:!!a.lite};
}
