// The university's SPUS garden photo and CPUS brochure show the rocks, low
// colour-banded grasses, slender flowering trees and a short slab bench.
// No simulated pump or imported panorama. Cluster prototypes are static.
import {sides,tau} from '../teaching-courts/bay-kit.mjs';
import {sequence} from '../teaching-courts/surfaces.mjs';

const point=(x,y,z,r,t)=>[x+r*Math.cos(t),y,z+r*Math.sin(t)];

function makeTuft(lite,broad=false){
 return ({face})=>{
  const random=sequence(broad?4021:98211),n=lite?12:18;
  for(let j=0;j<n;j++){
   const a=j*2.39996,t=.16+random()*.323;
   const h=(.93-t)*(.78+random()*.32),w=broad?.083:.031;
   const h0=point(0,.01,0,.031,a);
   const l=point(...point(0,h*.86,0,t*.43,a),w,a+Math.PI*.5);
   const r=point(...point(0,h*.86,0,t*.43,a),w,a-Math.PI*.5);
   const m=point(0,h*.966,0,t*.43,a);
   const tip=point(0,h*(1.22-t*1.64),0,t*1.42,a);
   const green=broad?['#5a7e40','#446538','#4e7341']:['#9abc49','#7eaa43','#c4d466','#81aa3e'];
   const c=green[j%green.length];
   face([h0,l,m],c,'leaf','scene',[.29,.95,1.12]);
   face([h0,m,r],c,'leaf','scene',[.28,.92,.62]);
   face([l,tip,m],c,'leaf','scene',[.94,1.31,1.13]);
   face([m,tip,r],c,'leaf','scene',[.94,1.21,.68]);
   if(!lite&&!broad&&j%3!==0){
    const lr=point(...l,.008,a+Math.PI*.5);
    face([h0,lr,l],'#d0d38a','leaf','scene',[.47,1.03,.85]);
    face([l,lr,tip],'#c9d779','leaf');
   }
  }
 };
}

function makeCrown(lite,flowers){
 return ({face})=>{
  const r=sequence(flowers?839:370);
  for(let i=0;i<(lite?7:10);i++){
   const ang=i*2.401,len=.165+r()*.191,tip=point(0,.042+r()*.12,0,len,ang);
   const base=[0,0,0],mid=point(0,.064,0,len*.635,ang);
   const left=point(...mid,.054,ang+1.571),right=point(...mid,.054,ang-1.571);
   face([base,left,tip],'#729441','leaf','scene',[.43,.87,1.31]);
   face([base,tip,right],'#7d9948','leaf','scene',[.41,1.16,.88]);
   if(!flowers||i%2===1)continue;
   const bud=point(0,.126+r()*.031,0,.058,ang);
   for(let j=0;j<4;j++){
    const a=j*tau/4+.24;
    const l=point(...bud,.033,a),q=point(...bud,.033,a+1.13);
    const center=[bud[0],bud[1]-.017,bud[2]];
    face([center,l,q],j%2?'#ca425b':'#ea8f90','leaf','scene',[.59,1.12,1.18]);
   }
  }
 };
}

function frangipani(k,x,z,scale,turn,flowering){
 const r=sequence(45857+Math.round(100*x)),base=[x,.05,z],fork=[x+.11,.935*scale,z+.03];
 k.block(x+.048,z,.164,.156);
 k.contact(x,z,.81,.57,.074);
 k.beam(base,fork,.077*scale,'#60554a','stone');
 for(let n=0;n<3;n++){
  const a=turn+n*2.094;
  const mid=point(...fork,(n===2?.25:.33)*scale,a+.18*r());
  mid[1]=fork[1]+(.475+n*.092)*scale;
  k.beam(fork,mid,.054*scale,'#827660','stone');
  for(const sign of sides){
   const tip=point(...mid,(.254+r()*.19)*scale,a+sign*.487);
   tip[1]=mid[1]+(.294+r()*.428)*scale;
   k.beam(mid,tip,.037*scale,'#928375','stone');
   for(const s of sides){
    const p=point(...tip,.177*scale,a+(.83+.231*r())*s);
    p[1]+=(s<0?.082:.204)*scale;
    k.beam(tip,p,.019*scale,'#89745e','stone');
    const bloom=flowering&&s>0&&n!==2;
    k.repeated(bloom?'H pink frangipani':'H green frangipani',makeCrown(k.lite,bloom),...p,a,.91*scale);
   }
  }
 }
}

// Irregular, low-poly rims use angled top planes and warmer sunward facets.
function rock(k,x,z,rx,rz,h,angle,r,y=.044){
 const p=[],q=[],n=7,gray=['#78766a','#838276','#827d72','#6b6961','#928975'];
 const color=gray[Math.floor(r()*gray.length)];
 for(let j=0;j<n;j++){
  const t=j*tau/n+angle;
  const dx=Math.sin(t)*rx*(.865+r()*.178),dz=Math.cos(t)*rz*(.856+r()*.203);
  p.push([x+dx,y,z+dz]);q.push([x+dx*.81,y+h*(.7+.255*r()),z+dz*.8]);
 }
 for(let j=0;j<n;j++){
  const next=(j+1)%n;
  k.face([p[j],p[next],q[next],q[j]],color,'stone','scene',[.38,.39,.83,.96]);
  k.face([q[j],q[next],[x+rx*.14,y+h,z]],color,'stone','scene',[.92,.84,1.17]);
 }
}

