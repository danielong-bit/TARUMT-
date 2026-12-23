import {dressBusBays} from './bus-bays.mjs';
import {vergeDetails} from './malinja-verge.mjs';
import {installPagar} from './pintu-fence.mjs';
import {apronPoint,gateFooting,paverY,tiledVerge} from './pintu-paving.mjs';
import {gateDetails} from './pintu-two.mjs';
import { createRoadIndex } from './campus-packs/campus-road-math.mjs';
import { addCITCStreetEdges } from './citc-road-frontage.mjs';
import { frame, roadWriter } from './campus-packs/campus-road-geometry.mjs';

// Face the driveway from the existing Jalan Malinja route origin.
export const CITC_STREET_START=Object.freeze({x:-92.6,z:140,yaw:.205,pitch:.105,id:'ground'});
const gate=frame([-92.6,134.24]);
export function installCitcStreetview(T,a,grade){
 const root=new T.Group();root.name='CITC / Jalan Malinja photographed threshold';
 a.scene.add(root);
 const w=roadWriter(T,{scene:root,after:a.after??root,lite:a.lite,block:a.block},{cell:64});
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
  const [x0,z0]=apronPoint(i/24,j/16);
  const [x,z]=gate(x0,z0);xyz.push(x,grade(x,z)+paverY,z);uv.push(x0/1.68,z0/1.68);
  if(i&&j){const k=j*25+i;ix.push(k-26,k-1,k,k-26,k,k-25);}
 }
 const surface=new T.BufferGeometry();surface.setAttribute('position',new T.Float32BufferAttribute(xyz,3));surface.setAttribute('uv',new T.Float32BufferAttribute(uv,2));surface.setIndex(ix);surface.computeVertexNormals();
 const apron=new T.Mesh(surface,mat);apron.name='Gate 2 / grade-following interlocking apron';apron.receiveShadow=true;root.add(apron);
 const road=createRoadIndex().byId.get('gate1-to-gate2');
 const t=road.nearest([-92.6,138.38]).t;
 installPagar(T,root,a,w,grade,road,t);
 tiledVerge(w,grade);
 gateDetails(T,root,a,w,grade,road,t);
 // Opposite residential boundary.
 for(let n=0;n<6;n++){
  const s0=t-3-n*2.45,s1=s0-2.45;
  const A=road.at(s0,8.15),B=road.at(s1,8.15);
  const dx=B[0]-A[0],dz=B[1]-A[1],length=Math.hypot(dx,dz);
  const x=(A[0]+B[0])/2,z=(A[1]+B[1])/2,y=grade(x,z);
  const f=frame([x,z],Math.atan2(-dz,dx));
  // At the observed junction the near fence is open steel; farther along
  // the right boundary it reads as a peach render wall with a dark plinth.
  const solid=n>=2,h=solid?1.43:1.19,paint=[0xc6a68c,0xc09f89,0xcbaa95][n%3];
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
 const neighbourhood=roadWriter(T,{scene:root,lite:a.lite},{cell:50});
 vergeDetails(neighbourhood,a,grade);
 dressBusBays(neighbourhood,a,grade);
 neighbourhood.finish();
 const street=addCITCStreetEdges(T,root,road,t,grade,a.lite,{...a,gateGround:gateFooting(grade)});
 return {root,street,stats:w.finish()};
}
