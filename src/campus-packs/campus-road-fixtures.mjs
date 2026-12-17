// Ground-observable fixtures only. Minor gates are intentionally reduced to
// masonry boundary markers, not fabricated copies of unavailable guardhouses.
import {MELATI_BRIDGE,ROAD_GATES} from './campus-road-plan.mjs';
import {frame,pt} from './campus-road-geometry.mjs';
import {MELATI_BOARDS,BOUNDARY_MARKERS,GATE_WAYFINDING} from './campus-road-signs.mjs';
import {dist} from './campus-road-math.mjs';
const charcoal=0x344344,galv=0x757f7c,glaze=0x638b92,trim=0x314346,light=0xedead6;
import {bayuRoof} from '../block-l/placement.mjs';
function roofLink(w){
 const {x:cx,z:cz,angle,scale}=bayuRoof;
 const axes=frame([cx,cz],angle), f=(u,v)=>axes(u*scale,v);
 // In the aerial a pale centre bridges the traffic lanes; either side
 // falls into blue translucent edge panes before meeting the buildings.
 w.box(f,0,0,3.99,14.22,7.05,.11,0xcbcfcb,1);
 for(let i=-12;i<=12;i++){
  const c=3.47+i*.004;
  w.box(f,i*.56,0,4.055,.026,c*2,.027,0x8f9a97,1);
 }
 for(const side of [-1,1]){
  for(let i=0;i<3;i++){
   const x=side*(7.10+(i+.5)*1.056);
   for(let n=0;n<7;n++){
    const z=n-3;
    w.box(f,x,z,3.955,1.027,.974,.057,(i+n)%3?0x6b929b:glaze,1);
   }
   w.box(f,x+side*.528,0,3.921,.039,7.08,.112,trim,1);
  }
  for(let n=-3;n<=4;n++)w.box(f,side*8.64,n-.5,3.914,3.19,.054,.12,trim,1);
  for(const x of [-8.24,7.92]){
   w.post(f,x,side*3.21,.11,.155,.155,3.69,0x454e4b,1);
   w.box(f,x,side*3.21,3.65,.56,.19,.13,0x5d696a,1);
   w.box(f,x+.115,side*3.23,1.86,.052,.051,3.5,0x606f6b,1);
   for(let j=0;j<3;j++)w.box(f,x+.09,side*3.23,.65+j*1.29,.14,.092,.039,0x7f8a84,1);
  }
  w.box(f,0,side*3.21,3.817,20.58,.137,.24,charcoal,1);
  w.box(f,0,side*3.49,3.912,20.58,.113,.17,trim,1);
  w.box(f,0,side*3.57,3.986,20.58,.063,.037,0xbec6c3,1);
 }
 for(let i=-4;i<=4;i++){
  const x=i*1.47;
  w.box(f,x,0,3.868,.063,6.46,.154,galv,1);
  if(i%2===0){
   w.box(f,x,0,3.735,.13,1.34,.065,0x373e3c,1);
   w.box(f,x,0,3.69,.094,1.22,.032,light,1);
  }
 }
 // Service walk from geometric west/right-hand end to the Arena threshold.
 w.rect(f,5.965,0,2.98,6.08,.082,0xaaa99e);
 w.rect(f,7.826,0,1.06,5.83,.068,0x9e9e91);
 w.rect(f,-8.36,0,2.67,5.72,.068,0xa09d92);
 for(const side of [-1,1])for(let i=0;i<6;i++){
  const z=i-2.5;w.line(f(side*7.0,z),f(side*9.51,z),.019,.095,0x767e75);
 }
}
function melati(w,a){
 // Complete the unroofed middle pieces of this compressed connection using
 // the same one-sided supports as the visible 2024/25 university photograph.
 for(let i=0;i<3;i++){
  const p=MELATI_BRIDGE[i],e=MELATI_BRIDGE[i+1],L=dist(p,e);
  const f=frame(p,Math.atan2(e[0]-p[0],e[1]-p[1]));
  const begin=i===0?1.67:0,end=i===2?L-.03:L;
  const span=end-begin,mid=(end+begin)/2, count=Math.ceil(span/4.1);
  w.box(f,.1,mid,2.77,3.62,span+.20,.09,0x646d6c,1);
  for(const u of [-1.6,-.42,.78,1.80])w.box(f,u,mid,2.693,.046,span+.09,.071,0x505d5c,1);
  for(let j=.18;j<span-.02;j+=.185)w.box(f,.1,begin+j,2.715,3.60,.026,.027,0x50595a,1);
  for(let j=0;j<count;j++){
   const l=begin+(j+.16)*span/count;
   // Extend into the verge at the edge of the graded slab. Do not
   // move the post centre or the underside of the existing roof.
   const foot=w.graded?-.065:.09;
   w.post(f,-1.47,l,foot,.118,.13,2.69-foot,0x525c59,1);
   w.box(f,.1,l,2.652,3.59,.099,.11,0x535d5c,1);
   w.box(f,-.3,l,2.582,1.04,.143,.046,0x525b5e,1);
   w.box(f,-.3,l,2.542,.96,.129,.031,0xc9cfca,1);
   const pipe=w.graded?foot:.05;
   w.box(f,-1.61,l,(2.67+pipe)/2,.039,.04,2.67-pipe,0x43514e,1);
   w.rect(f,.0,l,3.06,.025,w.graded ? .014 : .106,0x707771);
   if(j%2===0){
    // Modest PV modules on the roof plane; counts and placement are inferred.
    w.box(f,.23,l+1.14,2.83,2.75,1.61,.058,0x303f4c,1);
    for(const u of [-1.09,-.63,-.17,.29,.75,1.21,1.55])w.box(f,u,l+1.14,2.864,.014,1.60,.009,0x57727b,1);
   }
  }
  for(let cut=begin+.55;cut<end-.55;cut+=1.9){
   const base=w.graded?-.065:0;
   w.box(f,-1.77,cut,(1.62+base)/2,.055,.055,1.62-base,0x42524a,1);
  }
  for(const y of [.31,.66,1.04,1.42])w.box(f,-1.77,mid,y,.027,span,.023,0x3a4843,1);
  w.rect(f,2.98,mid,2.68,span,.005,0x75884b);
 }
 // Two old panels hung directly in the walking sightline. Install them wide
 // enough to read, but fully within the eaves and with opaque reverse faces.
 for(const b of MELATI_BOARDS){
  const f=frame([b.x,b.z],b.yaw);
  w.box(f,0,-.036,b.y,b.width+.033,.054,b.height+.025,0x364b47,1);
  for(const side of [-1,1]){
   const u=side*(b.width*.5-.147);
   w.box(f,u,-.036,2.619,.028,.037,.234,0x495657,1);
   w.box(f,u,-.036,2.512,.084,.057,.038,0x727975,1);
  }
  const [x,z]=f(0,-.072);
  a.sign?.(b.back,x,b.y,z,b.width,b.height,{background:b.bg,yaw:b.yaw+Math.PI});
 }
 // At Gate 3 the board is now cantilevered from the first roof frame. The
 // former support at the left end came within 51cm of the drive centreline.
 const f=frame([-211.78,-25.74],Math.PI*.26);
 w.box(f,0,-.053,2.35,3.31,.062,.474,0x38534d,1);
 const [x,z]=f(0,-.094);
 a.sign?.('GATE 3  ·  RED BRICKS',x,2.35,z,3.3,.45,{background:'#38534d',yaw:Math.PI*1.26});
 const [b,e]=MELATI_BRIDGE,L=dist(b,e),beam=frame(b,Math.atan2(e[0]-b[0],e[1]-b[1]));
 const t=1.67+.16*(L-1.67)/Math.ceil((L-1.67)/4.1);
 for(const [u,v]of [[-1.42,.24],[1.42,-1.57]]){
  const start=beam(v,t),end=f(u,-.064);
  const h=frame(start,Math.atan2(end[0]-start[0],end[1]-start[1])),d=dist(start,end);
  w.box(h,0,d*.5,2.624,.048,d+.028,.054,0x455152,1);
  w.box(f,u,-.06,2.574,.045,.054,.105,0x3e4946,1);
 }
}
function markers(w,a,index){
 for(const [number,x,z]of BOUNDARY_MARKERS){
  const g=ROAD_GATES.find(b=>b.number===number),f=frame([x,z],g.bearing);
  if(index.near([x,z],.39))continue;
  w.post(f,0,0,.015,.42,.41,1.45,0xb1aea4,1);
  w.box(f,0,0,1.504,.51,.50,.10,0x465556,1);
  w.box(f,0,0,1.087,.88,.45,.49,0x344946,1);
  for(const side of [-1,1]){
   const p=f(0,side*.241);
   a.sign?.('GATE '+g.number,p[0],1.08,p[1],.83,.37,{background:'#344946',color:'#f6f0da',yaw:g.bearing+(side>0?0:Math.PI),subtitle:GATE_WAYFINDING[number]});
  }
 }
}
function signs(w,a){
 // In-game directions, not a reproduction of campus signage. Hang a
 // double-faced plaque below the west-link soffit, clear of the aisle.
 if(w.graded&&a.box&&a.sign&&a.mat){
  const x=-120.36,z=4,y=2.685,finish=a.mat('Rimba / guide mount','#35433b');
  a.box(x,y,z,1.93,.444,.064,finish);
  for(const side of [1,-1])a.sign(side>0?'<  DK 1–8':'<  THE RIMBA',x,y,z+.035*side,1.86,.383,
   {yaw:side>0?0:Math.PI,background:'#394b42',color:'#eee6ce'});
 }
 if(w.graded){
  const x=-74.19,z=5.68,f=frame([x,z]);
  w.post(f,0,0,.009,.066,.066,1.85,0x52534e,1,false);
  for(let i=0;i<7;i++)w.box(f,0,0,.15+i*.185,.068,.068,.124,i%2?0x4a4d49:0xd1ccbc,1);
  const sheet=(u,y)=>pt(f(u,.043),y);
  w.face([sheet(0,1.52),sheet(.333,1.853),sheet(0,2.186),sheet(-.333,1.853)],0x3b3d30,1);
  const panel=(u,y)=>pt(f(u,.046),y);
  w.face([panel(0,1.543),panel(.31,1.853),panel(0,2.163),panel(-.31,1.853)],0xdeae48,1);
  w.face([panel(-.169,1.81),panel(.169,1.81),panel(.096,1.888),panel(-.091,1.888)],0x34372b,1);
 }
 // Directional posts are placed outside both gate collision corridors.
 for(const [x,z,ang] of [[-40.98,2.11,1.2],[-30.54,-9.7,4.7]]){
  const f=frame([x,z],ang);
  w.post(f,0,0,.004,.055,.055,1.85,0x515854,1,false);
  w.box(f,0,.025,1.75,.46,.021,.46,0xe2ae3f,1);
  // A simple speed-hump pictogram (not a notice or official sign).
  const a1=pt(f(-.16,.052),1.68),b=pt(f(.16,.052),1.68),c=pt(f(.078,.052),1.793),d=pt(f(-.078,.052),1.793);
  w.face([a1,b,c,d],0x252d2c,1);
 }
}
export function createRoadFixtures(w,a,index){
 roofLink(w);melati(w,a);markers(w,a,index);signs(w,a);
}


