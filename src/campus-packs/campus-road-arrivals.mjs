// TAR UMT KL, southern bus interchange. Reference: TARC Education Foundation
// Business Review 2024, printed p54 (PDF p50), upper row. Bay lengths, vehicle
// count, route lettering and post rhythm are adapted for the playable scale.
import {frame,pt} from './campus-road-geometry.mjs';
import {parkingRow,wheel} from './campus-road-cars.mjs';
const chamfer=0xbdbdae,black=0x30383a,white=0xd1d3c5,yellow=0xe5b94a,steel=0x808a8b;
const ramp=frame([0,0]);
const f32=(n)=>((Math.imul(n,0x45d9f3b)^Math.imul(n+57,0x27d4eb2d))>>>0)/4294967296;
function gateCarriageway(w){
 // One clear northbound car lane beside a signed, south-facing bus queue.
 // This extra tarmac never crosses the volleyball or 3x3 footprints.
 w.rect(ramp,-93.84,80.94,16.66,37.75,.064,0x595a5a);
 w.rect(ramp,-84.21,81.07,4.92,37.46,.065,0x595b5b);
 w.rect(ramp,-80.48,80.18,.093,36.63,.088,yellow);
 w.rect(ramp,-83.7,80.29,.087,36.87,.088,yellow);
 for(let i=0;i<14;i++){
  const z=63.573+i*2.535;
  w.rect(ramp,-91.5,z,5.09,.073,.083,0xc5bf96);
  w.rect(ramp,-89.02,z,.075,.55,.084,white);
 }
 // Drainage strip behind the row, small wheel stops and one flush access gap.
 w.rect(ramp,-94.16,80.07,.32,33.13,.079,0x424746);
 for(let i=0;i<13;i++){
  const z=64.84+i*2.535;
  w.box(ramp,-93.78,z,.115,.14,1.47,.11,chamfer,1);
  if(i%4===0){
   w.rect(ramp,-94.15,z,.29,.985,.083,black);
   for(let n=-5;n<=5;n++)w.rect(ramp,-94.15,z+n*.085,.25,.027,.089,steel);
  }
 }
 // Draw the observed BUS stencil in full rather than using a generic glyph.
 const B=['11110','11001','11001','11110','11001','11001','11110'];
 const U=['11001','11001','11001','11001','11001','11001','01110'];
 const S=['01111','11000','11000','01110','00011','00011','11110'];
 for(const z of [69.58,82.82]){
  for(const [k,c]of [B,U,S].entries()){
   for(let i=0;i<c.length;i++)for(let j=0;j<5;j++)if(c[i][j]==='1'){
    const u=-82.05+.581*(1-k)+.103*(2-j),v=z+(3-i)*.183;
    w.rect(ramp,u,v,.105,.185,.086,yellow,0,.76+.23*f32(i*77+j));
   }
  }
 }
 for(const i of [0,1]){
  const z=77.76+i*12.18;
  w.rect(ramp,-86.3,z,.149,2.54,.09,0xd9d3ae);
  w.top([[-86.82,z-.85],[-86.30,z-1.69],[-85.78,z-.85]],.091,0xd9d3ae);
 }
 // Rain in the damaged timeline collects alongside the parking strip.
 for(let i=0;i<14;i++){
  const x=(i%3===0?-84.54:-88.22)+.52*f32(i*7),z=63.3+i*2.48;
  const sx=.18+.31*f32(6*i),sz=.48+1.44*f32(i*98);
  wetMark(w,x,z,sx,sz,i);
 }
}
function wetMark(w,x,z,sx,sz,seed){
 const center=[x,z],n=14,loop=[];
 for(let i=0;i<n;i++){
  const a=i*Math.PI*2/n,scale=.65+.35*f32(i*139+seed);
  loop.push([x+sx*scale*Math.cos(a),z+sz*scale*Math.sin(a)]);
 }
 for(let i=0;i<n;i++)w.top([center,loop[i],loop[(i+1)%n]],.072,0x343e40,4);
}
function shelters(w,a){
 const f=frame([-78.2,79.56]);
 // Clear axis remains x=-78.2; benches and the queue rail are off to the sides.
 w.rect(f,-.055,0,3.95,37.4,.098,0xb0ad9e);
 for(let n=-8;n<=8;n++)w.rect(f,0,n*2.2,3.81,.016,.1,0x777969);
 for(let j=-25;j<=25;j++){
  const z=j*.72;
  w.box(f,-1.92,z,.143,.22,.718,.108,j%2?0x272c2d:0xe2e0d3,1,1,false);
 }
 const tones=[0xa7644f,0xba8b5b,0xbcbdb5,0x539174,0x778890];
 // Metallic, almost level canopy with narrow folded edges and translucent-
 // looking louvres, not a repeating red umbrella roof.
 for(let n=0;n<5;n++){
  const z=(n-2)*7.48,c=tones[n];
  w.box(f,-.16,z,3.035,4.53,7.47,.094,0xc2c7c3);
  w.box(f,-2.40,z,2.996,.092,7.476,.223,0x9ba5a3);
  w.box(f,2.062,z,2.963,.09,7.47,.264,0x848f8b);
  w.box(f,-2.432,z,2.891,.08,7.46,.04,0x435354);
  for(let j=-5;j<=5;j++)w.box(f,-.165,z+j*.67,3.102,4.5,.032,.037,0x939d9a);
  // The coloured sun blades are a set of angled folded strips. The bottom
  // half stays visually permeable, just like the arrival photo.
  for(const off of [-2.58,.12]){
   const h=z+off;
   for(let i=0;i<11;i++){
    const y=1.525+.11*i,t=-1.633;
    w.face([pt(f(t,h-1.02),y),pt(f(t,h+1.02),y),pt(f(t+.115,h+1.02),y+.101),pt(f(t+.115,h-1.02),y+.101)],c,1,.87+.07*(i%3));
    w.box(f,t+.012,h,y,.038,2.048,.017,c,1,.73,false);
   }
   for(const sign of [-1,1]){
    const q=h+1.052*sign;
    w.post(f,-1.53,q,.099,.068,.079,2.83,steel,1,false);
    w.post(f,-1.25,q,.098,.051,.051,.875,steel,1,false);
   }
   w.box(f,-1.25,h,.976,.054,2.124,.052,steel);
   w.box(f,-1.25,h,.446,.038,2.087,.041,steel);
   // A continuous low barrier, not an invisible obstacle across the opening.
   a.block?.(-79.607,79.56+h,.33,2.05,0);
  }
  for(const s of [-1,1]){
   const p=z+s*1.88;
   w.post(f,1.61,p,.1,.113,.107,2.89,steel);
   w.box(f,-.12,p,2.908,4.52,.077,.14,0x677270);
  }
  w.box(f,1.237,z,.56,.46,3.14,.091,0x999f96);
  for(const sign of [-1,1])w.box(f,1.237,z+sign*1.15,.32,.344,.125,.42,steel);
  a.block?.(-76.963,79.56+z,.455,3.14,0);
  // Paired opaque face labels prevent the back of a sign reading in reverse.
  w.box(f,-1.594,z+2.246,2.443,.108,1.997,.443,0x304b5c);
  for(const side of [-1,1]){
   const q=f(-1.594+.058*side,z+2.246);
   a.sign?.('BUS '+(n+1),q[0],2.443,q[1],1.95,.414,{background:'#304b5c',color:'#f5f1dc',yaw:side*Math.PI/2});
  }
  for(const dz of [1.28,3.21])w.box(f,-1.594,z+dz,2.775,.052,.06,.25,steel);
  w.box(f,.02,z,2.913,.18,1.42,.088,0x566463);
  w.box(f,.02,z,2.86,.128,1.345,.049,0xd9decf);
  // Small cable recess + oxidised seep lines after rain.
  w.box(f,1.695,z+1.91,1.55,.06,.05,2.801,0x48585b);
  w.box(f,-2.45,z+.45,2.963,.018,.189,.165,0x8b6e55,3);
 }
}
function shuttleDetail(w,a,x,z,angle=0){
 const f=frame([x,z],angle);
 const B=(u,v,h,dx,dz,dy,c,m=2)=>w.box(f,u,v,h,dx,dz,dy,c,m);
 // Dark continuous lining immediately behind the window gaskets; the older
 // shells had daylight shining through the joints between glazed panels.
 B(0,-.012,2.015,2.312,8.451,.909,0x1f2829);
 // The existing two timeline-specific campus shuttles get detail skins;
 // no extra shared or alternate bus is generated inside the moving lane.
 for(const s of [-1,1]){
  B(s*1.248,0,.701,.038,8.56,.289,0x454f50);
  B(s*1.257,0,.95,.023,8.58,.146,0x955f3a);
  B(s*1.251,0,1.062,.024,8.56,.025,0x614838);
  for(const dz of [-2.6,2.8])wheel(w,f,s*1.318,dz,.46,.43,s,{bus:true});
  for(const dz of [-2.05,-.69,.67,2.03,3.39]){
   B(s*1.257,dz,2.03,.027,.116,.818,black);
   B(s*1.267,dz-.316,1.53,.025,.409,.053,0xc5c7bd);
  }
  for(const y of [1.61,2.419]){
   B(s*1.251,-.019,y,.026,8.398,.049,black);
   B(0,s*4.343,y,2.142,.022,.048,black);
  }
  for(const edge of [-1,1]){
   B(edge*1.092,s*4.341,2.02,.072,.027,.74,black);
   B(edge*.84,s*4.355,1.26,.472,.058,.162,0x313638);
   B(edge*.84,s*4.389,1.27,.324,.012,.106,s>0?0xc7c3a4:0x8d3323);
   B(edge*1.118,s*4.346,1.20,.102,.028,.24,0xae6232);
  }
  B(0,s*4.354,.814,2.34,.115,.212,0x42494a);
  B(0,s*4.419,.844,.532,.017,.17,0x232426);
  B(.009,s*4.432,.847,.398,.013,.05,0x909a9a);
  B(0,s*4.359,1.254,.87,.065,.34,black);
  for(let j=-2;j<=2;j++)B(0,s*4.397,1.25+j*.062,.818,.03,.019,0x919689);
  B(0,s*4.353,2.265,1.1,.029,.24,0x1b272b);
  const p=f(0,s*4.372);
  a.sign?.('TAR UMT',p[0],2.272,p[1],1.07,.226,{background:'#192527',color:'#eee4af',yaw:angle+(s>0?0:Math.PI)});
  B(s*1.229,3.856,2.234,.382,.097,.043,0x323b3c);
  B(s*1.45,3.856,2.089,.136,.15,.355,0x313c3d);
  B(s*1.247,.54,.89,.028,.697,.32,0x815d49,3);
 }
 B(0,4.358,1.989,.055,.032,.598,black);
 for(const side of [-1,1]){
  const u=.545*side;
  w.face([pt(f(u-.33,4.379),1.646),pt(f(u-.30,4.379),1.646),pt(f(u+.24,4.379),1.924),pt(f(u+.216,4.379),1.924)],0x21292a,2);
 }
 // Folding pavement-side door clear of the moving wheel.
 B(-1.271,1.422,1.578,.034,.992,1.655,black);
 for(const s of [-1,1])B(-1.292,1.422+s*.229,1.71,.021,.393,1.197,0x47595c);
 B(-1.29,1.422,.733,.117,1.043,.084,0x8f978c);
 B(0,-.77,2.76,1.57,2.87,.172,0x999d96);
 for(let i=0;i<11;i++)B(0,-1.92+i*.178,2.852,1.37,.073,.025,0x5b6663);
}
function eastSpine(w,a,index){
 // The 2024 overview shows zebra stripes and rails on only parts of
 // the East loop. This is a short modelled edge, not a full campus fence.
 const q=index.byId.get('east-campus');
 const z0=q.nearest([265.4,5.1]).t;
 for(const [start,end,side]of [[z0-13.7,z0+11.5,-1]]){
  const n=Math.ceil((end-start)/2.33);
  let lastBuilt=-2;
  for(let i=0;i<n;i++){
   const t=start+i*(end-start)/n,b=start+(i+1)*(end-start)/n;
   const p=q.at(t,side*(q.half+.36)),r=q.at(b,side*(q.half+.36));
   if(index.near(p,.86,q)||index.near(r,.86,q))continue;
   const len=Math.hypot(r[0]-p[0],r[1]-p[1]),yaw=Math.atan2(r[0]-p[0],r[1]-p[1]),g=frame(p,yaw);
   // A clipped run may end before the last candidate. Close each built bay,
   // sharing adjoining posts and sinking their feet through the sloping verge.
   const post=v=>w.post(g,0,v,.035,.047,.047,.932,steel,1,false);
   if(i!==lastBuilt+1)post(0);
   post(len);lastBuilt=i;
   for(const h of [.38,.667,.94])w.box(g,0,len/2,h,.045,len,.041,steel);
   const [x,z]=g(0,len/2);
   a.block?.(x,z,.045,len,yaw);
  }
 }
}
export function createCampusArrivals(w,a,index,{shelter=true,shuttles=true}={}){
 gateCarriageway(w);parkingRow(w,a);
 if(shelter)shelters(w,a);
 if(shuttles){
  shuttleDetail(w,a,-81.66,91.4);
  shuttleDetail(w,a,43.23751,43.58332,1.5465453);
 }
 eastSpine(w,a,index);
}

