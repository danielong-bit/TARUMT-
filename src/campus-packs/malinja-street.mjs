// The pavement, protective kerbs, yellow bars, planted verge and side parking
// are scene geometry. There are no photo plates, references to residents or
// imported Street View images. See docs/MALINJA.md for source boundaries.
import {malinjaRise as H} from './malinja-profile.mjs';
import {addCornerGreen,addPots} from './malinja-homes.mjs';
const YELLOW=0xe3b348, WHITE=0xd4d1c5, CHARCOAL=0x313d3d, STEEL=0x737d7b;
const tau=2*Math.PI;
const clamp=t=>Math.max(0,Math.min(1,t));
const band=s=>.072+.126*clamp((s-.6)/2.2)*clamp((9.3-s)/1.3);
function asphalt(k){
 const {face,rng}=k;
 const pt=(r,s,d=0)=>[r,(s<5.01?k.apron(r,s):H(s))+band(s)+d+clamp((r-3)/3)*clamp((8-s)/1.8)*clamp((s-3.25)/1.7)*.068,s];
 const layer=(a,b,l,h,c,y=0,m=0,g=1)=>face(c,[pt(l,a,y),pt(l,b,y),pt(h,b,y),pt(h,a,y)],m,g);
 // Fill the existing crossing's interlocking-paver throat in small graded
 // patches. A single long plane would disappear into the coarse terrain.
 for(let j=0;j<12;j++){
  const a=-7.4+j*.75,b=a+.75;
  const left=s=>-4.7-1.82*clamp((s+1.1)/2.7),right=s=>10.34-3.82*clamp((s+1.6)/3.2);
  const row=(s,i)=>left(s)+(right(s)-left(s))*i/16;
  for(let i=0;i<16;i++){
    const p=(s,j)=>{const r=row(s,j);return pt(r,s,.023);};
    face(0x696963,[p(a,i),p(b,i),p(b,i+1),p(a,i+1)],0,.92);
  }
 }
 // Narrow underlay along the joining Gate 1 road. Its original two very
 // long triangles ride below the DEM in places. This graded, recessed band
 // does not repaint the sight lines or cover the original edge markings.
 for(let i=0;i<14;i++)for(let j=0;j<12;j++){
  const p=(a,b)=>{const r=5.55+a*.9,s=-5.04+b*.818-.084*(r-5.55);
   return [r,k.apron(r,s)+.048,s];};
  face(0x575b5c,[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)],0,.9);
 }
 const breaks=[1.6,2.6,3.4,4.2,5.1,6.5,8,9.3,...Array.from({length:102},(_,i)=>i+10)];
 for(let i=1;i<breaks.length;i++){
   const a=breaks[i-1],b=breaks[i],d=s=>4.72+1.8*clamp((8.7-s)/5)**2;
   const subdivisions=a<9.3?12:1;
   for(let u=0;u<subdivisions;u++){
    const point=(s,j)=>pt(d(s)*(2*j/subdivisions-1),s);
    face(a<8?0x847b71:0x60615e,[point(a,u),point(b,u),point(b,u+1),point(a,u+1)],0,[.91,.91,.97,.97]);
   }
   for(const s of [-1,1]){
     const side=(dx,station,level)=>pt(s*(d(station)+dx),station,level);
     if(a>=8){
       // Gutters sit between asphalt and a slightly raised footway.
       layer(a,b,s*4.49,s*4.71,0x424947,.008);layer(a,b,s*4.73,s*6.565,0xafaa9e,.088);
       const q=s*4.725;
       face(0x938f84,[pt(q,a,.088),pt(q,b,.088),pt(q,b,-.08),pt(q,a,-.08)],0);
       layer(a,b,s*4.72,s*4.92,0xbdb6a9,.106,0,.88+(i%3)*.065);
       if(i%2===0)layer(a,a+.021,s*4.93,s*6.559,0x655f54,.094);
       if(i%7===1){
         layer(a+.09,a+.855,s*4.438,s*4.718,0x242827,.015);
         for(let j=0;j<7;j++)layer(a+.124+j*.107,a+.164+j*.107,s*4.461,s*4.705,0x727a76,.024,2);
       }
       if(i%6===0)layer(a+.032,a+.86,s*4.123,s*4.461,0x384e51,.013,3,.8+rng()*.4);
       const r=s*6.559;face(0x897e6f,[pt(r,a,.086),pt(r,b,.086),pt(r,b,-1.53),pt(r,a,-1.53)],0);
     }else if(a>=4.2){
       face(0xa8a398,[side(.015,a,.028),side(.015,b,.028),side(1.74,b,.028),side(1.74,a,.028)],0);
     }
   }
 }
 // Broken white centre line, yellow offset transverse bars and a striped
 // threshold. Paint sits on the actual shared profile, never on flat y=0.
 for(let a=9.4;a<106;a+=4.75)layer(a,a+2.08,-.054,.054,WHITE,.009);
 for(let i=0;i<6;i++){
   const a=10.75+i*2.65;layer(a,a+.32,.13,4.43,YELLOW,.011);
   layer(a+11.1,a+11.41,-4.44,-.13,YELLOW,.012);
 }
 for(const a of [26.34,63.05])for(let j=0;j<13;j++){
  const lo=-4.293+j*.654,hi=lo+.321;
  face(YELLOW,[pt(lo,a,.011),pt(lo+.398,a+.94,.011),pt(hi+.398,a+.94,.011),pt(hi,a,.011)],0);
 }
 // A narrow course of fitted pavers at the public-road junction.
 if(!k.lite)for(let i=0;i<18;i++){
  const a=4.31+i*.189;
  layer(a,a+.011,-4.8,4.8,0x605e58,.004);
  for(let j=0;j<24;j++){
    const q=-4.54+j*.387+(i%2)*.18;
    layer(a,a+.185,q,q+.011,0x615e58,.004);
  }
 }
}
function tree(k,r,s,size,h=H(s)){
 const {face,rng,rod,block}=k;
 rod([r,h-.62,s],[r-.19,h+size*3.59,s+.03],.196*size,0x625443,1,7,.115*size);
 block(r,s,.45*size,.44*size);
 function branch(x,y,z,w,n){
   const rim=[];let shift=rng()*tau;
   for(let i=0;i<n;i++){
    const a=shift+tau*i/n,ray=w*(.71+.41*rng())*(k.sprays?.47:1);
    rim.push([x+Math.cos(a)*ray,y+w*(rng()-.5)*(k.sprays?.281:.49),z+Math.sin(a)*ray]);
   }
   const col=[0x4b622f,0x567338,0x36562f,0x74823e,0x758948][rng()*5|0];
   if(k.sprays)for(let i=0;i<(k.lite?3:4);i++){
    const a=shift+i*2.11,scale=w*(k.lite?1.11:1.26);
    const point=(u,v)=>[x+scale*(Math.cos(a)*u+Math.sin(a)*.274*v),y+scale*.853*v,z+scale*(Math.sin(a)*u+Math.cos(a)*.31*v)];
    face(col,[point(-1,-1),point(1,-1),point(1,1),point(-1,1)],4,[.64,.66,1.45,1.38]);
   }
   for(let i=0;i<n;i++){
    const p=rim[i],q=rim[(i+1)%n];
    face(col,[p,q,[x+.38*w,y+w*(k.sprays?.34:.63),z+.21*w]],1,[.71,.79,1.4]);
    face(col,[p,[x-.071*w,y-w*(k.sprays?.19:.46),z],q],1,[.79,.58,.82]);
   }
 }
 for(let i=0;i<6;i++){
  const a=i*2.4+.51,t=(.87+rng())*size;
  const u=r+Math.cos(a)*t,v=s+Math.sin(a)*t,y=h+(4.14+.46*i+rng()*.31)*size;
  rod([r-.19,h+size*(2.68+i*.146),s],[u,y,v],.116*size,0x514539,1,5,.048*size);
  for(let j=0;j<(k.lite?3:5);j++)branch(u+.83*size*Math.sin(a+j*2.14),y+(.51*rng()-.24)*size,v+.73*size*Math.cos(a+j*2.14),(.81+rng()*.83)*size,k.lite?5:7);
 }
}
function lamp(k,r,s){
 const {rod,block,box}=k,h=H(s),dir=Math.sign(r),steel=0x777c78;
 block(r,s,.206,.206);
 rod([r,h+.066,s],[r,h+6.23,s],.083,steel,2,7,.050);
 rod([r,h+.07,s],[r,h+.415,s],.142,CHARCOAL,2,6,.095);
 let last=[r,h+6.23,s];
 for(let i=1;i<=7;i++){
   const a=i*Math.PI/14,q=[r-dir*.81*(1-Math.cos(a)),h+6.23+.81*Math.sin(a),s];
   rod(last,q,.05,steel,2,5);last=q;
 }
 rod(last,[r-1.94*dir,h+6.99,s],.05,steel,2,5);
 box(r-2*dir,h+6.979,s,.527,.127,.245,0x606865,2);
 box(r-2*dir,h+6.897,s,.433,.053,.184,0xeee9cd,2);
}
function corner(k){
 const {box,rod,face,block,sign}=k;
 // Legible district notice at the corner and a small blue street blade.
 let h=H(9.31);
 const r=6.85,s=9.31;
 box(r,h+1.69,s+.092,.116,3.39,.125,0x8f928e,2);block(r,s,.214,.24);
 box(r,h+2.68,s,1.862,1.757,.083,0xe9dfce);
 box(r,h+2.68,s-.048,1.78,1.08,.026,0xa43335);
 sign('TAMAN BUNGA RAYA',r,h+3.37,s-.057,1.72,.29,'#f4eddf','#273839');
 for(const [n,t] of ['AWAS','KAWASAN PERUMAHAN','KURANGKAN LAJU'].entries())sign(t,r,h+3.036-.34*n,s-.069,n?1.71:1.08,.291,'#a43335');
 for(const dx of [-.5,0,.5]){
   const p=(u,v)=>[r+dx+u,h+1.985+v,s-.061];
   face(0xe4b446,[p(-.149,0),p(0,.15),p(.149,0),p(0,-.15)],2);
   box(r+dx,h+1.993,s-.072,.023,.138,.01,CHARCOAL,2);
 }
 box(6.23,h+1.222,11.88,.073,2.56,.073,0x64726e,2);block(6.23,11.88,.143,.142);
 box(6.23,h+2.48,11.88,1.71,.404,.08,0xe3e0ca);
 sign('JALAN MALINJA 2',6.23,h+2.48,11.827,1.645,.35,'#285985');
 // Low-voltage lines are a streetscape cue only; simple arcs, no connections.
 const nodes=[[6.32,16.5],[6.33,42.95],[6.32,71.34],[6.32,96]];
 for(let j=0;j<nodes.length;j++){
  const [u,v]=nodes[j];
  rod([u,H(v)-.228,v],[u,H(v)+6.39,v],.129,0x8c8776,1,7,.096);
  block(u,v,.221,.239);
  if(j===0)continue;
  for(let n=-1;n<=1;n++){
   const [a,b]=nodes[j-1],p=t=>[a+(u-a)*t+n*.211,H(b)+(H(v)-H(b))*t+6.192-.74*Math.sin(Math.PI*t),b+(v-b)*t];
   for(let i=0;i<12;i++)rod(p(i/12),p((i+1)/12),.014,0x343734,1,3);
  }
 }
 for(const [r,s] of [[5.03,14.58],[-5.06,26.59],[5.036,43.06],[-5.02,62.53],[5,82.45]])lamp(k,r,s);
 for(const [r,s,size,h] of [[9.81,8.87,1.112],[-13.68,8.45,1.45],[-6.342,28.76,1.15],[6.32,35.49,1.04],[-6.22,52.84,.99],[6.29,58.65,1.25],[-6.26,71.04,.98],[6.26,85.13,1.2],[-6.24,95.79,1.35],[-3.11,117.4,1.7],[5.88,120.71,1.5],[-11.3,112.7,1.25]])tree(k,r,s,size,h);
 for(const [p,z,sz] of [[-14.27,9.23,1.99],[11.25,9.4,1.21],[-13.55,9.52,1.64],[-8.62,9.17,1.24],[10.5,9.2,.64],[-15.6,10.2,1.09]])addCornerGreen(k,p,z,H(z),sz);
 for(const [u,v] of [[6.24,21.17],[-6.236,39.65],[6.24,51.37],[-6.22,64.39],[6.235,67.6]]){
  const y=H(v)+.157;
  box(u,y+.406,v,.483,.805,.56,0x465f4b);box(u,y+.838,v,.52,.073,.63,0x2e4836);block(u,v,.472,.59);
  for(const dz of [-.195,.195])box(u,y+.035,v+dz,.44,.14,.09,0x262e2b);
  addPots(k,u,v+.553,y,.826);
 }
}
// Distant leafy verge after the playable cutoff, not another occupied lot.
function verge(k){
 const {face,box}=k;
 for(let i=-5;i<=5;i++){
  const r=i*3.14,s=120+2*Math.sin(i*2.561),y=H(108),d=2.31+.55*Math.cos(i*1.247);
  box(r,y-1.8,s,3.21,4.77,1.3,0x485638);
  for(let j=0;j<4;j++){
   const x=r-1.39+j*.88,h=d*(.78+.21*Math.cos(j*2.41+i*1.922)),c=[0x657135,0x556d40,0x6a7e4c][(j+i+6)%3];
   face(c,[[x-1,y-.55,s-1],[x-.615,y+h*.89,s-1.02],[x+.33,y+h,s-1.31],[x+1.26,y+h*.66,s-1.09],[x+1,y-.78,s-1.09]],1,[.59,.94,1.1,1.07,.45]);
   if(k.sprays)face(c,[[x-1.59,y-.44,s-1.88],[x+1.66,y-.14,s-1.81],[x+1.66,y+h+1.47,s-1.57],[x-1.63,y+h+1.37,s-1.89]],4,[.42,.58,1.21,1.47]);
  }
 }
}
function parked(k,r,s,tone,variant){
 const {face,rod,block}=k,side=r>0?1:-1;
 const w=.817+(variant%2)*.058,L=variant===1?2.09:1.9,A=variant===2?1.574:1.412;
 const P=(x,y,z)=>[r+x*side,H(s+z*side)+.082+y,s+z*side];
 const points=[[-L,.113,w*.80],[-L,.749,w*.84],[-L*.76,.869,w],[-L*(variant===1?.435:.66),A,w*.76],[.51,A,w*.76],[1.116,.836,w],[L-.175,.72,w*.94],[L,.591,w*.819],[L,.104,w*.802]];
 const windscreen=0x43606a;
 for(let j=0;j<points.length-1;j++){
  const [z,y,b]=points[j],[Z,Y,B]=points[j+1];
  face([2,4].includes(j)?windscreen:tone,[P(-b,y,z),P(b,y,z),P(B,Y,Z),P(-B,Y,Z)],2,[.85,.85,1,1]);
 }
 for(const dir of [-1,1]){
  for(let j=1;j<points.length-2;j++){
   const [z,y,b]=points[j],[Z,Y,B]=points[j+1];
   const bottom=t=>.18+Math.max(0,Math.abs(t)-1.5)*.13;
   const h=Math.min(y,.805),H=Math.min(Y,.805);
   face(tone,[P(dir*b*.94,bottom(z),z),P(dir*B*.94,bottom(Z),Z),P(dir*Math.max(B,w*.914),H,Z),P(dir*Math.max(b,w*.914),h,z)],2,[.43,.44,.83,.88]);
   if(j>=2&&j<=4)face(windscreen,[P(dir*w*.982,.824,z),P(dir*w*.982,.824,Z),P(dir*B,Y,Z),P(dir*b,y,z)],2,[.43,.61,1.49,1.72]);
  }
  for(const dz of [-L*.647,L*.647]){
   const c=P(dir*(w+.021),.288,dz),d=P(dir*(w-.153),.288,dz);
   rod(c,d,.304,0x232829,2,10);
   const at=(t,r)=>[c[0]+.007*side*dir,c[1]+Math.sin(t)*r,c[2]+Math.cos(t)*r];
   for(let j=0;j<10;j++){
    const a=j*tau/10,b=(j+1)*tau/10;
    face(0x222627,[at(a,.302),at(b,.302),at(b,.172),at(a,.172)],2);
    face(j%2?0x9b9f9e:0x626b6a,[at(a,.172),at(b,.172),at(0,0)],2);
   }
  }
  // Dark window pillars, door seam and small mirror break up the glazing.
  const shoulder=dir*(w*.995);
  const edge=(q,t,z)=>P(q*dir,t,z);
  const rear=points[3][0],front=points[4][0],ap=variant===1?.088:-.072;
  for(const [a,b] of [[rear-.026,-L*.76+.035],[ap,ap],[front+.008,1.099]]){
   const q=a===ap?.044:.057;
   face(a===ap?0x1d292f:tone,[edge(w*.762,A+.002,a-q),edge(w*.762,A+.002,a+q),edge(w*.997,.817,b+q),edge(w*.997,.817,b-q)],2);
  }
  for(const z of [ap,1.064]){
   const sideX=t=>dir*w*(.944+t*.079);
   face(0x293436,[P(sideX(0),.218,z),P(sideX(0),.218,z+.011),P(sideX(1),.801,z+.011),P(sideX(1),.801,z)],2);
  }
  for(const z of [ap-.625,ap+.186]){
   face(0xb8bfbc,[P(shoulder,.699,z),P(shoulder,.699,z+.133),P(shoulder,.737,z+.133),P(shoulder,.737,z)],2);
  }
  const mirror=edge(w+.026,.864,.913);
  k.box(mirror[0],mirror[1],mirror[2],.163,.086,.153,0x30393a,2);
  for(const n of [-1,1]){
    const z=n*(L+.012),q=dir*w*.51;
    face(n>0?0xefe9d3:0xb4392c,[P(q-.19,.445,z),P(q+.19,.445,z),P(q+.178,.558,z),P(q-.178,.565,z)],2);
    const sideLamp=P(q+dir*.136,.506,z+n*.008);
    k.box(sideLamp[0],sideLamp[1],sideLamp[2],.043,.081,.021,n===1?0xe1a348:0xedd8c9,2);
  }
 }
 const panel=(n,y0,y1,t,b,c,offset=.016)=>{
   const z=n*(L+offset);
   face(c,[P(-b,y0,z),P(b,y0,z),P(t,y1,z),P(-t,y1,z)],2);
 };
 // One anonymous shell: no matched model, badges, licence plate or occupants.
 panel(1,.20,.359,.417,.535,0x222e30);
 panel(1,.426,.535,.233,.193,0x202929);
 panel(1,.47,.493,.219,.209,0x8e9592,.019);
 panel(1,.144,.19,.625,.592,0x343b3d);
 panel(-1,.142,.213,.641,.647,0x373c3a);
 panel(-1,.215,.232,.647,.652,0x5f6b6e);
 panel(-1,.615,.631,.633,.635,0x242e2e);
 face(0x343a37,[P(-w,.005,-L),P(w,.005,-L),P(w,.005,L),P(-w,.005,L)],0,.61);
 block(r,s,w*2+.15,L*2+.024);
}
// The fictional, wetter timeline changes only the public verge: overflow
// below kerbs, climbing leaves around the retaining wall and new drain grass.
// Reuse the wet batches; no additional colliders or draw calls are introduced.
function rain(k){
 const {face,rng}=k;
 for(const side of [-1,1])for(const station of [10.42,13.69,16.05,20.39,21.15,27.31,31.54,35.46,42.48,44.81,48.03,55.32,59.67,71.68,77.31]){
   const w=.51+rng()*.72,r=side*4.27;
   const p=(u,v)=>[r+side*u,H(station+v)+.09,station+v];
   face(0x3e5252,[p(.197,-w),p(-.38,-w*.63),p(-.64,.08),p(-.24,w*.76),p(.222,w)],3,[.71,.86,.94,.83,.77]);
   for(let i=0;i<(k.lite?8:13);i++){
    const a=i*2.398,x=side*(4.64-rng()*.22),s=station+.44*(rng()-.5),y=H(s)+.089;
    const dx=.22*Math.cos(a),dz=.16*Math.sin(a),h=.14+rng()*.41,t=.038+rng()*.03;
    face(i%2?0x607640:0x879452,[[x-t,y,s],[x+t,y,s],[x+dx,y+h,s+dz]],3,[.41,.63,1.22]);
   }
 }
 for(const [r,z,top] of [[-6.492,12.49,2.79],[-6.49,15.91,2.8],[-6.473,19.28,2.6],[6.534,14.36,1.77],[6.539,18.64,1.72],[6.53,31.13,1.8]]){
   for(let j=0;j<4;j++){
    const rise=H(z)+top-.15*rng(),d=Math.sign(r);
    const y=i=>rise-i*.146,v=i=>z+(j-2)*.22+Math.sin(j*.94+i*.6)*.09;
    for(let i=0;i<(j%3===1?11:7);i++){
     face(0x586237,[[r,y(i),v(i)-.016],[r,y(i+1),v(i+1)-.016],[r,y(i+1),v(i+1)+.016],[r,y(i),v(i)+.016]],3);
     const a=(i%2?1:-1)*(.13+.084*rng()),x=r-d*.032,u=v(i),h=y(i);
     face((i+j)%3?0x677e38:0x7e9353,[[x,h,u],[x-d*.031,h+.041,u+.69*a],[x-d*.079,h-.14,u+a],[x-d*.043,h-.165,u+.15*a]],3,[.95,1.18,.67,.69]);
    }
   }
 }
}
export function addMalinjaStreet(k){
 asphalt(k);corner(k);verge(k);rain(k);
 const park=[[-3.579,12.73,0xcecfca],[-3.625,17.84,0xaf4c2d],[-3.6,24.1,0x45515b],[3.615,23.52,0x8a2823],[3.64,31.26,0xc5c5bd],[-3.64,34,0xd1ccc4],[-3.56,41.71,0x51636b],[3.61,48.5,0xc9cbc1],[-3.6,52.05,0x3b484e],[3.59,57.81,0xc2bcac],[-3.59,61.6,0xbdc5c8],[3.6,66.64,0x51585a],[-3.59,70,0xbfc0b8],[3.58,74.96,0x41525b],[3.6,84.26,0xd5ccba],[-3.61,85.43,0x65696a]];
 for(const [i,[r,s,c]] of park.entries())parked(k,r,s,c,i%3);
 return park.length;
}
