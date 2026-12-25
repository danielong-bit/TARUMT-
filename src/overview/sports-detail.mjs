// Compact aerial sports meshes use the walking model's existing datum and
// footprints, while emitting into the overview's single face batch and
// spatially culled cube instances. No extra per-seat/shelter materials.
import {FOYER_VAULT} from '../south-courts.mjs';
import {BASINS,dryDeckCells,POOL_WATER_Y,POOL_DECK_Y} from '../campus-packs/pool-layout.mjs';
import {drawPoolCanopy} from '../campus-packs/pool-canopy.mjs';
import {POOL_PARKING_WALL} from '../campus-packs/pool-boundary.mjs';
import {solarBay} from '../solar-bay.mjs';

const cream='#eee9dc',white='#f5f1e6',steel='#647883',dark='#344752',trim='#bcc3c1',brick='#bb7957';
const seatTones=[14886960,12786994,13313594,14562616,2516902,551601,2317462,1860239,1921165,2848938,3559278,4287630,2638164];
const add=(a,b)=>a.map((x,i)=>x+b[i]),scale=(a,k)=>a.map(x=>x*k);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

// For pitched roofing, rails and braces only: six quads share the existing
// vertex-colour face buffer, not six new Mesh objects.
function prism(face,centre,u,v,w,color){
 const points=[];
 for(const [i,j,k] of [[-1,-1,-1],[-1,-1,1],[-1,1,-1],[-1,1,1],[1,-1,-1],[1,-1,1],[1,1,-1],[1,1,1]])
  points.push([centre[0]+.5*(i*u[0]+j*v[0]+k*w[0]),centre[1]+.5*(i*u[1]+j*v[1]+k*w[1]),centre[2]+.5*(i*u[2]+j*v[2]+k*w[2])]);
 for(const [a,b,c,d] of [[4,6,7,5],[0,1,3,2],[0,4,5,1],[2,3,7,6],[1,5,7,3],[0,2,6,4]])
  face(points[a],points[b],points[c],points[d],color);
}

function rod(face,a,b,width,color){
 const delta=b.map((x,i)=>x-a[i]),len=Math.hypot(...delta);
 if(len<1e-6)return;
 const d=scale(delta,1/len),n0=cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0]),n=scale(n0,1/Math.hypot(...n0)),m=cross(d,n);
 prism(face,scale(add(a,b),.5),scale(n,width),delta,scale(m,width),color);
}
function pitched(box,face,x,y,z,w,h,d,color,rz=0,rx=0){
 if(!rz&&!rx){box(x,y,z,w,h,d,color);return;}
 const a=Math.cos(rz),b=Math.sin(rz),c=Math.cos(rx),s=Math.sin(rx);
 prism(face,[x,y,z],[w*a,w*b*c,w*b*s],[-h*b,h*a*c,h*a*s],[0,-d*s,d*c],color);
}

