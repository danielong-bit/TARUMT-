import {publicGateStop,publicGateWalk,publicGateWalkPoint} from '../gate-bus-stop.mjs';
import {drawDkApron} from './west-apron.mjs';
import {makeCurve} from './campus-road-math.mjs';
import {gateLocal,streetPoint,MELATI_BRIDGE} from './campus-road-plan.mjs';
import {isBlockLWestCurb} from '../block-l/frontage-grade.mjs';
import {RIMBA_EAST_TOE} from '../rimba-east-toe.mjs';
import {frame,pt} from './campus-road-geometry.mjs';

export const SURFACE={drive:.066,walk:.055,edge:.076,paint:.081,walkJoint:.060};
const slate=0x595b5b, seal=0x363e41, concrete=0xaaa79b,sidewalk=0xa3a399;
const white=0xe3e2ce,yellow=0xeab844;
const roadY=SURFACE.drive,walkY=SURFACE.walk;
// The covered Melati way is rendered separately, not in ROAD_NETWORK.
// Drop the short kerb across its mouth; keep the drive alignment intact.
const gate3Walk=makeCurve({points:MELATI_BRIDGE,round:0,width:3.11});
const nearGate=p=>p[0]>-97&&p[0]<67&&p[1]>-30&&p[1]<105;
const hash=n=>((Math.imul(n,0x45d9f3b)^Math.imul(n+57,0x27d4eb2d))>>>0)/4294967296;
// Span vertices use the exact centreline station normals on both sides.
// Widths at a bend use an offset mitre. Intersections are drawn with the
// same world-space UV and tint, with the curb / paint removed at every mouth.
function span(w,q,a,b,u,v,y,color,factor=1){
 if(b-a<.000001||Math.abs(v-u)<.00001)return;
 w.top([q.at(a,u),q.at(b,u),q.at(b,v),q.at(a,v)],y,color,0,factor);
}
function split(q,a,b,callback){
 let last=a;for(const s of q.s)if(s>a+.0001&&s<b-.0001){callback(last,s);last=s}
 if(last<b-.00001)callback(last,b);
}
function edge(w,q,a,b,u,c,f,ends,paved){
 const sign=Math.sign(u),out=u+sign*.195,inside=u-sign*.037;
 const A=q.at(a,u),B=q.at(b,u),C=q.at(b,out),D=q.at(a,out);
 // Two-piece little bevel picks up grazing light in the late-day timeline.
 const lower=w.graded&&isBlockLWestCurb(q.id,q.at((a+b)*.5,u));
 const t=lower?.121:.178,shoulder=lower?.108:.152;
 w.top([A,B,C,D],t,c,0,f);
 // The Arena service kerb is visible from the lane and from the bank.
 // Drop the existing rim into grade; in Lite there is no bevel or pavement.
 const base=ends?-.10:.065;
 if(ends){
  const side=(P,Q,y,color)=>w.face([pt(P,y),pt(Q,y),pt(Q,base),pt(P,base)],color,0,f*.75);
  side(C,D,t,c);
  if(w.lite)side(A,B,t,c);
  const bank=u+sign*(q.shoulder+.2);
  if(paved)side(q.at(b,bank),q.at(a,bank),.112,sidewalk);
  // Two strips sharing a station need no internal faces. Only cap the
  // exposed ends, never bridge an omitted run at a pedestrian crossing.
  for(const [s,P,Q] of [[a,A,D],[b,B,C]]){
   const key=sign+':'+s.toFixed(5);
   if(ends.delete(key))continue;
   const foot=q.at(s,inside),end=w.lite?[pt(P,base)]:[pt(foot,base),pt(foot,shoulder)];
   const cap=[...end,pt(P,t),pt(Q,t),pt(Q,base)];
   const lip=paved?[pt(Q,base),pt(Q,.112),pt(q.at(s,bank),.112),pt(q.at(s,bank),base)]:null;
   ends.set(key,{cap,lip,c,f});
  }
 }
 if(q.id==='gate6-dropoff'&&w.lite)return;
 const bevel=[pt(A,t),pt(B,t),pt(q.at(b,inside),shoulder),pt(q.at(a,inside),shoulder)];
 const wall=[pt(q.at(a,inside),shoulder),pt(q.at(b,inside),shoulder),pt(q.at(b,inside),base),pt(q.at(a,inside),base)];
 w.face(sign>0?bevel.reverse():bevel,c,0,f*.91);
 w.face(sign>0?wall.reverse():wall,c,0,f*.75);
}
function interrupted(index,q,p,d,kind){return index.near(p,d,q,kind)}
function atLineOfCrossing(index,q,t,pad){return index.crossings.some(c=>c.road===q&&Math.abs(c.t-t)<c.width*.50+pad)}
function stationClear(index,q,t,pad=0){
 if(q.id==='gate1-to-library'){
  const z=q.at(t)[1];if(Math.min(Math.abs(z-6.52),Math.abs(z+12.70))<.84+pad)return false;
 }
 if(q.id==='bus-loop'&&t<8.8)return false;
 return !atLineOfCrossing(index,q,t,pad)&&!interrupted(index,q,q.at(t),pad,'road');
}
function mouth(index,q,t,pad,point){
 if(interrupted(index,q,point,pad,'road'))return true;
 const foot=interrupted(index,q,point,pad,'walk');
 if(!foot)return false;
 // A pavement beside a drive needs a raised edge. A walk that meets or
 // crosses the road must get a dropped kerb instead, even on a curve.
 const hit=foot.nearest(point),a=q.dir(t),b=foot.dir(hit.t);
 return Math.abs(a[0]*b[0]+a[1]*b[1])<.92||hit.distance<foot.half-.23;
}
// The old straight road's rounded indexing cap and the east-gate-volley
// walk endpoint both interrupt the shoulder, not the public carriageway.
// Follow the existing edges. Leave the pedestrian mouth flush and open.
function gateShoulder(w,q,a,b){
 const inner=t=>publicGateWalkPoint(q,t,-publicGateWalk.half+.10);
 // The legacy road ends at u=38. Its 4.5% skew sets the edge offset.
 const outer=t=>t===0?streetPoint(38,-q.half*Math.hypot(1,.045)):q.at(t,q.half);
 const A=outer(a),B=outer(b);
 w.top([A,B,inner(b),inner(a)],.112,sidewalk);
 w.face([pt(A,-.06),pt(B,-.06),pt(B,.112),pt(A,.112)],0x888981);
}
function channel(w,q,t,side){
 const n=q.half*side;
 const f=(u,v)=>q.at(t+v,n+(u-.32)*side);
 w.rect(f,0,0,.37,.79,.077,seal);
 w.rect(f,0,0,.31,.71,.083,0x242c30);
 for(let j=-4;j<=4;j++)w.rect(f,0,j*.071,.30,.018,.09,0x737775);
 w.rect(f,.095,0,.015,.72,.092,0x737775);
}
// Paired slabs like those beside the G / DK bank. Keep their coping just
// under the .055 walk at either junction, not coplanar with the old slabs.
// Shared road batches mean the top, underbed and edges all take the grade.
function pairedFootway(w,q){
 const n=Math.ceil(q.length/1.12),h=q.half;
 for(let i=0;i<n;i++){
  const a=q.length*i/n,b=q.length*(i+1)/n;
  split(q,a,b,(u,v)=>{
   span(w,q,u,v,-h,h,.026,0x736f61);
   for(const side of [-1,1]){
    const A=q.at(u,h*side),B=q.at(v,h*side);
    w.face([pt(A,-.096),pt(A,.026),pt(B,.026),pt(B,-.096)],0x807865);
   }
  });
  split(q,a+.014,b-.014,(u,v)=>{
   for(const side of [-1,1])
    span(w,q,u,v,.014*side,(h-.022)*side,.037,0xb5afa0,.94+hash(2*i+side/2+.5)*.09);
  });
 }
}
// The descending court path is visible edge-on from the Arena drive.
// Return only its two rims into the bank; the crossing and both ends stay open.
// Split long panels at the same float midpoints as the adaptive asphalt pass,
// so a thin vertical face does not fan into hundreds of skinny triangles.
function courtWalkEdge(w,A,B,y,side){
 if(B[1]<26)return;
 if(B[1]-A[1]>3.2){
  const mid=A.map((v,i)=>Math.fround((v+B[i])/2));
  courtWalkEdge(w,A,mid,y,side);courtWalkEdge(w,mid,B,y,side);
 }else{
  const wall=[pt(A,-.096),pt(B,-.096),pt(B,y),pt(A,y)];
  w.face(side>0?wall.reverse():wall,0x807865);
 }
}
function surfacePath(w,index,q){
 if(q.id==='red-bricks-spine'||q.id==='cpus-to-b')return pairedFootway(w,q);
 const walk=q.kind==='walk',y=walk?walkY:roadY,h=q.half;
 // Daylight on the exposed Arena bend should read as worn grey premix,
 // not a black hole. Keep the wet After layer and all widths unchanged.
 const bed=w.graded&&q.id==='arena-east'?0x696c6c:slate;
 const n=q.s.length,primary=q.id==='gate1-to-library';
 const ends=w.graded&&q.id==='gate6-dropoff'?new Map():null;
 const start=ends?q.nearest(q.points.at(-3)).t:Infinity;
 const special=primary||q.id==='bus-loop'||q.id==='gate3-spur'||q.id==='arena-east';
 for(let i=0;i<n-1;i++){
  const a=q.s[i],b=q.s[i+1];
  span(w,q,a,b,-h,h,y,walk?concrete:bed);
 }
 if(walk){
  // Slab joints stop under road crossings, not over the asphalt.
  for(let i=0;i<n-1;i++)for(const side of [-1,1]){
   span(w,q,q.s[i],q.s[i+1],(h-.13)*side,h*side,y+.003,0x8b8d82);
   if(w.graded&&q.id==='east-gate-volley')
    courtWalkEdge(w,q.at(q.s[i],h*side).map(Math.fround),q.at(q.s[i+1],h*side).map(Math.fround),y+.003,side);
  }
  const nSlab=Math.max(1,Math.round(q.length/2.32));
  for(let k=1;k<nSlab;k++){
   const t=q.length*k/nSlab;
   const A=q.at(t,-h),B=q.at(t,h),tone=.87+hash(k)*.24;
   const joint=(u,v)=>w.line(u,v,.024,.060,0x72756d,0,tone);
   const {x,half,rampNorth}=RIMBA_EAST_TOE;
   if(w.graded&&w.lite&&q.id==='rimba-north'&&Math.abs(q.at(t)[1]-rampNorth-.20)<.20){
    // Keep the two visible ends; the existing ramp covers the centre of
    // this first cosmetic joint. Do not remove its continuous paved bed.
    const dx=B[0]-A[0],dz=B[1]-A[1],edge=half-.07;
    const [u,v]=[(x-edge-A[0])/dx,(x+edge-A[0])/dx].sort((a,b)=>a-b);
    const at=f=>[A[0]+dx*f,A[1]+dz*f];
    if(u>0&&v<1){joint(A,at(u));joint(B,at(v));continue;}
   }
   joint(A,B);
  }
  return;
 }
 for(let i=0;i<n-1;i++){
  const a=q.s[i],b=q.s[i+1],m=q.at(.5*(a+b));
  // The narrow rear service drive uses long continuous kerbs, not
  // the densely segmented finish of a public road.
  const segment=q.id==='gate6-dropoff'?5.8:special?(nearGate(m)?.72:1.8):2.2;
  const count=Math.max(1,Math.round((b-a)/segment));
  for(let j=0;j<count;j++){
   const d=(b-a)/count,from=a+j*d,to=from+d,t=(from+to)*.5;
   if(primary&&t<12.6)continue;
   if(q.id==='bus-loop'&&q.at(t)[1]>=62&&q.at(t)[1]<=100)continue;
   if(q.id==='gate1-to-gate2'&&t<9)continue;
   const gateEdge=w.graded&&index.recurve&&q.id==='malinja-bend'&&t<publicGateStop.start;
   if(q.id==='malinja-bend'&&t<1.2){
    if(gateEdge)gateShoulder(w,q,from,to);
    continue;
   }
   for(const side of [-1,1]){
    const point=q.at(t,h*side);
    if(w.graded&&q.id==='gate3-spur'&&gate3Walk.nearest(point).distance<gate3Walk.half+.5*d)continue;
    if(mouth(index,q,t,Math.max(.34,.5*d),point)){
     if(gateEdge&&side===1)gateShoulder(w,q,from,to);
     continue;
    }
    if(atLineOfCrossing(index,q,t,.5*d+.18))continue;
    const scaled=q.shoulder;
    const painted=(w.graded&&q.id==='student-parking'&&point[1]>4&&point[1]<15)||special||q.id==='gate6-dropoff'||q.id==='malinja-bend'||q.id==='tun-tan-citc'||q.id==='tun-tan-drive'||q.id==='east-campus'||q.id==='sb-front';
    const variation=.9+.18*hash(j+Math.floor(a*13));
    const paved=scaled>0&&!(q.id==='gate6-dropoff'&&w.lite)&&!interrupted(index,q,q.at(t,side*(h+scaled*.62)),.06,'walk');
    if(paved){
     span(w,q,from,to,side*(h+.14),side*(h+scaled+.2),.112,sidewalk,variation);
     if(nearGate(point)&&j%3===0)w.line(q.at(from,side*(h+.24)),q.at(from,side*(h+scaled+.15)),.023,.115,0x73756d);
    }
    if(painted||j%3===0||q.shoulder){
     // The PAM side view confirms alternating light/dark on the fence side.
     // Subdivide just the existing straight panel, short of the open mouth.
     if(ends&&index.recurve&&side===1&&from>=q.length-11.70&&to<=q.length-5.80){
      for(let k=0;k<4;k++)edge(w,q,from+(to-from)*k/4,from+(to-from)*(k+1)/4,h*side,
       k%2?0x393d3f:0xdedcd0,variation,ends,paved);
     }else edge(w,q,from,to,h*side,painted?(j%2?0xdedcd0:0x393d3f):0x908f87,variation,t>=start?ends:null,paved);
    }
    if(q.id==='gate6-dropoff'||(!special&&!nearGate(point)))continue;
    span(w,q,from,to,side*(h-.27),side*(h-.037),roadY+.004,0x44494a,variation);
    if((Math.round(a)+j)%16===11&&d>.54)channel(w,q,t,side);
   }
  }
 }
 if(ends)for(const {cap,lip,c,f} of ends.values()){
  w.face(cap,c,0,f*.75);
  if(lip)w.face(lip,sidewalk,0,f*.75);
 }
 // Architect's reverse/daylight photos show a broken white divider on
 // this terminal service reach. This is paint only; don't recast the road
 // as opposing traffic or continue the markings through the portico.
 if(q.id==='gate6-dropoff'&&w.graded&&index.recurve)
  for(const d of [6.2,9.4,12.6,15.8,19,22.2]){
   const a=q.length-d-1.05,b=q.length-d;
   span(w,q,a,b,-.042,.042,SURFACE.paint,white,.93);
  }
 if(q.lanes<2)return;
 if(primary){
  // Two southbound lanes and one inbound from the gate. Their separating
  // line is solid; only the division between the southern lanes is dashed.
  for(let t=14;t<q.length-1;t+=.78){
   const end=Math.min(q.length-.50,t+.781),m=.5*(t+end);
   if(!stationClear(index,q,m,.56))continue;
   split(q,t,end,(a,b)=>span(w,q,a,b,h/3-.053,h/3+.053,SURFACE.paint,white));
  }
 }
 const stride=primary?3.65:q.id==='malinja-bend'?6.7:5.18;
 for(let t=primary?14:2.2;t<q.length-1;t+=stride){
  const n=Math.min(t+(primary?1.44:2.13),q.length-.16);
  if(!stationClear(index,q,(t+n)*.5,(n-t)*.5+.58))continue;
  if(q.id==='bus-loop'&&q.at(t)[1]>=61&&q.at(t)[1]<=100)continue;
  const u=primary?-h/3:0;
  split(q,t,n,(a,b)=>span(w,q,a,b,u-.051,u+.051,.080,white,.85+.12*hash(Math.floor(t*100))));
 }
}
function stripes(w,index){
 for(const item of index.crossings){
  const {road:q,width,t,id}=item,h=q.half,nt=Math.round((q.width-.26)/.90);
  const dir=q.dir(t),f=frame(q.at(t),Math.atan2(dir[0],dir[1]));
  if(w.graded&&id==='kkb-canopy')continue; // brick approach supplied by the local Block A walk
  if(w.graded&&id==='cafeteria-west'){
   // Photo-facing north: the older road has bars on the west lane only.
   // Keep the actual crossing open to the sky, with lowered paved edges.
   for(const [i,v] of [-8.2,-6.85,-5.35,-3.85].entries())
    w.rect(f,1.24,v,2.44,.154,.087,0xd0c6a8,0,.62+.045*i);
   for(let i=-3;i<=3;i++)
    w.top([f(i*.69-.24,-2.14),f(i*.69+.22,-2.14),f(i*.69+.41,-1.68),f(i*.69-.06,-1.68)],.092,0xc1a14a,0,.67+.19*hash(84+i));
   w.rect(f,1.53,-6.09,.55,.46,.089,0x6b6b63);
   w.rect(f,1.53,-6.09,.47,.38,.091,0x929285);
   for(const side of [-1,1]){
    w.rect(f,(h+.51)*side,0,.92,width,.091,0xaba596);
    w.rect(f,(h+.55)*side,.048,.43,Math.min(1.8,width),.094,0xb79c69);
   }
   continue;
  }
  if(id==='citc-porch'){
   // Five wider white blades, with a gap on both ends, under the white apron.
   for(let i=-2;i<=2;i++)w.rect(f,i*.99,0,.535,width,.087,0xd9d6cb,0,.84+.09*hash(i+87));
   continue;
  }
  for(let i=0;i<nt;i++){
   const pos=(i+.5)*(q.width-.26)/nt-h+.13;
   w.rect(f,pos,0,.44,width,.087,0xded9c4,0,.80+.185*hash(i+57));
  }
  // Pairs of flush tactile warning pads, rather than kerbs across an entrance.
  for(const side of [-1,1]){
   w.rect(f,(h+.51)*side,0,.92,width,.091,0xaba596);
   w.rect(f,(h+.52)*side,0,.45,Math.min(2.68,width),.095,0xc79950);
   const fast=id==='bayu-covered';
   for(let i=0;i<12;i++)w.rect(f,(h+.52)*side,(i-5.5)*.217,.37,.025,.10,0xd0aa65);
   if(fast)for(let i=-14;i<=14;i++)for(let k=-1;k<=1;k++)w.rect(f,(h+.52+k*.135)*side,i*.092,.035,.035,.102,0xeac278);
  }
 }
}
function arrow(w,f,x,z,length,dir=1,side=false){
 const s=length/3,y=.094;
 const local=(u,v)=>f(x+u*s,z+v*s*dir);
 w.rect(local,0,-.32,.17,2.40,y,white);
 w.top([local(-.62,.53),local(0,1.58),local(.62,.53)],y+.002,white);
 if(side){
  w.line(local(0,.15),local(-.84,.15),.16*s,y+.003,white);
  w.top([local(-.62,-.21),local(-1.21,.15),local(-.62,.51)],y+.004,white);
 }
}
function band(w,f,x,z,length,span,y){
 const step=.98*(length/9.45);const n=Math.floor(length/step);
 for(let i=0;i<n;i++){
  const u=x-length/2+i*step;
  w.top([f(u,z-span/2),f(u+step*.47,z-span/2),f(u+step*1.14,z+span/2),f(u+step*.67,z+span/2)],y,yellow,0,.82+.14*hash(i+13));
 }
}
import {mainCross} from '../block-l/placement.mjs';
function innerJunction(w){
 const f=gateLocal;
 // Small single-cross yellow keep-clear box *behind* the booth, visually
 // distinct from the larger hatching outside on Jalan Malinja.
 w.top([f(-12,-7.55),f(12,-7.55),f(8.26,-17.93),f(-8.16,-17.93)],.073,slate);
 const a=-8.14,b=7.95,c=-16.86,d=-9.60;
 for(const [x,z,u,v] of [[a,c,b,c],[b,c,b,d],[b,d,a,d],[a,d,a,c],[a,c,b,d],[a,d,b,c]])
   w.line(f(x,z),f(u,v),.172,.093,yellow);
 band(w,f,0,-8.19,16.16,.89,.091);
 w.rect(f,-4.38,-7.24,4.89,.126,.107,white);
 arrow(w,f,-4.46,-5.27,2.23,-1);arrow(w,f,4.44,-5.27,2.23,1);
 const r=frame(mainCross);
 band(w,r,0,6.52,8.95,1.45,.089);
 band(w,r,0,-12.7,8.95,1.45,.089);
 for(const z of [-9.61,11.74]){
  arrow(w,r,-3.14,z,2.71,-1);arrow(w,r,.04,z,2.71,1);
  arrow(w,r,3.13,z,2.71,1,z<0);
 }
 // Useful pedestrian stub to the sheltered, western gate edge.
 w.top([f(-12.1,-7.69),f(-11.41,-15.6),f(-8.13,-15.6),f(-8.12,-7.69)],.077,slate);
}

