// Interpretive Malaysian terrace exteriors. Never place an interactive door,
// interior room, home number or readable private details in these shells.
import {malinjaRise} from './malinja-profile.mjs';
const pi=Math.PI;
const cream=0xe1dbca,porcelain=0xe7dfd0,zinc=0x919494,rail=0x485453,glass=0x344847,shadow=0x3a4141;
const plaster=[0xe1dac5,0xe0e0d4,0xc3ceb6,0xd6bca7,0xd9d3bd,0xd6dce3,0xe2cbb5,0xd4d2be];
const tile=[0x864336,0x704d43,0x635753,0xaf5344,0x6e5651,0x775042,0x8b5543];
const shade=[0x3f746e,0x9c4a40,0x757c80,0xb3a88e,0x456272,0x829088,0x82605a,0xa3b5b0];
export const HOME_PITCH=6.07,HOME_START=10.45,HOME_COUNT=15;
export const HOME_STEPS=[1.65,1.36,.95,.52,.20];
export const terracePad=(side,i)=>.19+malinjaRise(HOME_START+(i+1)*HOME_PITCH)+(side<0?(HOME_STEPS[i]??0):0);

function flowerpot(k,r,s,h,scale=1){
 const {rod,face,rng}=k,w=.157*scale;
 rod([r,h,s],[r,h+.289*scale,s],w*.7,0xa35d40,1,6,w);
 for(let j=0;j<(k.lite?5:9);j++){
  const a=j*2.399,rise=(.44+rng()*.35)*scale,length=(.2+rng()*.15)*scale;
  const c=Math.cos(a),d=Math.sin(a),dx=c*length,dz=d*length;
  face([0x637139,0x72894a,0x4b6936][j%3],[[r,h+.191*scale,s],[r+dx*.52-d*.082,h+rise,s+dz*.52+c*.082],[r+dx,h+rise-.08,s+dz],[r+dx*.52+d*.08,h+rise,s+dz*.52-c*.08]],1,[.45,.97,1.24,.94]);
 }
}
function retaining(k,s,pad,start){
 const {box,face,rod,rng}=k;
 const wall=-6.58,base=malinjaRise(s-HOME_PITCH/2),a=s-HOME_PITCH/2;
 box(wall-.16,(pad+base-.11)*.5,s,.31,pad-base+.11,HOME_PITCH-.005,0x746f65);
 const tiers=Math.max(2,Math.round((pad-base)/.234));
 const depth=(pad-base)/tiers;
 for(let j=0;j<tiers;j++){
  const count=14+(j%2),h=base+depth*j;
  for(let n=0;n<count;n++){
   const z=a+n*HOME_PITCH/count+.007,w=HOME_PITCH/count-.016;
   const q=wall+.009+rng()*.018;
   face([0xb9ab92,0xbeae94,0x9f947f,0xd6c7ad,0xadab95,0xc7b89e][Math.floor(rng()*6)],[
    [q,h+.03,z],[q,h+.01,z+w*.72],[q,h+.08,z+w],[q,h+depth-.045,z+w*.96],[q,h+depth-.011,z+w*.25],[q,h+depth*.78,z+.015]
   ],1,.87+rng()*.16);
  }
 }
 box(wall-.16,pad+.032,s,.39,.095,HOME_PITCH-.006,0xb1a696);
 for(const y of [.22,.55,.82])box(wall-.12,pad+y,s,.055,.055,HOME_PITCH-.002,0x42717e,2);
 for(let i=0;i<4;i++)box(wall-.1,pad+.42,a+.15+i*1.53,.065,.866,.065,0x557f86,2);
 if(start){
  // Stone mitre at the upper ground's return. The site wall recedes to the
  // next road, it is not the front of an invented second basement floor.
  box(-10.21,pad*.5,a-.015,7.23,pad,.19,0x837969);
  for(let j=0;j<7;j++)for(let i=0;i<14;i++){
   const r=-6.64-i*.51-(j%2)*.12,h=j*(pad-.02)/7;
   face([0xafa086,0xd5c7ac,0xa79f83,0xccc3b3][(i+j*3)%4],[[r,h+.01,a-.115],[r-.462,h+.02,a-.115],[r-.498,h+.155,a-.117],[r-.21,h+.25,a-.117],[r-.02,h+.21,a-.115]],1,.77+rng()*.28);
  }
 }
 if(!k.lite)for(let i=0;i<4;i++)flowerpot(k,wall-.54,s-2.2+i*1.34,pad+.01,.67+rng()*.41);
}
function home(k,side,i){
 const s=HOME_START+(i+.5)*HOME_PITCH,h=terracePad(side,i),wide=HOME_PITCH;
 const {box,face,block}=k,key=i*7+(side===1?2:0),high=side===1?[2,3,7,8,12].includes(i):[6,8,10,11].includes(i);
 const off=i===0?0:(i%3===2?.23:0),front=11.7+off,back=20.7,x=(front+back)/2;
 const top=high?6.43:3.44,roof=tile[(i+Number(side>0)*2)%7],color=plaster[key%8],soffit=shade[(5*key+3)%8];
 const raised=side<0&&i<5,detail=i<11&&!k.lite;
 const b=(r,y,z,w,t,d,c,m=1,g=1)=>box(side*r,h+y,s+z,w,t,d,c,m,g);
 const p=(r,y,z)=>[side*r,h+y,s+z];
 const plane=(c,coords,g=1,m=1)=>face(c,coords.map(q=>p(...q)),m,g);
 // A single closed occupied volume includes the fenced front yard as well
 // as building fabric. Cars and trees are separate, public-side contacts.
 block(side*13.87,s,14.74,wide+.002);
 b(raised?14.105:13.97,(-h-1.25)/2,0,raised?14.67:14.94,h+1.25,wide-.006,0x998f80);
 b(9.175,.018,0,5.30,.057,wide-.008,0xb5aea1);
 b(x,top*.5,0,back-front,top,wide-.012,color);
 b(x,top-.09,0,back-front+.37,.24,wide-.012,cream);
 // Two real pitches, shared longitudinal ridge, shadowed fascia and exposed
 // triangular party wall. Small alterations suggest individually renewed tiles.
 for(const [r,y] of [[front-.61,top-.05],[back+.43,top-.02]]){
   const z=wide*.5-.003,peak=top+1.28;
   plane(roof,[[r,y,-z],[x,peak,-z],[x,peak,z],[r,y,z]],r<x?1:.81);
   for(const a of [-z,z])plane(color,[[r,y,a],[x,peak,a],[x,y,a]],.93);
   b(r,y-.056,0,.125,.164,wide-.014,0x664e44);
   if(detail){
    for(let j=1;j<=9;j++){
     const v=j/10,w=r+(x-r)*v,y0=y+(peak-y)*v;
     plane(roof,[[w,y0+.016,-z],[w+.086*Math.sign(x-r),y0+.041,-z],[w+.086*Math.sign(x-r),y0+.041,z],[w,y0+.016,z]],j%3===0?.72:.83);
    }
   }
 }
 b(x,top+1.29,0,.185,.123,wide-.01,roof);
 b(front-.64,top-.21,0,.135,.147,wide-.031,0x555858);
 b(front-.11,top*.46,-2.85,.108,top*.91,.108,zinc,2);
 b(front-.33,top-.334,-2.85,.56,.084,.096,zinc,2);
 // Street-facing ground transoms, solid door, sill, narrow ventilation band.
 b(front-.024,1.25,-1.42,.064,2.36,1.13,i%2?0x5c5040:0x503e32);
 b(front-.067,1.44,1.07,.086,1.36,2.77,glass,2);
 b(front-.156,.743,1.07,.235,.114,3.0,cream);
 b(front-.15,2.71,.02,.131,.217,wide-.34,0x625f55);
 for(let j=0;j<(detail?12:4);j++){
  const z=-.29+j*2.72/(detail?11:3);
  b(front-.121,1.434,z,.035,1.367,.034,detail?0x9ca5a3:0x75827e,2);
 }
 if(high){
   for(const j of [-1,1]){
    const z=j*1.36;
    b(front-.061,4.685,z,.155,1.55,2.12,glass,2);
    b(front-.18,3.856,z,.355,.127,2.35,cream);
    for(const q of [-.95,0,.95])b(front-.16,4.68,z+q,.069,1.55,.079,porcelain,2);
    b(front-.144,5.26,z,.081,.062,2.11,cream);
   }
   if(i%3!==1){
    b(front-.331,5.46,2.14,.56,.525,.79,0xb4b2a9);
    b(front-.622,5.46,2.14,.03,.399,.55,0x697474,2);
    if(detail)for(let j=-2;j<3;j++)b(front-.649,5.46+j*.072,2.14,.043,.026,.532,0xb2b9b3,2);
   }
 }
 // Rain awnings vary between red tiled strips, dull zinc and green sheets.
 const tip=i%5===4?8.17:6.82,lo=2.49+(i%3)*.058,hi=3.045+(i%2)*.045;
 const cover=i%4===0?roof:soffit;
 plane(cover,[[front+.02,hi,-2.987],[tip,lo,-2.987],[tip,lo,2.987],[front+.02,hi,2.987]]);
 b(tip,lo-.081,0,.112,.178,5.976,cover);
 for(const z of [-2.79,2.79]){
   b(tip+.13,lo*.495,z,.117,lo,.119,0x6b756f,2);
   b(9.26,.597,z,5.17,1.16,.123,i%3===0?0x9e6751:color);
   k.rod(p(tip+.095,lo-.13,z),p(front,hi-.12,z),.064,0x70776e,2,4);
 }
 if(detail)for(let j=0;j<=14;j++){
  const z=-2.91+j*.416;
  plane(cover,[[front,hi+.025,z],[tip,lo+.025,z],[tip,lo+.025,z+.046],[front,hi+.025,z+.046]],.75);
 }
 if(raised)retaining(k,s,h,i===0);
 else{
   // The thin public grille stays visually porous; its yard is not enterable.
   const grille=i%4===1?0x777f76:i%3?0x3d4a4a:0x5b5149;
   for(const z of [-2.78,2.78]){
     b(6.69,.805,z,.272,1.664,.285,color);
     b(6.69,1.685,z,.314,.084,.332,cream);
   }
   for(const y of [.18,1.29,1.466])b(6.69,y,0,.074,.066,5.43,grille,2);
   if(i%3===2)b(6.68,.425,0,.091,.544,5.24,grille,2);
   const bars=detail?26:13;
   for(let j=0;j<=bars;j++){
    const z=-2.58+j*5.16/bars;
    plane(grille,[[6.637,.151,z],[6.637,1.508,z],[6.637,1.508,z+.044],[6.637,.151,z+.044]],1,2);
   }
   b(6.64,.81,0,.105,1.423,.088,grille,2);
   if(detail&&i%2)flowerpot(k,side*7.16,s-2.13,h+.045,1.18);
 }
 if(i===0||i===HOME_COUNT-1){
  // The views from Gate 2 show side walls, not a repeated run of front shutters.
  const sign=i===0?-1:1,z=sign*(wide*.5+.005);
  b(15.77,1.704,z,.831,3.37,.16,0x9b4939);
  for(const r of [13.63,18.43]){
   b(r,1.642,z,2.49,1.302,.097,glass,2);
   b(r,2.489,z+sign*.222,2.85,.145,.61,roof);
   for(let j=-4;j<=4;j++)b(r+j*.263,1.642,z+sign*.062,.031,1.36,.041,zinc,2);
  }
  b(13.655,.24,z+sign*.22,14.07,.504,.154,side===1?0x516142:0x97836a);
  for(let j=0;j<=12;j++)b(6.97+j*1.085,.977,z+sign*.225,.048,1.59,.051,zinc,2);
  for(let j=0;j<6;j++)b(13.655,.535+j*.218,z+sign*.225,14.07,.022,.029,zinc,2);
 }
}
export function addTerraces(k){
 for(const side of [-1,1])for(let i=0;i<HOME_COUNT;i++)home(k,side,i);
 return HOME_COUNT*2;
}
export function addCornerGreen(k,r,s,h,size=1){
 const {rng,rod,face}=k;
 // Bird's nest ferns and a few banana-like paddle leaves, bent to shed rain.
 for(let j=0;j<10;j++){
  const a=j*2.398,c=Math.cos(a),d=Math.sin(a),len=(.36+rng()*.76)*size,up=(.72+rng()*.72)*size;
  const p=(w,y,t)=>[r+c*w-d*t,h+y,s+d*w+c*t];
  const mid=p(len*.7,up,.0),end=p(len,up*.71,0),stem=p(0,0,0);
  rod(stem,mid,.014*size,0x5c7338,1,3);
  for(const side of [-1,1]){
    const w=side*size*.152,q=p(len*.64,up*.95,w);
    face(0x5a7639,[stem,p(len*.35,up*.66,w*.9),q,mid],1,[.6,.85,1.1,.88]);
    face(j%3?0x789c45:0x526d32,[mid,q,end],1,[.94,1.07,1.2]);
  }
 }
}
export function addPots(k,r,s,h,scale){flowerpot(k,r,s,h,scale)}
