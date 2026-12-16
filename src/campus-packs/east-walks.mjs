/**
 * Existing East July-plan court graph. Replacement for the V6 horizontal
 * slabs on the *same* eight links. Height comes from the campus ground field,
 * so paths and posts have no independent collision floor or teleport layer.
 */
import {campusProfile} from '../campus-height.mjs';
import {COURT_NODES,LINKS} from './infill-links.mjs';

export function installEastWalks(T,kit,a,map){
 const v=[],colors=[],indices=[];
 const paint=new T.Color();
 const quad=(p,q,r,s,ink)=>{
  const k=v.length/3;paint.set(ink);
  for(const t of [p,q,r,s]){v.push(...t);colors.push(paint.r,paint.g,paint.b);}
  indices.push(k,k+1,k+2,k,k+2,k+3);
 };
 const drop=(t,y)=>[t[0],t[1]-y,t[2]];
 const tile=(p,q,r,s,thick,top,side,first=false,last=false)=>{
  quad(p,q,r,s,top);
  const [a,b,c,d]=[p,q,r,s].map(t=>drop(t,thick));
  quad(a,d,c,b,side);quad(p,a,b,q,side);quad(s,r,c,d,side);
  if(first)quad(p,s,d,a,side);
  if(last)quad(q,b,c,r,side);
 };
 for(const [i,[from,to]] of LINKS.entries()){
  const A=COURT_NODES[from],B=COURT_NODES[to];
  const [x0,z0]=map(...A),[x1,z1]=map(...B),dx=x1-x0,dz=z1-z0;
  const L=Math.hypot(dx,dz),sn=dx/L,cs=dz/L;
  const b=kit.local((A[0]+B[0])/2,(A[1]+B[1])/2,Math.atan2(dx,dz));
  const P=(u,t,h,level=false)=>{
   const x=x0+t*sn+u*cs,z=z0+t*cs-u*sn;
   return [x,h+campusProfile(level?x0+t*sn:x,level?z0+t*cs:z),z];
  };
  // A thin pitched grey roof over the same shaded route. Endpoint and ridge
  // top heights agree between segments. Both material tiers share the geometry.
  const n=Math.max(4,Math.ceil(L/(a.lite?.88:.68)));
  const h=2.899+.023*i;
  const edge=.09;
  for(let j=0;j<n;j++){
   const lo=-edge+(L+edge*2)*j/n,hi=-edge+(L+edge*2)*(j+1)/n;
   const span=(u1,u2,y1,y2,thick,top,side,level=false)=>
    tile(P(u1,lo,y1,level),P(u1,hi,y1,level),P(u2,hi,y2,level),P(u2,lo,y2,level),thick,top,side,j===0,j===n-1);
   const floor=.067+i*.0024;
   // A transverse centre joint controls grade error where the SE walk turns.
   for(let k=0;k<4;k++)span(-1.35+.675*k,-1.35+.675*(k+1),floor,floor,.136,j%3?'#b9ae9a':'#b7ab99','#a19684');
   for(const side of [-1,1]){
    const u1=side*1.493,u2=side*1.392;
    if(side<0){
     span(u1,0,h-.124,h+.103,.099,'#a6aba9','#8a938c',true);
     span(u1,u2,h-.121,h-.121,.194,'#858f8e','#788482',true);
    }else{
     span(0,u1,h+.103,h-.124,.099,'#a6aba9','#8a938c',true);
     span(u2,u1,h-.121,h-.121,.194,'#858f8e','#788482',true);
    }
   }
   span(-.061,.061,h+.132,h+.132,.058,'#b9bcb6','#9c9e99',true);
  }
  const posts=Math.max(1,Math.round((L-2.05)/4.145));
  for(let j=0;j<posts;j++){
   const along=L*((j+.5)/posts),v=along-L/2;
   const hy=P(0,along,h-.182)[1];
   for(const side of [-1,1]){
    const u=1.127*side,H=hy-P(u,along,0)[1];
    b.wall(u,H/2,v,.093,H+.072,.093,'#687573');
    b.put(u,.226,v,.169,.314,.169,'#dbd5c4');
   }
   b.put(0,h-.237,v,2.395,.121,.144,'#ccc7ba');
   b.put(0,h-.304,v,.776,.037,.114,'#faefcf');
  }
 }
 for(const key of ['west','east','garden','model']){
  const b=kit.local(...COURT_NODES[key]);
  // Cap each column junction without replacing an inclined path by a flat
  // slab. Roof hubs remain horizontal over their central column lines.
  const g=(u,v)=>{const [x,z]=b.point(u,v);return [x,campusProfile(x,z)+.094,z];};
  for(let i=-2;i<2;i++)for(let j=-2;j<2;j++){
   const x=i*.845,z=j*.845;
   tile(g(x,z),g(x,z+.845),g(x+.845,z+.845),g(x+.845,z),.143,'#b3a593','#95866f',j===-2,j===1);
  }
  b.put(0,3.218,0,3.57,.127,3.57,'#a7aaac');b.roof(0,3.267,0,3.582,.41,3.582,'#8c9390');
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(v,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setIndex(indices);
 geometry.computeVertexNormals();geometry.computeBoundingSphere();geometry.computeBoundingBox();
 // Leave the undersides visible, but cast shadows from the back faces only.
 // A two-sided depth pass across the thin slab produces false diagonal
 // shadow bands from the slab itself on the 1024px light map.
 const material=new T.MeshStandardMaterial({name:'East / walkway cement',vertexColors:true,roughness:.829,side:T.DoubleSide,shadowSide:T.BackSide});
 const mesh=new T.Mesh(geometry,material);
 mesh.name='East · shaded longitudinal court';mesh.castShadow=mesh.receiveShadow=true;
 mesh.userData.leaveUnchanged=true;
 a.scene.add(mesh);
 return mesh;
}
