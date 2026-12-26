import { drop, flight, ramp } from "./front-pocket.mjs";
import { campusProfile } from "../campus-height.mjs";
import { top, tile } from "./placement.mjs";

const white=0xf6f5ed, metal=0xbac6c9, dark=0x293842, blue=0x123e78, east=Math.PI/2;

// The arcade and LED remain open below the clerestory. Use the hall's own
// material batches so the shop fronts fade with the rest of Block L.
function upper(k){
 const {box,bar,artFace,panel}=k;
 const x=-46.3;
 // Carry the upper storey down to the perimeter beams, outside the roof ridges.
 for(const z of [-16.84,-12.36,-7.66,-2.32,1.28,4.82]){
  box(-46.51,4.395,z,.26,1.21,.26,white,"coat");
 }
 // Set the low perimeter beam and its cladding behind the LED corner.
 // The higher brickwork still overhangs the shop as before.
 const south = 10.85, north = -19.7;
 box(-46.29,4.57,(north+south)/2,.16,.86,south-north,white,"coat");
 box(-56.71,4.57,-4.1,.16,.86,31.2,white,"coat");
 box(-51.55,4.75,south-.05,10.1,.5,.1,white,"coat");
 for(const z of [-18,-12,-6,0,6,11])box(-46.25,7.91,z,.15,.5,.16,white,"metal");
 box(-51.55,5.09,-4.1,10.5,.18,31.2,white,"coat");
 // Photo 1 left/east facade: red-brown horizontal brick band + cream upper storey + white grid clerestory.
 box(-51.55,5.52,-4.1,10.5,.68,31.2,0xb86d4c,"clay");
 box(-51.55,6.76,-4.1,10.5,1.8,31.2,0xf2efe4,"coat");
 // Pale grey/olive corrugated cladding strip above the right terrace green awning (2cm proud of beam).
 panel([[-46.19,4.16,-4.8],[-46.19,4.16,south],[-46.19,4.96,south],[-46.19,4.96,-4.8]],0xb4bba8,"rib",[0,0,10,1]);
 for(let i=0;i<10;i++){
  const z=-18.14+3.12*i;
  box(x+.04,6.44,z,.08,1.17,2.78,dark,"metal");
  for(const off of [-.69,0,.69])box(x+.1,6.44,z+off,.04,1.17,.048,0xf5f4ec,"metal");
  box(x+.11,6.44,z,.035,.045,2.78,0xf5f4ec,"metal");
  if(!k.lite)for(const dy of [-.34,.34])box(x+.11,6.44+dy,z,.03,.032,2.78,0xf5f4ec,"metal");
  box(x+.15,5.82,z,.28,.1,2.91,white,"coat");
  if(i%2===0)box(x+.085,6.42,z-1.49,.17,2.48,.14,white,"coat");
 }
 // Photo 1 right upper wall: compact row of split AC condenser units flush on the upper white band.
 for(const az of [0.05,1.4,2.75,4.1,5.45]){
  box(x+.39,7.38,az,.34,.5,.68,0xe6e7e2,"metal");
  box(x+.565,7.38,az-.1,.02,.34,.34,0x2a3136,"metal");
  for(const dz of [-.24,.24])box(x+.24,7.11,az+dz,.34,.04,.04,0x6e7578,"metal");
  if(!k.lite)for(const dy of [-.29,-.25])box(x+.31,7.38+dy,az,.24,.03,.58,0x8a9194,"metal");
 }
 box(x+.1,7.6,-11.9,.2,.96,15.6,white,"coat");
 artFace("estates",x+.226,7.59,-11.9,12.8,.84,east);
 box(x+.11,7.42,3.7,.22,.62,15.6,white,"coat");
 for(const side of [-1,1]){
  const edge=-51.55+side*6.52;
  panel([[edge,8.25,-20.72],[edge,8.25,12.5],[-51.55,9.17,12.5],[-51.55,9.17,-20.72]],white,"rib",[0,0,24,1]);
  box(edge,8.16,-4.11,.095,.18,33.22,white,"metal");
  for(let i=0;i<=10;i++){
   const z=-19.7+i*3.12;
   bar([edge,8.18,z],[-51.55,9.1,z],.11,white);
   bar([edge,8.14,z],[-51.55,8.14,z],.09,white);
   for(let j=0;j<6;j++){
    const point=n=>[edge-side*n*6.52/6,8.14+(n%2?n*.15:0),z];
    bar(point(j),point(j+1),.055,white);
   }
  }
 }
 for(const z of [-19.7,11.5]){
  box(-51.55,6.45,z+Math.sign(z)*.05,9.84,1.17,.1,dark,"metal");
  for(let n=-4;n<=4;n++)box(-51.55+n,6.45,z+Math.sign(z)*.13,.059,1.17,.06,metal,"metal");
 }
 for(const z of [11.21,14,17,19.45])box(-40.72,4.57,z,.053,.95,.054,white,"metal");
 box(-40.72,3.77,15.3,.12,.52,8.74,blue,"metal");
 artFace("yes", -40.637,3.77,15.3,8.65,.48,east);
 // Clean shopfront trim band without floating yellow slab.
 box(-40.69,3.47,15.3,.14,.065,8.78,0xe6be2e,"metal");
 box(-40.69,4.07,15.3,.14,.065,8.78,0xe6ebe6,"metal");
}