// arena-2026.mjs crown(), arena.mjs canopy and sky-field.mjs trackside
// seating: the four long blocks were formerly a solid wall and blue bars.
export function* arenaRoofDetails(box,face,H,{controlRoomOffset=[0,0]}={}){
 const rear='#e7e9e7',concrete='#89979b',blue='#526d79',frame='#394b53';
 box(28.45,H+4.26,2.05,3.46,8.52,27.9,rear);
 box(28.45,H+8.46,2.05,3.77,.38,28.24,'#d9dbd7');
 box(28.44,H+8.16,2.05,3.65,.085,28.08,blue);
 // Seven explicit vertical louvre bands and the three end piers.
 for(let j=-3;j<=3;j++){
  const z=2+j*3.85;
  box(26.69,H+5.93,z,.09,4.35,.264,blue);
  for(let t=0;t<6;t++)box(26.61,H+4.14+t*.68,z,.12,.052,.29,trim);
 }
 for(let j=-1;j<=1;j++)box(28.4+j*.73,H+5.96,16.024,.154,4.38,.05,blue);
 // A construction-joint reveal, not an invented opening in the blank rear facade.
 for(const y of [H+3.74,H+6.18])box(30.19,y,2.05,.025,.048,27.76,'#c6ccca');
 yield;
 // Brick service block, preserving the exact frontage and shutter count.
 box(24.56,H+1.87,17.28,7.64,3.74,5,brick);
 box(24.56,H+3.77,17.28,7.69,.07,5.06,'#c4b2a0');
 for(let row=1;row<15;row++){
  const y=H+row*.245;
  box(24.56,y,19.789,7.6,.024,.02,'#c79b83');
  box(20.731,y,17.28,.02,.024,4.97,'#c79b83');
  box(28.389,y,17.28,.02,.024,4.97,'#c79b83');
  if(row%2===0)for(let i=1;i<11;i++){
   box(24.56+(i-5.5)*.674,y-.12,19.79,.022,.22,.018,'#ad735b');
  }
 }
 function shutter(x,z,w,yaw){
  box(x,H+.96,z,w,1.84,.08,'#263942',yaw);
  for(let i=-6;i<=6;i++)box(x+.05*Math.sin(yaw),H+.96+i*1.84/13,z+.05*Math.cos(yaw),w,.025,.025,'#52646a',yaw);
 }
 for(let j=0;j<3;j++)shutter(22.18+j*2.41,19.808,2.14,0);
 for(let j=0;j<4;j++)box(20.88+j*2.41,H+1.87,19.9,.186,3.74,.32,'#baa996');
 for(let j=0;j<2;j++)shutter(20.705,16+j*2.37,2.12,-Math.PI/2);
 for(const y of [2,3.76]){
  box(24.55,H+y,19.86,7.91,.165,.35,'#afa494');
  box(20.64,H+y,17.23,.31,.17,5.2,'#afa494');
 }
 for(let i=0;i<=12;i++)box(20.8+.625*i,H+4.236,19.77,.033,.94,.044,blue);
 for(const y of [4.22,4.69])box(24.55,H+y,19.77,7.59,.033,.055,blue);
 // Seven terrace rows, five groups of nine actual individual seat shells.
 // Keep the walking model's repeating aisle gaps and deterministic palette.
 for(let row=0;row<7;row++){
  yield;
  const x=20.65+row*.9,h=1.181+row*.291,y=H+1.22+row*.291;
  box(x,H+h/2,0,.894,h,27.89,concrete);
  box(x-.435,y-.022,0,.045,.042,27.89,'#c5c9c3');
  for(let group=-2;group<=2;group++)for(let seat=-4;seat<=4;seat++){
   const z=group*5.42+seat*.529,index=Math.abs(312*seat+41*group+73*row+13*seat*row+group*row)%13;
   box(x+.01,y+.145,z,.466,.141,.446,seatTones[index]);
   pitched(box,face,x+.244,y+.335,z,.078,.386,.446,seatTones[index],-.139);
  }
  for(const sign of [-1,1])for(const aisle of [2.713,8.13])
   box(x-.432,y+.008,sign*aisle,.052,.018,.55,'#ece2b9');
 }
 box(20.445,H+.565,0,.45,1.13,28,'#c99471');
 box(20.48,H+1.13,0,.52,.118,28.1,'#c8c9be');
 for(let j=-2;j<=2;j++){
  const z=5.42*j;
  box(20.214,H+.516,z,.1,.986,.63,'#65767b');
  box(20.168,H+.522,z,.044,.93,.548,'#9aafaf');
  for(let i=-4;i<=4;i++)box(20.33,H+1.355,z+i*.565,.035,.426,.035,frame);
  box(20.33,H+1.59,z,.055,.043,4.68,frame);
 }
 // Guard stairs at both ends follow the seven stepped rows, not a floating
 // rail above one large rectangular stand.
 for(const sign of [-1,1]){
  for(const offset of [0,.468])rod(face,[20.36,H+1.706+offset,sign*13.95],[26.34,H+3.63+offset,sign*13.95],.055,steel);
  for(let i=0;i<7;i++)box(20.65+i*.9,H+1.22+.291*i+.502,sign*13.95,.056,.998,.056,steel);
 }
 yield;
 const roof=(x,z,lift=0)=>[x,H+5.814+(24.85-x)*Math.tan(.08)+lift,z];
 const x0=20.365,x1=26.72,z0=-15.20,z1=15.20;
 face(roof(x0,z0),roof(x0,z1),roof(x1,z1),roof(x1,z0),'#4b585e');
 for(const x of [x0,x1])face(roof(x,z0),roof(x,z1),roof(x,z1,-.22),roof(x,z0,-.22),frame);
 for(let j=-3;j<=3;j++){
  const z=j*4.85;
  box(27.19,H+2.854,z,.19,5.66,.19,frame);
  rod(face,[x0,H+6.03,z],[28.65,H+5.37,z],.18,frame);
  rod(face,[26.50,H+2.55,z],[22.8,H+5.74,z],.115,frame);
  box(23.31,H+5.49,z,.37,.116,.37,frame);
  box(23.31,H+5.418,z,.249,.035,.249,'#ede4bd');
 }
 for(let n=0;n<7;n++){
  const x=20.48+n;
  rod(face,roof(x,z0,-.18),roof(x,z1,-.18),.085,frame);
 }
 yield;
 const putPanel=(z,y,x,d,h,w,color,angle=0)=>pitched(box,face,x,y,z,w,h,d,color,-angle);
 for(const sign of [-1,1]){
  const lower=H+.024+5.79+.09/Math.cos(.08)+(24.85-23.45)*Math.tan(.08);
  solarBay(putPanel,sign*7.28,lower,23.45,13.92,5.48,.08,false,.08);
  solarBay(putPanel,2.05+sign*6.77,H+8.65,28.45,12.82,2.95,.1,false);
 }
 yield;
 // Northern rooftop control room and four floodlight towers (walking crown).
 const control=(x,y,z,...params)=>box(x+controlRoomOffset[0],y,z+controlRoomOffset[1],...params);
 control(0,H+1.605,-23.47,5.35,3.21,3.26,'#e1ded3');
 control(0,H+3.225,-23.47,5.55,.097,3.45,trim);
 for(const y of [.787,2.38]){
  control(0,H+y,-21.816,3.89,1.438,.065,frame);
  for(let i=-2;i<=2;i++)control(i*.751,H+y,-21.766,.7,1.36,.047,'#58717b');
  for(const s of [-1,1])for(let i=-1;i<=1;i++)control(s*2.687,H+y,-23.47+i*.91,.05,1.34,.85,'#526b75');
 }
 for(const x of [-23,23])for(const z of [-24.9,24.9]){
  box(x,H+5.97,z,.272,11.94,.272,steel);box(x,H+.268,z,.38,.496,.38,steel);
  box(x,H+11.35,z,1.89,.1,1.89,frame);
  const yaw=Math.atan2(-x,-z);
  for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
   const px=x+i*.51*Math.cos(yaw),pz=z-i*.51*Math.sin(yaw),py=H+12.23+j*.505;
   box(px,py,pz,.478,.454,.274,frame,yaw);
   box(px+.139*Math.sin(yaw),py-.054,pz+.139*Math.cos(yaw),.364,.345,.036,'#dce4e2',yaw);
  }
 }
}

