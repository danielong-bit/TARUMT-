// 2026 official guide, p.12 aerial: a red/brown opaque panel wall, pale
// piers and dark plinth between the learner pool and western parking.
// Exact position/height is inferred from the existing compressed game map:
// outside the x=54.06 pedestrian line, not across it or the UA entrance.
import {POOL_PARKING_WALK} from './pool-layout.mjs';
export const POOL_PARKING_WALL=Object.freeze({x:52.2,z0:-102.7,z1:-80.9,w:.24,h:1.28,bays:10});
function nearParkingSurface(T) {
 // Only the visible near-wall portion of the parking lot is fitted. Drape
 // its surface/paint to the existing slope rather than floating a level pad.
 const {x,z0,z1}=POOL_PARKING_WALL, minX=x-10.0,maxX=x-.26,
 pos=[],color=[],indices=[], asphalt=new T.Color("#777771"), paint=new T.Color("#c7ac54"), gutter=new T.Color("#565b56");
 const quad=(x0,z0,x1,z1,y,c)=>{
  const k=pos.length/3;
  for(const [x,z] of [[x0,z0],[x0,z1],[x1,z0],[x1,z1]]){
   pos.push(x,y,z);color.push(c.r,c.g,c.b);
  }
  indices.push(k,k+1,k+2,k+2,k+1,k+3);
 };
 const nx=15,nz=32;
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const a=minX+(maxX-minX)*i/nx,b=minX+(maxX-minX)*(i+1)/nx;
  const c=z0+(z1-z0)*j/nz,d=z0+(z1-z0)*(j+1)/nz;
  const tone=asphalt.clone().multiplyScalar(.96+.055*Math.sin(i*3.31+j*5.27));
  quad(a,c,b,d,.022,tone);
 }
 // Wide gutter and near row of painted parking bays, all on grade.
 for(let j=0;j<nz;j++)quad(maxX-.24,z0+(z1-z0)*j/nz,maxX,z0+(z1-z0)*(j+1)/nz,.032,gutter);
 const low=z0+.77, high=z1-.77, bays=9, delta=(high-low)/bays;
 for(let j=0;j<=bays;j++){
  const z=low+j*delta;
  for(let i=0;i<7;i++)quad(maxX-5.8+i*.77,z-.034,maxX-5.8+(i+1)*.77,z+.034,.048,paint);
 }
 for(let j=0;j<30;j++)quad(maxX-5.8,low+(high-low)*j/30,maxX-5.73,low+(high-low)*(j+1)/30,.048,paint);
 // Game wayfinding: a single, at-grade pedestrian strip clear of the yellow
 // stalls, wrapping to the *existing* west UA portal, never across the wall.
 // Inferred hardscape, not a claim of surveyed paving or a new entrance.
 const [walkX,portalZ]=POOL_PARKING_WALK[2],half=.66,west=walkX-half,east=walkX+half;
 const middle=new T.Color('#aaaca2'),edge=new T.Color('#c2c1ad');
 const paver=(x0,za,x1,zb,i,j)=>{
  const col=middle.clone().multiplyScalar(.94+.065*Math.sin(i*4.3+j*2.5));
  quad(x0,za,x1,zb,.041,col);
 };
 // Butt-joint the corner so it has no overlapping coplanar faces. The short
 // cross-piece terminates flush against the UA portal's gridded slab.
 const north=portalZ-half;
 const sections=Math.ceil((z1-north)/.60);
 for(let j=0;j<sections;j++){
  const a=north+(z1-north)*j/sections,b=north+(z1-north)*(j+1)/sections;
  for(let i=0;i<2;i++)paver(west+i*half,a,west+(i+1)*half,b,i,j);
  quad(west,a,west+.041,b,.049,edge);
  if(a>=portalZ+half)quad(east-.041,a,east,b,.049,edge);
 }
 const [portalStart]=POOL_PARKING_WALK[3],spans=Math.ceil((portalStart-east)/.6);
 for(let i=0;i<spans;i++){
  const a=east+(portalStart-east)*i/spans,b=east+(portalStart-east)*(i+1)/spans;
  for(let j=0;j<2;j++)paver(a,north+j*half,b,north+(j+1)*half,i,j);
  quad(a,north,b,north+.041,.049,edge);
  quad(a,portalZ+half-.041,b,portalZ+half,.049,edge);
 }
 const geom=new T.BufferGeometry();geom.setAttribute("position",new T.Float32BufferAttribute(pos,3));geom.setAttribute("color",new T.Float32BufferAttribute(color,3));geom.setIndex(indices);geom.computeVertexNormals();
 const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({name:"Pool parking / bitumen and faded yellow bays",vertexColors:true,roughness:.95}));
 mesh.name="Campus / pool-side parking apron";mesh.userData.gradeSurface=true;mesh.receiveShadow=true;return mesh;
}
function addPoolPalms(T,a,parts) {
 // Small palms appear in the official aerial between learner pool and wall.
 // Keep trunks toward the wall and fronds above the existing walking line.
 const stems=[[53.02,-88.8,1.94],[53.04,-86.15,2.12],[53.03,-83.55,1.84]], pos=[],colors=[];
 const tri=(a,b,c,tone)=>{
  const col=new T.Color(tone);
  for(const p of [a,b,c]){pos.push(...p);colors.push(col.r,col.g,col.b);}
 };
 for(const [x,z,h] of stems){
  parts.push({x,y:.05,z,w:.54,h:.10,d:.54,c:"#9b9a78"});
  parts.push({x,y:h/2+.08,z,w:.105,h:h,d:.105,c:"#877b5f"});
  for(let k=0;k<9;k++) {
   const ang=k*Math.PI*2/9+z*.12,dx=Math.cos(ang),dz=Math.sin(ang),len=.58+.12*Math.sin(k*2.2),head=h+.08;
   const center=t=>[x+dx*t*len,head+.30*Math.sin(t*Math.PI)-.17*t,z+dz*t*len];
   for(let i=0;i<6;i++){
    const t=i/6, u=(i+1)/6, A=center(t),B=center(u),width=.13*Math.sin(Math.PI*(t+.067))+.032;
    for(const side of [-1,1]){
     const E=center(Math.min(1,u+.05));E[0]+=dz*width*side+dx*.07;E[2]-=dx*width*side-dz*.07;E[1]-=.08;
     tri(A,B,E,(i+k)%3===0?"#718c49":"#3d6e42");
    }
   }
  }
  a.block(x,z,.54,.54,0);
 }
 const geom=new T.BufferGeometry();geom.setAttribute("position",new T.Float32BufferAttribute(pos,3));geom.setAttribute("color",new T.Float32BufferAttribute(colors,3));geom.computeVertexNormals();
 const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({name:"Pool parking / palm fronds",vertexColors:true,side:T.DoubleSide,roughness:.85}));mesh.name="Campus / learner pool ornamental palms";mesh.userData.gradeSurface=true;mesh.receiveShadow=true;a.scene.add(mesh);
}
export function installPoolBoundary(T,a) {
 const {x,z0,z1,w,h,bays}=POOL_PARKING_WALL, dz=(z1-z0)/bays;
 const parts=[],screens=[];
 const panel=(x,y,z,w,h,d,c)=>parts.push({x,y,z,w,h,d,c});
 for(let i=0;i<bays;i++){
  const z=z0+(i+.5)*dz;
  // Dark retaining/plinth strip reaches below the variable terrain surface.
  panel(x,.015,z,w+.06,.63,dz+.026,"#53534b");
  screens.push({x,y:.81,z,w,h:h-.36,d:dz-.17,c:i%3===1?"#934e40":"#9c5748"});
  panel(x,h+.015,z,w+.04,.09,dz-.17,"#c0ae9a");
 }
 for(let i=0;i<=bays;i++){
  const z=z0+i*dz;
  panel(x,.62,z,w+.09,1.39,.18,"#ded5c1");
  panel(x,1.345,z,w+.14,.08,.24,"#ece3d2");
 }
 // Three longitudinal concrete seating tiers on the sheltered side, fitted
 // between the existing west footpath and the canopy column feet. No new
 // public entrance or swim route is invented.
 const seatX=55.48,seatZ=-96.51,seatD=6.9;
 for(let i=0;i<3;i++){
  const height=.25+.22*i;
  panel(seatX+.48-.48*i,height/2,seatZ,.48,height,seatD,"#bfc0b8");
  panel(seatX+.48-.48*i,height+.014,seatZ,.48,.028,seatD,"#dfded3");
 }
 addPoolPalms(T,a,parts);
 const mat=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),s=new T.Vector3();
 function batch(name,items,material,shadow=true){
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,items.length);
  items.forEach((p,i)=>{mat.compose(v.set(p.x,p.y,p.z),q,s.set(p.w,p.h,p.d));mesh.setMatrixAt(i,mat);mesh.setColorAt(i,new T.Color(p.c));});
  mesh.name=name;mesh.castShadow=shadow;mesh.receiveShadow=true;mesh.computeBoundingSphere();a.scene.add(mesh);return mesh;
 }
 batch("Campus / swimming pool parking divider",parts,new T.MeshStandardMaterial({name:"Pool parking / pale piers and concrete plinth",roughness:.88}));
 // Perforated red masonry seen behind the spectator tiers in recent photos.
 // Alpha-tested holes are in one batched panel mesh, not hundreds of cubes.
 const tw=192,th=96,texels=new Uint8Array(tw*th*4);
 for(let j=0;j<th;j++)for(let i=0;i<tw;i++){
  const col=(Math.floor(j/12)%2)*6+i, u=col%12,v=j%12, at=(j*tw+i)*4;
  const hole=Math.pow((u-5.5)/3.2,2)+Math.pow((v-5.5)/3.2,2)<1;
  const value= (u===0||v===0)?180:Math.round(224+9*Math.sin(i*1.3+j*2.9));
  texels[at]=value;texels[at+1]=value;texels[at+2]=value;texels[at+3]=hole?0:255;
 }
 const screenMap=new T.DataTexture(texels,tw,th,T.RGBAFormat);
 screenMap.colorSpace=T.SRGBColorSpace;screenMap.magFilter=T.LinearFilter;screenMap.minFilter=T.LinearMipmapLinearFilter;screenMap.generateMipmaps=true;screenMap.needsUpdate=true;
 batch("Campus / swimming pool red ventilated screens",screens,new T.MeshStandardMaterial({name:"Pool parking / perforated fired clay",map:screenMap,alphaTest:.42,roughness:.87}),false);
 // Game guidance, not a reproduction of an unverified campus sign. Mount to
 // the car park side of a solid pier/panel; facing east, north is on the left.
 const direction=a.sign?.("←  SWIMMING POOL",x-w/2-.026,.86,z0+4.5*dz,1.74,.42,{
  yaw:-Math.PI/2,background:"#284a48",color:"#f1eadb",aspect:1.74/.42,subtitle:"VIA SPORTS COMPLEX · BLOCK UA"
 });
 if(direction){direction.name="Campus / pool pedestrian directions";direction.userData.gradeAnchor=[x,z0+4.5*dz];}
 a.scene.add(nearParkingSurface(T));
 a.block(x,(z0+z1)/2,w+.14,z1-z0+.24,0);
 a.block(seatX,seatZ,1.44,seatD,0);
 return {};
}