function forecourt(w,index){
 // Covered drive beneath CITC, paired yellow approach bands and a
 // double line before Gate 2. Each stroke tracks the same road spline.
 const f=frame([-92.6,120]);
 for(const z of [-6.71,-1.37])w.rect(f,0,z,4.86,.35,.091,yellow);
 arrow(w,f,0,-4.12,2.51,-1);
 arrow(w,f,0,3.95,2.36,-1);
 const q=index.byId.get('bus-loop');
 for(const u of [-.104,.104])split(q,q.length-11.07,q.length-.65,(a,b)=>span(w,q,a,b,u-.039,u+.039,.093,yellow));
 const g=frame([-92.6,129.23]);band(w,g,0,0,6.45,1.27,.098);
 arrow(w,g,-1.48,3.68,2.37,1,true);arrow(w,g,1.39,3.68,2.32,-1);
 // Humped crossing near the bus stop's south end.
 const k=frame([-83.6,102.85]);band(w,k,0,0,6.45,1.46,.094);
 // The KKB drop-off has a narrow ridge on the verge between both lanes;
 // strokes stop short of the wave canopy supports.
 const m=frame([-127.25,53.04],Math.PI/2);
 for(const side of [-1,1]){
  w.rect(m,0,side*2.34,3.71,.18,.089,yellow);
  arrow(w,m,0,side*5.52,2.1,1);
 }
}
function streetMarkings(w,index){
 const f=(u,v)=>streetPoint(u,v);
 // The photographed traffic calming pattern is asymmetric: diagonal yellow
 // strip across the lane plus short transverse bars staggered on each approach.
 const g=(u,v)=>f(26.7+v,u+.15);
 band(w,g,0,0,10.7,1.86,.095);
 for(let i=0;i<4;i++){
  for(const s of [-1,1])w.rect(f,26.7+s*(3.8+2.75*i),s*2.5,.34,4.74,.096,yellow);
 }
 for(const side of [-1,1])for(const [low,high] of [[-77,-15.0],[15.34,37.7]]){
  const outer=side*(side>0?7.83:7.90),inner=side*(side>0?5.42:5.55);
  const stalls=Math.floor((high-low)/5.6);
  for(let j=0;j<stalls;j++){
   const x=low+j*(high-low)/stalls;
   w.line(f(x,outer),f(x,inner),.072,.102,0xbfa566);
   w.line(f(x-.24,inner),f(x+.57,inner),.072,.102,0xbfa566);
  }
 }
 if(index.recurve){
  const q=index.byId.get('malinja-bend');
  const {start,end,station}=publicGateStop,edge=q.half-.26,lane=q.half-2.75;
  for(const s of [start,end])w.line(q.at(s,edge),q.at(s,lane),.108,.092,yellow);
  for(const s of [start+.18,end-.18])w.line(q.at(s,edge),q.at(s,lane),.074,.092,yellow);
  for(let i=0;i<6;i++)w.line(q.at(start+2.24*i,lane),q.at(start+2.24*i+1.11,lane),.094,.092,yellow);
  // Stencilled BAS, expressed entirely in local, planar letter strokes.
  const glyphs=[['1110','1001','1110','1001','1001','1110'],['0110','1001','1001','1111','1001','1001'],['1111','1000','1110','0001','0001','1111']];
  for(let l=0;l<glyphs.length;l++)for(let i=0;i<6;i++)for(let j=0;j<4;j++){
   if(glyphs[l][i][j]==='0')continue;
   const u=lane+.38+l*.54+j*.111,dist=station-.6+i*.195;
   span(w,q,dist,dist+.197,u,u+.113,.092,yellow);
  }
 }
}
// Close the exposed side of the old slabs above the fitted west walk.
// The DK-to-C corner rounds away to H before it reaches B; an inset
// tile under that corner keeps the path continuous all the way across.
function westWalkEdge(w){
 const x=-121.54,n=1.70,s=25.50;
 w.top([[x-.70,24.76],[x-.70,s],[x,s],[x,24.76]],.027,0xa29b8c);
 function lip(x0,z0,x1,z1,top=.055){
  const count=Math.ceil(Math.hypot(x1-x0,z1-z0)/.20);
  for(let i=0;i<count;i++){
   const at=(k,h)=>[x0+(x1-x0)*k/count,h,z0+(z1-z0)*k/count];
   w.face([at(i,.001),at(i,top),at(i+1,top),at(i+1,.001)],0x847d6d);
  }
 }
 lip(x,n,x,25.02);lip(x,25.02,x,s,.027);
 lip(x,n,-119.39,n);lip(-119.39,n,-119.39,2.94);
}
export function createSurfaces(w,index){
 if(w.graded){westWalkEdge(w);drawDkApron(w,index);}
 for(const road of index.lines)surfacePath(w,index,road);
 stripes(w,index);innerJunction(w);streetMarkings(w,index);forecourt(w,index);
}