function colouredCourt(box,face,{x,z,width:w,depth:d,sport},y){
 const paint=(u,v,l,m,c=white)=>box(x+u,y+.025,z+v,l,.022,m,c);
 const arc=(cx,cz,r,from,to,c=white)=>{
  for(let i=0;i<16;i++){
   const angle=t=>from+(to-from)*t/16;
   const p=(r,t)=>[x+cx+r*Math.cos(angle(t)),y+.04,z+cz+r*Math.sin(angle(t))];
   face(p(r-.05,i),p(r-.05,i+1),p(r+.05,i+1),p(r+.05,i),c);
  }
 };
 const pickle=sport==='pickleball',volley=sport==='volleyball',futsal=sport==='futsal-netball',half=sport==='basketball-3x3';
 const u=w/2-((pickle||futsal)?.04:.67),v=d/2-((pickle||futsal)?.04:.95);
 if(!pickle&&!futsal)box(x,y-.045,z,w,.09,d,half?'#535f61':'#a65a49');
 box(x,y+.003,z,2*u,.025,2*v,pickle?'#437db8':futsal?'#397eb0':volley?'#58718a':half?'#696e70':'#466f7b');
 for(const s of [-1,1]){
  paint(s*u,0,.10,2*v);paint(0,s*v,2*u,.10);
 }
 if(pickle){
  box(x,y+.019,z,3.26,.018,2*v,'#273f69');
  for(const s of [-1,1]){
   paint(s*1.63,0,.08,2*v);paint(s*(u+1.63)/2,0,u-1.63,.08);
   box(x,y+.55,z+s*2.66,.10,1.00,.10,steel);
  }
  box(x,y+.96,z,.045,.05,5.32,white);
  box(x,y+.51,z,.035,.85,5.32,'#617a83');
 }else if(volley){
  for(const t of [-1/3,0,1/3])paint(0,t*v,2*u,.08);
  for(const s of [-1,1])box(x+s*4.09,y+1.34,z,.10,2.63,.10,cream);
  box(x,y+2.435,z,8.18,.055,.05,white);box(x,y+2,z,8.18,.82,.035,'#738388');
 }else if(futsal){
  paint(0,0,2*u,.1);arc(0,0,1.63,0,Math.PI*2);
  for(const s of [-1,1]){
   arc(0,s*v,3.67,s>0?Math.PI:0,s>0?2*Math.PI:Math.PI,'#e4c372');
   for(const q of [-1,1])box(x+q*1.527,y+.96,z+s*v,.09,1.92,.09,'#ece5de');
   box(x,y+1.923,z+s*v,3.15,.09,.09,'#c56652');
   box(x,y+.86,z+s*(v+.79),3.1,1.68,.05,'#829899');
  }
 }else if(half){
  paint(-u*.48,0,u*.96,.08);
  arc(-u+.45,0,Math.min(v*.8,3.4),-Math.PI/2,Math.PI/2);
 }else{
  paint(0,0,2*u,.08);arc(0,0,1.15,0,Math.PI*2);
  for(const s of [-1,1]){
   paint(0,s*(v-2.2),3.1,.08);
   for(const q of [-1,1])paint(q*1.55,s*(v-1.1),.08,2.2);
   arc(0,s*(v-.72),Math.min(u*.85,4),s>0?Math.PI:0,s>0?2*Math.PI:Math.PI);
  }
 }
}
function hoop(box,face,x,z,y,turn=0){
 const p=(u,h,v)=>[x+u*Math.cos(turn)+v*Math.sin(turn),y+h,z-u*Math.sin(turn)+v*Math.cos(turn)];
 box(...p(0,.09,0),.48,.18,.49,steel,turn);
 box(...p(0,1.89,0),.13,3.69,.13,steel,turn);
 rod(face,p(0,2.45,0),p(0,3.1,.47),.085,steel);
 box(...p(0,3.30,.47),1.467,.86,.08,'#d1dce0',turn);
 for(const s of [-1,1]){box(...p(s*.72,3.30,.52),.04,.86,.04,'#bd6650',turn);box(...p(0,3.3+s*.42,.52),1.46,.04,.04,'#bd6650',turn);}
 for(let i=0;i<10;i++){
  const q=j=>p(.226*Math.cos(j*Math.PI/5),3.04,.795+.226*Math.sin(j*Math.PI/5));
  rod(face,q(i),q(i+1),.035,'#b76048');
 }
}
function lowFence(box,x,z,y,len,h,alongZ=true){
 const span=Math.ceil(len/2.2);
 for(let i=0;i<=span;i++){
  const k=(i/span-.5)*len;
  box(x+(alongZ?0:k),y+h/2,z+(alongZ?k:0),.073,h,.073,'#526a68');
 }
 for(const t of [.14,h])box(x,y+t,z,alongZ?.055:len,.052,alongZ?len:.055,'#526a68');
}
function benches(box,x,z,y,len){
 for(let row=0;row<3;row++){
  box(x+row*.28,y+.38+row*.30,z,.263,.09,len,row===2?'#486e87':'#a1aaa8');
  for(const side of [-1,1])box(x+row*.28,y+(.38+row*.30)/2,z+side*(len/2-.12),.10,.38+row*.30,.15,steel);
 }
}

