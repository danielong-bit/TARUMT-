import {drawPoolCanopy} from './pool-canopy.mjs';
/**
 * Club House lap-pool court. Schematic alignment with map vectors 61 and 62,
 * shortened to leave both existing building façades unchanged. An open deck
 * does not imply a swimming or sports-booking feature. No photographic assets.
 */
export const POOL_ORIGIN=[931,355];
export const DECK_SIZE=[29.62,22.08];
export const BASINS=Object.freeze([
 {name:'main',x:0,z:0,w:10.76,d:17.48,lanes:8},
 {name:'west',x:-10.28,z:5.03,w:4.12,d:7.05,lanes:0}
]);
const tau=2*Math.PI;
const clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
const grain=(x,y)=>((Math.imul(x+1777,73856093)^Math.imul(y+622,19349663))>>>0)%617/617;
function data(T,rgba,w,h,color=true){
 const map=new T.DataTexture(rgba,w,h,T.RGBAFormat);
 if(color)map.colorSpace=T.SRGBColorSpace;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
 map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
 return map;
}
// Perspective comes from actual moving eye and lit vertex normals. Sun catches
// the shallow normal field. There is no baked sky image or offscreen scene.
function ripple(T,spec,lite){
 const w=spec.lanes?128:64,h=spec.lanes?256:128;
 const rgb=new Uint8Array(w*h*4),slope=new Uint8Array(w*h*4);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const k=(j*w+i)*4,u=(i+.5)/w,v=(j+.5)/h;
  const x=u*spec.w,z=v*spec.d;
  const a=x*3.9+Math.sin(z*1.2+.74),b=z*5.4-Math.cos(x*3.2),c=z*1.75+x*.7;
  const ca=Math.sin(a),cb=Math.cos(b),h1=Math.sin(.52*z+ca*.5);
  const warp=ca*.031+cb*.021,jitter=(grain(i,j)-.5)*4;
  const distance=Math.min(u,1-u)*spec.w,end=Math.min(v,1-v)*spec.d;
  const line=spec.lanes?Math.abs(((u+warp/spec.w)*spec.lanes%1)-.5)*spec.w/spec.lanes:10;
  const mark=(line<.081&&end>.68)||(line<.392&&Math.abs(end-.75+warp)<.074);
  const edge=Math.min(distance,end)<.118;
  const light=13*Math.sin(c)+5*ca*cb+8*h1+18*Math.pow(Math.max(0,ca*.5+cb*.5),7)+jitter;
  const fade=1-Math.min(.43,.19/(.37+Math.min(distance,end)));
  const base=edge?[35,95,122]:mark?[23,77,106]:spec.lanes?[52,158,191]:[79,174,195];
  for(let l=0;l<3;l++)rgb[k+l]=clamp((base[l]+light)*fade);
  rgb[k+3]=slope[k+3]=255;
  slope[k]=clamp(127+23*Math.cos(a)+13*Math.sin(c));
  slope[k+1]=clamp(127+28*Math.sin(b)+9*ca);slope[k+2]=251;
 }
 const material=new T.MeshStandardMaterial({name:'Pool / rippled lap tiles',map:data(T,rgb,w,h),roughness:.28,metalness:.055});
 if(!lite){material.normalMap=data(T,slope,w,h,false);material.normalScale.set(.38,.38);}
 return material;
}
function paving(T){
 const w=384,h=288,out=new Uint8Array(w*h*4);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const k=4*(j*w+i),joints=i%8===0||j%8===0;
  const value=grain(i>>3,j>>3)*8+grain(i,j)*6-8-(joints?20:0);
  out[k]=clamp(198+value);out[k+1]=clamp(193+value);out[k+2]=clamp(178+value);out[k+3]=255;
 }
 return new T.MeshStandardMaterial({name:'Pool / nonslip paving',map:data(T,out,w,h),roughness:.73});
}
export function installClubPool(T,a,{map,lite=a.lite??false}={}){
 const [X,Z]=map(...POOL_ORIGIN),[W,D]=DECK_SIZE;
 const cream='#edece1',ceramic='#91b7b9',steel='#9aaeb6',leg='#d1d3c9',rail='#617985';
 const blue='#2b6394',red='#be4e38',lead='#524e4b';
 const cube=new T.BoxGeometry(1,1,1),section=new T.CylinderGeometry(.5,.5,1,lite?5:7),slab=new T.PlaneGeometry(1,1);
 const data=[[],[]],m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),s=new T.Vector3(),yx=new T.Vector3(0,1,0),p=new T.Vector3();
 const expose=(x,z,w,d)=>a.block(X+x,Z+z,w,d,0);
 const hard=(x,y,z,w,h,d,hex,rz=0,rx=0)=>{
  q.setFromEuler(new T.Euler(rx,0,rz));
  m.compose(v.set(X+x,y,Z+z),q,s.set(w,h,d));data[0].push([m.clone(),hex]);
 };
 const rod=(a,b,width,hex=steel)=>{
  p.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const len=p.length();
  q.setFromUnitVectors(yx,p.normalize());
  m.compose(v.set(X+(a[0]+b[0])*.5,(a[1]+b[1])*.5,Z+(a[2]+b[2])*.5),q,s.set(width,len,width));data[1].push([m.clone(),hex]);
 };
 const surface=(name,x,z,w,d,y,mat)=>{
  const o=new T.Mesh(slab,mat);o.name=name;o.position.set(X+x,y,Z+z);o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);
  o.receiveShadow=true;a.scene.add(o);
 };
 // The entire slab fits in the vacant strip, not underneath the UA north wall.
 // Eastern edge of the sports footpath is 55.29. Close the grass seam to that path.
 hard(0,.012,0,W,.115,D,'#aaa393');
 surface('Campus / club deck',0,0,W,D,.074,paving(T));
 for(const pool of BASINS){
  const {name,x,z,w,d,lanes}=pool;
  // Water is opaque for depth consistency with mobile postprocessing. Guard
  // geometry reaches the wet lip itself; no broad "keep out" around the deck.
  surface('Campus / '+name+' basin',x,z,w,d,.087,ripple(T,pool,lite));
  expose(x,z,w+.23,d+.23);
  for(const side of [-1,1]){
   hard(x+side*(w/2+.053),.119,z,.151,.092,d+.257,cream);
   hard(x,.119,z+side*(d/2+.053),w+.24,.092,.151,cream);
   hard(x+side*(w/2+.2),.085,z,.108,.019,d+.415,ceramic);
   hard(x,.085,z+side*(d/2+.2),w+.514,.019,.108,ceramic);
   hard(x+side*(w/2+.31),.08,z,.074,.011,d+.61,rail);
   hard(x,.08,z+side*(d/2+.31),w+.70,.011,.074,rail);
  }
  if(!lanes)continue;
  // Scale and lane count are interpretive. Use separate floating segments,
  // high-contrast pale breaks and red end runs, not a second picture plane.
  for(let lane=1;lane<lanes;lane++){
   const cx=x-w*.5+lane*w/lanes,n=lite?24:44,step=(d-.09)/n;
   for(let i=0;i<n;i++){
    const cz=z-d/2+.045+(i+.5)*step;
    const tone=i%4===1?cream:(i<n*.16||i>n*.84?red:blue);
    rod([cx,.121,cz-step*.486],[cx,.121,cz+step*.486],.058,tone);
   }
  }
  for(let j=0;j<lanes;j++){
   const px=x-w/2+(j+.5)*w/lanes,pz=z-d/2-.202;
   hard(px,.112,pz,.487,.069,.358,lead);
   hard(px,.274,pz,.28,.322,.25,leg);
   hard(px,.449,pz,.547,.086,.478,cream,0,.063);
   hard(px,.496,pz,.489,.020,.413,blue,0,.063);
   if(!lite)rod([px-.173,.29,pz+.185],[px+.173,.29,pz+.185],.035,steel);
  }
  expose(x,z-d/2-.181,w-.692,.537);
  for(const side of [-1,1]){
   const cx=x+side*w/2,cz=z+side*5.91;
   for(const f of [-1,1]){
    const zz=cz+f*.224;
    const points=[[cx+side*.409,.078,zz],[cx+side*.409,.734,zz],[cx+side*.357,.857,zz],[cx+side*.218,.921,zz],[cx+side*.015,.921,zz],[cx-side*.128,.839,zz],[cx-side*.158,.682,zz],[cx-side*.158,.091,zz]];
    for(let j=1;j<points.length;j++)rod(points[j-1],points[j],.044,steel);
    hard(cx+side*.409,.091,zz,.123,.034,.123,steel);
   }
   rod([cx-side*.158,.202,cz-.224],[cx-side*.158,.202,cz+.224],.047);
   expose(cx+side*.208,cz,.501,.524);
  }
 }
 // A high partial barrel and a lower west strip replace the small pitched roof.
 drawPoolCanopy({hard,rod,expose,lite});
 const sx=11.61;
 for(const z of [-2.39,2.39]){
  hard(sx+.62,.456,z,.507,.112,3.39,cream);
  for(const side of [-1,1])hard(sx+.62,.257,z+side*1.115,.36,.37,.212,leg);
  for(let i=0;i<2;i++)hard(sx+.846,.673+.121*i,z,.085,.102,3.27,cream);
  expose(sx+.62,z,.537,3.398);
 }
 // A ring and two rails are geometry to keep parallax at eye level.
 const ring=[sx-1.546,1.326,.035];
 for(let i=0;i<20;i++){
  const arc=n=>[ring[0],ring[1]+.326*Math.cos(n*tau/20),ring[2]+.326*Math.sin(n*tau/20)];
  rod(arc(i),arc(i+1),.108,i%5===0?cream:'#d4552c');
 }
 expose(ring[0],ring[2],.124,.771);
 for(let i=0;i<2;i++){
  const elements=data[i],mat=new T.MeshStandardMaterial({name:i?'Club / pool fittings':'Club / edge tile',roughness:i?.405:.64,metalness:i?.14:.02});
  const mesh=new T.InstancedMesh(i?section:cube,mat,elements.length);
  mesh.name=i?'Campus / lap floats and rails':'Campus / coping and shelter';
  for(let j=0;j<elements.length;j++){mesh.setMatrixAt(j,elements[j][0]);mesh.setColorAt(j,new T.Color(elements[j][1]));}
  mesh.castShadow=!i;mesh.receiveShadow=true;mesh.computeBoundingSphere();a.scene.add(mesh);
 }
 return {zones:[{id:'club-pool',displayName:'Swimming Pool  ·  Deck',status:'photo-exterior',bounds:[X-W/2,Z-D/2,X+W/2,Z+D/2]}],stats:{solids:data[0].length,rails:data[1].length,basins:BASINS.length}};
}
