import { createRoadIndex } from './campus-packs/campus-road-math.mjs';
import { addCITCStreetEdges, GATE2_WEST_FENCE_JOIN } from './citc-road-frontage.mjs';
import { frame, roadWriter } from './campus-packs/campus-road-geometry.mjs';

// May 2024 Street View faces along Jalan Malinja with Pintu 2 to the left.
// The starting pose is fitted to the existing game Gate 2, not a GPS-to-XZ claim.
export const CITC_STREET_START=Object.freeze({x:-92.6,z:140,yaw:-.96,pitch:-.055,id:'ground'});
const gate=frame([-92.6,134.24]);
export function installCitcStreetview(T,a,grade){
 const root=new T.Group();root.name='CITC / Jalan Malinja photographed threshold';
 a.scene.add(root);
 const w=roadWriter(T,{scene:root,lite:a.lite,block:a.block},{cell:64});
 const mat=new T.MeshStandardMaterial({color:'#56534d',roughness:.96});
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=c.height=192;
  const g=c.getContext('2d');g.fillStyle='#62605a';g.fillRect(0,0,192,192);
  for(let j=-1;j<9;j++)for(let i=-1;i<9;i++){
   const x=i*24+(j%2)*12,y=j*24,k=((i*17+j*37)%13+13)%13;
   g.fillStyle=['#73716a','#74736c','#79766e','#77736a','#7c7970'][k%5];
   g.beginPath();g.moveTo(x+1,y+1);g.lineTo(x+19,y+1);g.lineTo(x+19,y+6);g.lineTo(x+22,y+9);g.lineTo(x+22,y+15);g.lineTo(x+19,y+18);g.lineTo(x+19,y+23);g.lineTo(x+1,y+23);g.lineTo(x+1,y+17);g.lineTo(x+4,y+14);g.lineTo(x+4,y+10);g.lineTo(x+1,y+7);g.closePath();g.fill();
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=a.lite?2:8;
  mat.map=map;mat.color.set(0xffffff);
 }
 // Narrow interlock band across the driveway mouth. Drape it over the
 // existing game street grade, rather than laying a raised slab across it.
 const xyz=[],uv=[],ix=[];
 for(let j=0;j<=16;j++)for(let i=0;i<=24;i++){
  const t=j/16,u=i/24,x0=-6.35+(11.95-2.9*t)*u+(t-.5)*.30,z0=.25+t*6.36-u*1.55;
  const [x,z]=gate(x0,z0);xyz.push(x,grade(x,z)+.134,z);uv.push(x0/1.68,z0/1.68);
  if(i&&j){const k=j*25+i;ix.push(k-26,k-1,k,k-26,k,k-25);}
 }
 const surface=new T.BufferGeometry();surface.setAttribute('position',new T.Float32BufferAttribute(xyz,3));surface.setAttribute('uv',new T.Float32BufferAttribute(uv,2));surface.setIndex(ix);surface.computeVertexNormals();
 const apron=new T.Mesh(surface,mat);apron.name='Gate 2 / grade-following interlocking apron';apron.receiveShadow=true;root.add(apron);
 const pbox=(u,v,h,dx,dz,dy,color,mode=1)=>w.box(gate,u,v,grade(...gate(u,v))+h,dx,dz,dy,color,mode);
 const post=(u,v,y,dx,dz,h,color,foot=true)=>w.post(gate,u,v,grade(...gate(u,v))+y,dx,dz,h,color,1,foot);
 // The little dark fascia and bright posts are on the right side of the
 // entrance as seen from the road. The canopy is not the CITC drive roof.
 const ux=3.7,vz=-5.7, steel=0x4e5152, pale=0xb6b8ad;
 pbox(ux,vz,2.68,3.14,1.93,.17,steel);
 pbox(ux,vz+.95,2.45,3.16,.09,.44,0x4a4d51);
 pbox(ux,vz+.999,2.24,3.16,.026,.044,0xbfc2bb);
 for(const u of [ux-1.31,ux+1.31])for(const v of [vz-.76,vz+.73]){
  post(u,v,-.045,.13,.13,2.64,pale);
 }
 pbox(ux+.58,vz-.47,1.0,1.43,.66,1.94,0xd4d0bb);
 pbox(ux+.58,vz-.115,1.68,1.23,.048,.47,0x415356,2);
 a.block(...gate(ux+.58,vz-.47),1.43,.66);
 const [sx,sz]=gate(3.01,-4.9);
 a.sign?.('PINTU 2',sx,grade(sx,sz)+1.83,sz,1.03,.32,{background:'#355570',color:'#f5f3e9'});
 // Painted threshold bars stay flat; no steps added to a vehicle crossing.
 for(let i=0;i<5;i++)for(let j=0;j<10;j++){
  const v=-.6-i*.55,u=-2.95+j*.59;const q=[[u,v-.075],[u,v+.075],[u+.59,v+.075],[u+.59,v-.075]].map(([a,b])=>{const [x,z]=gate(a,b);return [x,grade(x,z)+.104,z]});
  w.face(q,0xc4a044);
 }
 // Street-facing pale piers and galvanised bars, outside the opening.
 const fenceEnd=GATE2_WEST_FENCE_JOIN[0]+92.6,fenceStart=-6.50;
 for(let i=0;i<2;i++){
  const u=fenceStart+(fenceEnd-fenceStart)*i/2;
  const v=fenceStart+(fenceEnd-fenceStart)*(i+1)/2,len=u-v;
  post(u,0,-.06,.23,.22,1.46,0xcecfc4);
  for(let b=1;b<8;b++)pbox(u-len*b/8,0,.68,.029,.035,1.07,0x969b95);
  pbox((u+v)*.5,0,.18,len,.11,.22,0xb3b4a8);
  for(const h of [.35,1.08])pbox((u+v)*.5,0,h,len,.062,.046,0x929795);
  a.block(...gate((u+v)*.5,0),len,.25);
 }
 // Across the street: match the low rendered compound edge before
 // adding individual addresses or guessing houses behind the trees.
 const road=createRoadIndex().byId.get('gate1-to-gate2');
 const t=road.nearest([-92.6,138.38]).t;
 // On the departure side the campus fence follows the kerb, not the
 // transverse Gate 2 apron. Do not let the fence cut across the through road.
 for(let n=0;n<6;n++){
  const st=t-7.8-n*1.55,en=st-1.55;
  const A=road.at(st,-6.30),B=road.at(en,-6.30);
  const dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz);
  const x=(A[0]+B[0])*.5,z=(A[1]+B[1])*.5,y=grade(x,z),yaw=Math.atan2(-dz,dx),f=frame([x,z],yaw);
  for(const h of [.24,.47,1.09])w.box(f,0,0,y+h,l+.01,.09,.061,0x979e97);
  for(let j=0;j<9;j++)w.box(f,l*(j/9-.5),0,y+.65,.027,.039,1.02,0x9ca39c);
  w.box(f,-l*.5,0,y+.69,.20,.19,1.38,0xcbcec3);
  a.block(x,z,l,.17,yaw);
 }

 for(let n=0;n<6;n++){
  const s0=t-3-n*2.45,s1=s0-2.45;
  const A=road.at(s0,8.15),B=road.at(s1,8.15);
  const dx=B[0]-A[0],dz=B[1]-A[1],length=Math.hypot(dx,dz);
  const x=(A[0]+B[0])/2,z=(A[1]+B[1])/2,y=grade(x,z);
  const f=frame([x,z],Math.atan2(-dz,dx));
  // At the observed junction the near fence is open steel; farther along
  // the right boundary it reads as a peach render wall with a dark plinth.
  const solid=n>=2,h=solid?1.43:1.19,paint=[0xb19d84,0xac937a,0xb39c86][n%3];
  w.box(f,0,0,y+.13,length+.018,.25,.28,0x494b48);
  if(solid){
   w.box(f,0,0,y+.84,length+.018,.23,1.18,paint);
   w.box(f,0,0,y+1.42,length+.04,.29,.075,0xb0aba0);
  }else{
   for(const h0 of [.4,1.11])w.box(f,0,0,y+h0,length+.02,.052,.041,0x838a85);
   for(let j=0;j<13;j++)w.box(f,length*(j/13-.5),0,y+.74,.031,.037,.99,0x979e96);
  }
  w.box(f,length*.48,0,y+h*.5,.16,.24,h+.095,solid?0x92968f:0x8d958d);
  a.block(x,z,length,.25,Math.atan2(-dz,dx));
 }
 const street=addCITCStreetEdges(T,root,road,t,grade,a.lite,a);
 return {root,street,stats:w.finish()};
}