// south-court-shell geometry: one curved canopy over both volleyball courts,
// separate full basketball and gate foyer coverage, no roof on half court.
function* vault(box,face,{x,z0,z1,half,eave,rise,scheme},y){
 const colours=scheme==='volley'?['#486b86','#dcded9','#486b86','#dcded9','#486b86','#e4dddb','#dcded9','#e4dddb','#dcded9','#e4dddb']:scheme==='east'?['#dedfda','#e4dddb','#dedfda','#e4dddb','#dedfda','#e4dddb','#dedfda']:['#dedfda','#e4dddb','#89959b','#dedfda','#e4dddb'];
 const outer=half+(scheme==='east'?.70:.21),over=scheme==='east'?.65:.22,s0=z0-over,s1=z1+over,mid=(z0+z1)/2,L=z1-z0,n=16;
 const arch=(u)=>y+eave+rise*Math.cos(Math.PI*u/(2*outer));
 const point=(u,z,drop=0)=>[x+u,arch(u)-drop,z];
 for(let i=0;i<n;i++){
  if(i%4===0)yield;
  const a=outer*(2*i/n-1),b=outer*(2*(i+1)/n-1);
  for(let j=0;j<colours.length;j++){
   const p=s0+(s1-s0)*j/colours.length,q=s0+(s1-s0)*(j+1)/colours.length;
   face(point(a,p),point(a,q),point(b,q),point(b,p),colours[j]);
  }
  for(const end of [s0,s1]){
   face(point(a,end),point(b,end),point(b,end,.14),point(a,end,.14),trim);
   face(point(a,end,.14),point(b,end,.14),[x+b,y+eave-.18,end],[x+a,y+eave-.18,end],'#99a6aa');
  }
 }
 const posts=scheme==='volley'?[43.88,46.14,50.32,54.36,57.64,63.16,67.32,71.74,76.02,80.63]:Array.from({length:5},(_,j)=>z0+L*j/4);
 for(const s of [-1,1]){
  yield;
  const u=x+s*half;
  box(u,y+eave-.065,mid,.14,.13,L+.46,steel);
  for(let i=0;i<posts.length;i++){
   const z=posts[i],color=(i+(s===1?2:0))%3===0?'#a65e4c':'#4e677c';
   box(u,y+eave/2,z,.15,eave,.15,color);
   box(u,y+.19,z,.22,.29,.22,trim);
   rod(face,[u,y+eave-.72,z],point(s*(half-.70),z,.22),.075,'#ae9a67');
  }
  const sill=scheme==='east'?2.18:2.58;
  for(let j=0;j<Math.ceil(L/1.84);j++){
   const len=L/Math.ceil(L/1.84),z=z0+(j+.50)*len;
   box(u,y+(sill+eave-.16)/2,z,.07,eave-.16-sill,len*.73,'#a7b4b9');
  }
  for(const h of [sill,eave-.16])box(u,y+h,mid,.067,.067,L,steel);
 }
 // Curved structural ribs across the arch, and purlins visible at low aerial altitude.
 for(const z of posts.filter((_,i)=>i%2===0||i===posts.length-1)){
  yield;
  for(let i=0;i<10;i++){
   const a=-half+i*2*half/10,b=-half+(i+1)*2*half/10;
   rod(face,point(a,z,.43),point(b,z,.43),.07,'#aa986a');
   rod(face,point(a,z,.13),point(b,z,.13),.05,steel);
   if(i%2===0)rod(face,point(a,z,.43),point(b,z,.13),.046,steel);
  }
 }
 for(let j=1;j<8;j++){
  const u=-half+2*half*j/8;
  rod(face,point(u,z0,.14),point(u,z1,.14),.05,steel);
 }
}