function pool(k){
 const x=-5.27,z=-.32,r=sequence(9912);
 k.block(x,z,5.41,2.67);
 k.contact(x,z,6.45,3.31,.067);
 // Incised basin tucked into the rocky planted return, not a plane backdrop.
 k.plane('U',x,.098,z,4.37,1.75,'#303f39','metal','scene',[.85,.46,.64,1.06]);
 k.plane('U',x,.107,z,4.31,1.728,'#7a9785','glass');
 for(let i=0;i<18;i++){
   const t=(i+.11)*tau/18;
   rock(k,x+2.17*Math.cos(t),z+.901*Math.sin(t),.444+r()*.31,.324+r()*.245,.18+r()*.25,t,r);
 }
 for(let j=0;j<3;j++){
   rock(k,-7.25-j*.152,-.454-j*.055,1.10-j*.15,.929-j*.08,.614-j*.047,j*.84,r,.075+j*.444);
 }
 // Rockery, three discontinuous damp rills as in the archived SPUS garden.
 for(const sign of sides){
   rock(k,-7.57,.673*sign-.198,.507,.452,.718,2.81*sign,r);
   rock(k,-7.28,.708*sign-.19,.437,.266,.457,1.56*sign,r,.562);
 }
 for(let j=0;j<3;j++){
   const z0=-.56+(j-1)*.083;
   const pts=[[-6.869,1.201,z0],[-6.514,.944,z0+.008],[-6.472,.57,z0-.018],[-6.213,.416,z0+.011],[-6.208,.124,z0+.008]];
   for(let i=1;i<pts.length;i++)k.beam(pts[i-1],pts[i],j===1?.027:.014,'#a6b5a0','glass','present');
 }
 // Tiny bands catch the sky without adding a render pass or pretending to reflect a photograph.
 for(let j=0;j<(k.lite?2:4);j++){
   const radius=.145+j*.093;
   for(let i=0;i<12;i++){
     if(i%3===j%7)continue;
     const a=i*tau/12,b=a+.483;
     k.beam(point(-6.37,.113,-.442,radius,a),point(-6.37,.113,-.442,radius,b),.011,'#758273','metal');
   }
 }
}

export function plantCourt(k){
 const r=sequence(6008);
 k.plane('U',0,.053,0,30.25,4.69,'#82934e','stone','scene',[.63,.83,1.04,.68]);
 // Offset the stepping pads from the centre pier so the visible route is the usable one.
 for(const x of [-.153,.781,1.68]){
   k.box(x,.061,.03,.815,.061,.799,'#a29b80','stone', 'scene',.033*(r()-.5));
 }
 for(const z of [-1.102,1.118])k.box(.744,.061,z,.797,.061,.906,'#a79c86','stone');
 pool(k);
 // Keep planting outside a transverse walking line at x≈.74.
 const tuft=makeTuft(k.lite,false),broad=makeTuft(k.lite,true);
 for(const [x,z,n,spread,h]of [
   [-5.2,-1.531,11,5.19,1.162],[-5.177,1.07,10,4.84,1.15],[-2.43,-.258,4,.329,.725],
   [4.067,-.87,8,2.713,1.21],[5.627,.141,7,2.854,.951],[7.635,-.819,5,1.78,1.26],
   [-7.935,.269,4,.68,1.46]
 ]){
   k.contact(x,z,spread+1.2,1.473,.068);
   for(let j=0;j<n;j++){
     const leaf=j%4===1,u=x+(j/(n-1)-.5)*spread,v=z+(r()-.5)*.33;
     k.repeated(leaf?'H dark lily':'H variegated grass',leaf?broad:tuft,u,.062,v,r()*tau,h*(.842+r()*.348));
   }
 }
 // Smaller crowns break up the waterline; the preceding blades support each crown.
 for(const [x,z,q] of [[-7.28,-.21,.95],[-7.38,.12,1.12],[-7.67,-1.16,1.04],[-7.20,.43,.916],[-7.21,-1.06,.847]]){
  k.repeated('H dark lily',broad,x,q*.875,z,r()*tau,.652+r()*.22);
 }
 for(let i=0;i<(k.lite?5:13);i++){
  const x=-7.5+i%5*1.083+r()*.33,z=i%2?1.204:-1.533;
  k.repeated('H variegated grass',tuft,x,.176+r()*.24,z,r()*tau,.575+r()*.283);
 }
 k.block(5.561,-.53,6.531,1.92);
 for(const [x,z,q,turn,flowers]of [[-1.66,-1.51,1.13,1,true],[2.62,1.53,1.036,2.3,false],[7.678,-1.24,.875,4.5,true]]){
  frangipani(k,x,z,q,turn,flowers);
 }
 // Short plain slab seats, not occupiable props or a fabricated study room.
 for(const [x,z]of [[3.88,1.727],[-1.36,1.719]]){
  k.block(x,z,1.42,.457);k.contact(x,z,1.99,.751,.073);
  k.box(x,.474,z,1.432,.119,.475,'#918d83','stone');
  for(const s of sides)k.box(x+.54*s,.239,z,.147,.389,.388,'#817a6b','stone');
 }
 // Sparse yellow leaves collect along the drain in the fictional second timeline.
 for(let i=0;i<(k.lite?49:112);i++){
  const x=-9.12+r()*18.15,z=(i%2?-1:1)*(1.845+r()*.381),angle=r()*tau;
  const p=point(x,.064,z,.107,angle),q=point(x,.082,z,.041,angle+1.571);
  k.face([p,q,point(x,.064,z,.081,angle+Math.PI),point(x,.081,z,.031,angle-1.571)],
    i%3?'#795335':'#aa8342','leaf','after');
 }
}

