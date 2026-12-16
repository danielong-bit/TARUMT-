import {melatiBands,melatiSeams} from './melati-grade.mjs';
import {MELATI_BOARDS} from './campus-packs/campus-road-signs.mjs';
import {melatiStreetscape} from './melati-streetscape.mjs';
// A compressed, separately placed Gate 3 side route (not part of Gate 1).
// The real covered walkway has supports only along the campus fence side.
export const MELATI_START=[-286.1,-115.3];
export const GATE3=[-213.18,-24.14];
export const MELATI_PATH=[GATE3,[-222.1,-42.5],[-229.7,-53.4],[-244.2,-68.8],[-262.1,-90.9],[-277.0,-107.0],MELATI_START,[-297.2,-127.2]];
export function buildMelati(T,a){
 const {scene,present,after,box,mat,block,sign}=a;
 const steel=mat('walkway galvanized metal','#555d59'),roof=mat('walkway corrugated roofing','#566061'),brown=mat('roof rust','#73564a'),floor=mat('walkway curb concrete','#a3a39d');
 floor.color?.set('#d8dbe0');
 const joint=mat('expansion joint','#646661'),black=mat('walkway drain','#383f39'), plant=mat('campus hedge leaves','#657443'),road=mat('gate asphalt','#555956');
 const glow=mat('off-white fixture','#bbbdb0'), cable=new T.MeshStandardMaterial({color:'#727a74',roughness:.71});
 function b(x,y,z,w,h,d,m,ang=0){const q=box(x,y,z,w,h,d,m,ang);return q;}
 const band=melatiBands(T,a,MELATI_PATH),beams=[-1.60,-.42,.78,1.80],seams=[];
 if(band){
  band('covered walk',floor,0,3.11,.008,.095,{from:0,extension:.16,step:.75});
  band('shelter',roof,.10,3.62,2.815,.09,{extension:.105});
  for(const u of beams)band('eave '+u,steel,u,.046,2.7265,.069,{extension:.08,step:1.8});
  band('service drive',road,9.4,6.6,.057,.074,{extension:.475});
 }
 const extra=melatiStreetscape(T,a,band);
 function patch(A,B,columns,index){
  const [x,z]=A,[xx,zz]=B,dx=xx-x,dz=zz-z,L=Math.hypot(dx,dz), ang=Math.atan2(dx,dz),ct=Math.cos(ang),st=Math.sin(ang);
  const around=(d,u)=>[x+dx*d+ct*u,z+dz*d-st*u];
  const side=1;
  const unit=(s,t,y,w,h,d,m)=>{const [x,z]=around(s,t*side);return b(x,y,z,w,h,d,m,ang);};
  if(!band)unit(.5,0,.048,3.11,.095,L+.32,floor);
  if(!columns)return;
  if(!band)unit(.5,.10,2.77,3.62,.09,L+.21,roof);
  if(!band)unit(.5,9.4,.02,6.6,.074,L+.95,road);
  for(let j=0;j<=L/.176;j++)unit(j*.176/L,.10,2.72,3.58,.032,.032,roof);
  if(!band)for(const off of beams)unit(.5,off,2.692,.046,.069,L+.16,steel);
  for(let j=0;j<Math.ceil(L/4.1);j++){
   const at=(j+.14)/Math.ceil(L/4.1);
   if(band)seams.push({around,at,L});
   else unit(at,.02,.104,3.07,.011,.028,joint);
   // Bury only the foot; keep the eave heights and collision centres.
   const foot=band?-.065:.02;
   unit(at,-1.49,(2.70+foot)/2,.120,2.70-foot,.13,steel);
   const [px,pz]=around(at,-1.49*side);block(px,pz,.145,.145);
   unit(at,.10,2.649,3.60,.113,.10,steel);
   const bent=unit(at,-1.26,2.43,.054,.44,.091,steel);bent.rotation.z=-.72;
   unit(at,-.20,2.582,1.06,.04,.148,steel);
   unit(at,-.20,2.555,.98,.025,.130,glow);
   unit(at,-1.11,2.59,.56,.016,.022,cable);
   unit(at,-.82,2.577,.021,.041,.022,cable);
   const pipe=band?foot:-.003;
   unit(at,-1.6,(2.783+pipe)/2,.041,2.783-pipe,.047,steel);
   if(j%4===0)after.add(unit(at,.98,2.70,.79,.026,.12,brown));
  }
  // Narrow left fence, supported by actual world blockers, with partial transparency.
  for(let j=0;j<Math.ceil(L/1.7);j++){
   const q=(j+.5)/Math.ceil(L/1.7),delta=L/Math.ceil(L/1.7);
   const fence=unit(q,-1.67,.73,.034,1.36,delta,greenGrid(T));
   fence.castShadow=false;fence.receiveShadow=true;
   for(const p of [-1,0,1]){const [fx,fz]=around(q+p*delta/(3*L),-1.67*side);
    block(fx,fz,Math.abs(Math.sin(ang))*delta/3+.09,Math.abs(Math.cos(ang))*delta/3+.09);
   }
   const o=unit(q,-2.01,.44,.68,.62,delta+.035,plant);o.castShadow=false;
   if(j%5===1)after.add(unit(q,-1.61,.12,.06,.15,delta*.62,brown));
  }
  if(L>4)for(let j=0;j<Math.ceil(L/3);j++)unit((j+.5)/Math.ceil(L/3),10.22,.064,.1,.012,1.11,glow);
  extra.section({A,B,L,ang,ct,st,around,unit,index});
 }
 for(let i=0;i+1<MELATI_PATH.length;i++)patch(MELATI_PATH[i],MELATI_PATH[i+1],i>=3,i);
 if(band)melatiSeams(T,scene,joint,seams);
 extra.finish();
 const [gX,gZ]=GATE3;
 sign('GATE 3  ·  RED BRICKS',gX+1.4,2.35,gZ-1.6,3.3,.45,{background:'#38534d',yaw:Math.PI*.26});
 for(const {front,x,z,y,width,height,bg,yaw}of MELATI_BOARDS)
  sign(front,x,y,z,width,height,{background:bg,yaw});
 function d(x,z){
  const o=b(x,band?-.015:.14,z,.40,.07,.42,black);
  o.castShadow=false;if(band)o.userData.gradeSurface=true;
 }
 for(const [x,z] of [[-243,-71],[-264,-93],[-279,-110],[-293,-128]])d(x,z);
}
const wire=new WeakMap();
function greenGrid(T){
 if(wire.has(T))return wire.get(T);
 const w=128,px=new Uint8Array(w*w*4);
 for(let y=0;y<w;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,alpha=(x%5===0||y%6===0)?255:0;px.set([69,91,65,alpha],i);
 }
 const t=new T.DataTexture(px,w,w,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;
 t.needsUpdate=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;
 const m=new T.MeshStandardMaterial({map:t,side:T.DoubleSide,alphaTest:.26,roughness:.83});wire.set(T,m);return m;
}