function* eastCourts(plan,box,face,ground){
 const western=plan.courts.filter(c=>c.sport==='pickleball').sort((a,b)=>a.z-b.z),futsal=plan.courts.find(c=>c.id==='futsal-netball');
 if(western.length!==3||!futsal)return;
 const {x,z}=western[1],fx=futsal.x,fz=futsal.z,y=ground(46.91,12.84)+.15;
 box(46.91,y-.13,12.67,28.24,.24,25.48,'#c6c3ac');
 box(x,y-.035,z,12,.11,24,'#3869a2');box(fx,y-.035,fz,14,.11,23,'#397eb0');
 for(const c of [...western,futsal]){yield;colouredCourt(box,face,c,y+.03);}
 // Shared longitudinal canopy: the west bank spans all three courts,
 // meeting the existing futsal columns at the narrow aisle.
 const west=x-6.26,east=fx-6.78,half=6.46,rise=.76,valley=6.23;
 for(let j=-2;j<=2;j++){
  yield;
  const station=fz+j*5.58;
  box(west,y+3.39,station,.18,6.72,.18,steel);
  box(west,y+.19,station,.32,.32,.32,trim);
  box(east,y+6.11,station,.18,1.28,.18,steel);
  for(const s of [-1,1]){
   const u=s<0?west:east;
   rod(face,[x,y+valley-.10,station],[u,y+6.85,station],.15,steel);
   rod(face,[u,y+5.87,station],[u-s*1.75,y+6.64,station],.11,steel);
   box(fx+s*6.78,y+2.776,station,.23,5.476,.234,cream);
   box(fx+s*6.78,y+.278,station,.315,.457,.315,steel);
   rod(face,[fx+s*6.78,y+4.63,station],[fx+s*5.75,y+5.326,station],.107,steel);
  }
  box(fx,y+5.349,station,13.65,.293,.135,steel);
 }
 yield;
 const p=(u,v,h=0)=>[x+u,y+valley+Math.abs(u)*rise/half+h,z+v];
 box(x,y+valley-.08,z,.23,.16,24.6,trim);
 for(const s of [-1,1]){
  face(p(0,-12.2),p(0,12.2),p(s*half,12.2),p(s*half,-12.2),'#284a68');
  for(let i=1;i<=6;i++)rod(face,p(s*half*i/6,-12.2,.045),p(s*half*i/6,12.2,.045),.055,trim);
  for(let i=-6;i<=6;i++)rod(face,p(0,i*2.03,.045),p(s*half,i*2.03,.045),.05,trim);
 }
 box(fx,y+5.586,fz,14.47,.189,23.48,cream);
 box(fx,y+5.723,fz,14.58,.11,23.56,'#dbe0dc');
 for(const s of [-1,1]){
  const q=fx+s*6.78,end=fz+s*11.324;
  for(const h of [2.51,5.352])box(q,y+h,fz,.137,.124,22.786,steel);
  for(let i=0;i<8;i++)box(q,y+2.819+i*.315,fz,.098,.182,22.694,'#a9b6b9');
  for(let j=0;j<9;j++)box(fx,y+2.63+j*.301,end,13.89,.15,.153,'#8c9ba0');
 }
}