function kapcai(k,z,col){
 const {box,piece,bar,solid}=k, yaw=.58, x=-41.57;
 const at=(u,y,v=0)=>[x+u*Math.sin(yaw)+v*Math.cos(yaw),drop+y,z+u*Math.cos(yaw)-v*Math.sin(yaw)];
 for(const u of [-.57,.57]){
  piece("drum",...at(u,.285),.57,.117,.57,0x202327,"metal",yaw,0,east);
  piece("drum",...at(u,.285),.39,.13,.39,metal,"metal",yaw,0,east);
  piece("drum",...at(u,.285),.28,.14,.28,dark,"metal",yaw,0,east);
 }
 bar(at(-.57,.29),at(.28,.47),.084,dark);
 bar(at(.57,.285),at(.35,1.05),.072,metal);
 box(...at(-.2,.585),.32,.19,.81,col,"poly",yaw);
 box(...at(-.29,.744),.36,.125,.78,0x20232b,"poly",yaw);
 box(...at(.36,.728),.35,.44,.22,col,"poly",yaw,-.22);
 box(...at(.4,.937),.25,.14,.14,white,"poly",yaw);
 box(...at(.34,1.04),.65,.045,.05,dark,"metal",yaw);
 solid(x,z,.62,1.74,yaw);
}

function terrace(k){
 const {box,bar,horizontal,solid,support,panel}=k;
 const edge=-42.4;
 for(const [a,b] of [[-12.52,flight.north-.06],[flight.south+.06,ramp.north-.06]]){
  const len=b-a,mid=(a+b)/2,n=Math.ceil(len/1.52);
  box(-41.595,drop-.62,mid,1.61,1.22,len,0xd7c7b5,"coat");
  horizontal(edge,-40.79,a,b,drop,0xffe6c2,"ceramic",2.2);
  support("estates-"+(a< -5?"parking":"seats"),edge,-40.79,a,b,drop);
  if(a < -5){
   // Return the rail around the recessed north corner.
   for(const h of [.16,1.01])box(-41.595,drop+h,a,1.61,.06,.06,metal,"metal");
   box(-40.8,drop+.5,a,.06,1,.06,metal,"metal");
   solid(-41.595,a,1.61,.08);
   box(-40.8,drop/2,-12.985,.15,drop,.93,white,"coat");
   solid(-40.8,-12.985,.15,.93);
  }
  for(let i=0;i<n*2;i++){
   const z=a+(i+.5)*len/(n*2);
   panel([[-41.54,drop+.016,z-.29],[-41.83,drop+.016,z],[-41.54,drop+.016,z+.29],[-41.25,drop+.016,z]],0xb36445,"ceramic");
   box(-40.13,drop+.026,z,.14,.052,len/(2*n)-.01,i%2?0xf5f5ef:0x1d2226,"coat");
  }
  box(-40.36,drop+.004,mid,.22,.008,len,0x1d2226,"metal");
  for(let i=0;i<len/.12-1;i++)box(-40.36,drop+.011,a+.06+i*.12,.22,.006,.038,0x616769,"metal");
  // Photo 1 right terrace: flat green corrugated awning overhead (clear >= 2.48m).
  panel([[-42.44,drop+2.68,a],[-42.44,drop+2.68,b],[-40.82,drop+2.48,b],[-40.82,drop+2.48,a]],0x2e7d47,"rib",[a/1.4,0,b/1.4,1]);
  box(-40.82,drop+2.43,mid,.06,.11,len,0x1f5633,"metal");
  for(const h of [.16,1.01])box(edge,drop+h,mid,.06,.06,len,metal,"metal");
  solid(edge,mid,.1,len);
  const ivyCols=[0x2f6b2c,0x468837,0x5ea142,0x255223];
  for(let i=0;i<=n;i++){
   const z=a+i*len/n;
   box(edge,drop+1.24,z,.061,2.48,.061,0x26312a,"metal");
   if(i<n){
    const zm=z+.5*len/n, bw=len/n-.12;
    if(i%3===1){
     // Recessed louvered service door with frame, slats, and handle (no flat black void).
     box(edge-.02,drop+1.22,zm,.04,2.38,bw,0x2b3630,"metal");
     for(let s=0;s<6;s++)box(edge+.006,drop+.48+s*.28,zm,.025,.08,bw-.18,0x44524a,"metal");
     box(edge+.025,drop+1.06,zm+bw*.34,.03,.16,.03,0xd2c4a6,"metal");
     k.set("present"),box(edge+.03,drop+2.36,zm,.05,.045,.26,0xfff2cc,"lamp"),k.set("shell");
    } else {
     // Lush botanical climbing-ivy trellis panel using procedural ivyWall texture.
     box(edge+.01,drop+1.26,zm,.03,2.32,bw+.02,0x223823,"coat");
     k.artFace("ivyWall",edge+.038,drop+1.26,zm,bw+.02,2.32,east,"poster");
    }
   }
  }
 }
 for(const [i,c] of [blue,0xa52f24,0x434951,0x146c71].entries())kapcai(k,-11.55+1.56*i,c);
 // Photo 1 right terrace: warm timber benches under trees.
 for(const z of [-1.4,1.4,3.42]){
  for(const ox of [-.14,0,.14])box(-42+ox,drop+.45,z,.11,.055,1.62,0x8e5e38,"coat");
  for(const dz of [-.59,.59])box(-42,drop+.21,z+dz,.38,.42,.09,0x2a3136,"metal");
  for(const oz of [-.59,.59])box(-42-.2,drop+.6,z+oz,.055,.32,.07,0x2a3136,"metal");
  box(-42.21,drop+.72,z,.052,.22,1.62,0x7d502d,"coat");
  solid(-42,z,.48,1.62);
 }
 // Photo 1 right terrace: iconic red postal/drop box on pedestal base.
 box(-42,drop+.06,5.37,.48,.12,.48,0x363b40,"metal");
 box(-42,drop+.24,5.37,.32,.26,.32,0x9e1d20,"metal");
 box(-42,drop+.62,5.37,.47,.52,.47,0xc8282b,"metal");
 box(-42,drop+.91,5.37,.52,.07,.52,0xd63235,"metal");
 box(-41.76,drop+.7,5.37,.02,.08,.28,0x1e2226,"metal");
 box(-41.76,drop+.52,5.37,.015,.16,.24,0xf0ede6,"coat");
 solid(-42,5.37,.51,.51);
}