function* southCourts(plan,box,face,ground){
 const by=Object.fromEntries(plan.courts.map(c=>[c.id,c])),west=by['west-full'],north=by['north-volley'],south=by['south-volley'],half=by['west-half'],gate=by['gate-full'];
 if(!west||!north||!south||!half||!gate)return;
 const grade=c=>ground(c.x,c.z)+.15;
 for(const c of [west,north,south,half,gate]){yield;colouredCourt(box,face,c,grade(c));}
 yield* vault(box,face,{x:west.x,z0:west.z-8.88,z1:west.z+8.88,half:5.37,eave:5.45,rise:2.24,scheme:'west'},grade(west));
 // One continuous sheltered longitudinal roof for the two volleyball bays.
 yield* vault(box,face,{x:north.x,z0:43.88,z1:80.63,half:5.32,eave:5.68,rise:2.06,scheme:'volley'},ground(north.x,60)+.15);
 yield* vault(box,face,{x:FOYER_VAULT.x,z0:FOYER_VAULT.z-FOYER_VAULT.depth/2,z1:FOYER_VAULT.z+FOYER_VAULT.depth/2,half:FOYER_VAULT.width/2,eave:FOYER_VAULT.eave,rise:FOYER_VAULT.rise,scheme:'east'},grade(gate));
 for(const [c,offset,gap] of [[west,8.24,4.71],[gate,6.57,4.46]]){
  yield;
  const y=grade(c),side=c===west?c.x-5.57:FOYER_VAULT.x-FOYER_VAULT.width/2+.14;
  for(const s of [-1,1]){
   hoop(box,face,c.x,c.z+s*offset,y,s===1?Math.PI:0);
   lowFence(box,c.x,c.z+s*(offset+.55),y,c===west?5.09:2.78,2.1,false);
   benches(box,side,c.z+s*gap,y,c===west?5.74:4.01);
   lowFence(box,side-.19,c.z+s*gap,y,c===west?5.86:4.2,2.2);
  }
 }
 for(const [c,len] of [[north,3.88],[south,4.88]])for(const s of [-1,1]){
  const v=c.z+s*(len/2+1.82),y=grade(c);
  benches(box,c.x-5.29,v,y,len);lowFence(box,c.x-5.30,v,y,len+.04,2.43);
 }
 hoop(box,face,half.x-4.07,half.z,grade(half),Math.PI/2);lowFence(box,half.x-4.4,half.z,grade(half),7.46,2.32);
 // Gate-side pedestrian rain hood, only the existing east edge.
 const x=FOYER_VAULT.x+FOYER_VAULT.width/2,z=FOYER_VAULT.z+2.25,y=grade(gate);
 box(x+.705,y+2.30,z,1.41,.12,10.5,'#d4d9d7');
 for(const q of [-2.74,-.87,2.48,5.02])box(x+1.32,y+1.1,FOYER_VAULT.z+q,.084,2.2,.09,steel);
}

function* pool(box,face,plan,ground){
 const centre=plan.pools.find(p=>p.id==='club-pool-main');if(!centre)return;
 // The overview heightfield is uncut; lift the thin deck/water uniformly
 // above its flat pad, preserving the walking basin's recessed waterline.
 const {x:X,z:Z}=centre,Y=ground(X,Z)+.16;
 const hard=(x,y,z,w,h,d,color,rz=0,rx=0)=>pitched(box,face,X+x,Y+y,Z+z,w,h,d,color,rz,rx);
 const beam=(a,b,w,c)=>rod(face,add(a,[X,Y,Z]),add(b,[X,Y,Z]),w,c);
 for(const [x0,z0,x1,z1] of dryDeckCells())hard((x0+x1)/2,POOL_DECK_Y-.045,(z0+z1)/2,x1-x0,.09,z1-z0,'#d0ccc0');
 for(const {x,z,w,d,lanes,floorLanes} of BASINS){
  yield;
  hard(x,POOL_WATER_Y,z,w,.028,d,'#5baecc');
  for(let j=0;j<floorLanes;j++){
   const u=x-w/2+(j+.5)*w/floorLanes,t=lanes?.75:.50;
   hard(u,POOL_WATER_Y+.016,z,.077,.006,d-2*t,'#3b718f');
   for(const s of [-1,1])hard(u,POOL_WATER_Y+.016,z+s*(d/2-t),lanes?.58:.42,.006,.078,'#3b718f');
  }
  for(const s of [-1,1]){
   hard(x+s*(w/2+.053),.081,z,.151,.022,d+.257,cream);
   hard(x,.081,z+s*(d/2+.053),w+.24,.022,.151,cream);
  }
  if(lanes){
   for(const lane of [2,5]){
    const u=x-w/2+lane*w/lanes;
    for(let j=0;j<20;j++)hard(u,POOL_WATER_Y+.035,z+d*((j+.5)/20-.5),.045,.037,d/20-.006,j%5?'#a85a4c':cream);
   }
   for(let j=0;j<lanes;j++){
    const u=x-w/2+(j+.5)*w/lanes,v=z-d/2-.202;
    hard(u,.274,v,.28,.322,.25,trim);hard(u,.449,v,.547,.086,.478,cream);hard(u,.496,v,.489,.02,.413,'#3b6b94');
   }
  }
 }
 // Reuse the walking canopy specification, including the western flat shelter.
 // Its lite truss profile is sufficient at aerial viewing distances.
 yield;
 drawPoolCanopy({hard,rod:beam,expose:()=>{},lite:true});
 yield;
 const {x,z0,z1,w,h,bays}=POOL_PARKING_WALL,step=(z1-z0)/bays;
 for(let i=0;i<bays;i++){
  const z=z0+(i+.5)*step,y=ground(x,z);
  box(x,y+h*.5,z,w,h,step-.2,'#9f5e46');
  box(x,y+.14,z,w+.08,.27,step,'#575b55');
 }
 for(let i=0;i<=bays;i++){
  const z=z0+i*step,y=ground(x,z);
  box(x,y+h*.52,z,w+.18,h*1.06,.25,cream);
 }
}
function arenaParking(box,face,ground){
 // arena.mjs's four yellow dividers on the street-side drop-off apron.
 // All official LOT_PLANS are already painted into the landscape; do not
 // duplicate those lots or place more random parked vehicles.
 const x=8.23,z=43.39,a=.246;
 const p=(u,v,h=.12)=>{const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z-u*Math.sin(a)+v*Math.cos(a);return [X,ground(X,Z)+h,Z];};
 for(let i=0;i<8;i++)for(let j=0;j<4;j++){
  const u=-4.6+i*1.15,v=.75+j*.983;
  face(p(u,v),p(u,v+.983),p(u+1.15,v+.983),p(u+1.15,v),'#777b77');
 }
 for(const marker of [105,290,490,675]){
  const u=-4.6+9.2*marker/768;
  face(p(u,.87,.135),p(u,4.43,.135),p(u+.084,4.43,.135),p(u+.084,.87,.135),'#d4ad55');
 }
 box(...p(0,0,.25),10.63,.49,1.49,'#adada0',a);
 box(...p(0,0,.535),10.51,.11,1.41,'#f1ede2',a);
}
export function* sportsOverviewDetails(plan,box,face,ground){
 yield* pool(box,face,plan,ground);
 yield* eastCourts(plan,box,face,ground);
 yield* southCourts(plan,box,face,ground);
 yield;
 arenaParking(box,face,ground);
}