function island(k){
 const {box,solid,artFace,panel,bar,piece}=k;
 const y=(x,z)=>campusProfile(x,z)-top-tile;
 const pts=[[-48.9,21],[-45.7,21],[-46.1,26.4]];
 panel(pts.map(([x,z])=>[x,y(x,z)+.17,z]),0x789445);
 for(let i=0;i<3;i++){
  const [x,z]=pts[i],[u,v]=pts[(i+1)%3], n=Math.ceil(Math.hypot(x-u,z-v)/.65);
  const edge=t=>[x+(u-x)*t,y(x+(u-x)*t,z+(v-z)*t)+.13,z+(v-z)*t];
  for(let j=0;j<n;j++)bar(edge(j/n),edge((j+1)/n),.15,j%2?white:dark,"coat");
 }
 for(const x of [-47.95,-46.12]){
  const base=y(x,24.42)-.13;
  box(x,(1.36+base)/2,24.42,.073,1.36-base,.073,dark,"metal");
 }
 box(-47.035,1.73,24.42,2.26,.74,.09,blue,"metal");
 artFace("directions",-47.035,1.73,24.49,2.19,.69);
 solid(-47.035,24.42,2.26,.12);
 for(const [x,z] of [[-47.08,22.53],[-50.9,21.76]]){
  const base=y(x,z)+.44;
  box(x,base-.39,z,1.32,.78,1.32,white,"clay");
  box(x,base+.025,z,1.39,.05,1.39,0xad5940,"coat");
  box(x,base+.062,z,1.13,.024,1.13,0x564532);
  solid(x,z,1.39,1.39);
  piece("stem",x,base+1.6,z,.19,3.2,.19,0x684f39);
  for(let j=0;j<9;j++){
   const a=j*2.4, u=x+Math.sin(a)*.86,v=z+Math.cos(a)*.86,h=base+4.34+j*.19;
   bar([x,base+2.18,z],[u,h,v],.08,0x684f39);
   const leaf=[0x3b5f31,0x58783c,0x688649][j%3];
   piece("crown",u,h,v,1.92,1.53,1.91,leaf,"paint",a,.22,.34);
   for(let i=0;i<(k.lite?8:32);i++){
    const angle=i*2.4+a,dx=Math.sin(angle),dz=Math.cos(angle),dy=Math.sin(i*3.93)*.56;
    const p=(r,t,b)=>[u+r*dx+t*dz,h+dy+b,v+r*dz-t*dx];
    panel([p(.4,0,0),p(.88,.23,.17),p(1.19,0,-.09),p(.92,-.21,.08)],leaf,"paint",undefined,[.65,1.15,1.28,.92]);
   }
  }
 }
 const cx=-44.65;
 for(let i=0;i<12;i++){
  const point=(n,z)=>[cx-1.17*Math.cos(n*Math.PI/12),3.05+.53*Math.sin(n*Math.PI/12),z];
  panel([point(i,20),point(i,26),point(i+1,26),point(i+1,20)],0xb7bec0,"rib",[0,0,5,1]);
  for(const z of [20.45,23,25.8])bar(point(i,z),point(i+1,z),.052,metal);
 }
 for(const x of [cx-1.12,cx+1.12])for(const z of [20.65,23,25.8]){
  const base=y(x,z)-.12;
  box(x,(3.05+base)/2,z,.082,3.05-base,.082,white,"metal");
  solid(x,z,.09,.09);
 }
}
export function exterior(k){
 k.set("shell");
 upper(k);
 if(k.a.highRelief){terrace(k);island(k);}
}
