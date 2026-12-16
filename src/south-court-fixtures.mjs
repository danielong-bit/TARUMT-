// Painted steel goals, backboards, braided nets and support details.
// The half-court hoop is the single west-side one on the July map.
import {deck} from './south-court-skin.mjs';
const {PI,cos,sin}=Math;
const ivory=0xeae9db,signal=0xb53e29,steel=0x9ca49a,ink=0x274650;
export function hoop(w,x,z,s,half=false){
 const {rect,rod,quad,lite,block}=w;
 const rimY=3.04,plane=.47;
 // inward = positive local z. Full courts have opposing boards;
 // the 3×3 version faces east from its single west-side basket.
 const p=(u,h,v)=>half?[x+v,h,z-u]:[x+u,h,z+s*v];
 const b=(u,h,v,width,height,depth,c,k='steel')=>rect(k,...p(u,h,v),
  half?depth:width,height,half?width:depth,c);
 b(0,.146,0,.48,.119,.49,0xa5a199,'ceramic');
 block(x,z,.46,.47,'hoop base');
 b(0,1.89,0,.117,3.69,.117,steel);
 b(0,1.01,.016,.23,1.62,.175,0x264968);
 b(0,1.78,.017,.233,.062,.179,0xadb6bf);
 for(const a of [-1,1]){
  rod('steel',p(0,2.48,0),p(a*.49,rimY-.08,plane-.06),.053,steel);
  rod('steel',p(0,3.65,0),p(a*.47,rimY+.65,plane-.06),.042,steel);
  rod('frame',p(a*.47,rimY+.65,plane-.052),p(a*.47,rimY-.088,plane-.052),.036,steel);
  rod('frame',p(a*.203,.21,.178),p(0,.50,0),.049,steel);
  if(!lite)b(.18*a,.213,.175,.052,.036,.052,0x393d3b,'frame');
 }
 const boardY=rimY+.253;
 quad('glass',p(-.717,boardY-.419,plane),p(-.717,boardY+.419,plane),p(.717,boardY+.419,plane),p(.717,boardY-.419,plane),0xc5e1e6);
 for(const a of [-1,1]){
  b(a*.718,boardY,plane,.033,.862,.049,signal);
  b(0,boardY+a*.422,plane,1.467,.035,.049,signal);
  b(a*.23,rimY+.16,plane+.021,.026,.332,.025,signal,'frame');
  b(0,rimY+.16+a*.155,plane+.021,.488,.025,.025,signal,'frame');
 }
 b(0,rimY-.057,plane+.075,.18,.115,.125,signal);
 const cords=lite?8:12,segments=2*cords;
 const circle=(i,h,r)=>p(cos(i*PI*2)*r,h,plane+.325+sin(i*PI*2)*r);
 for(let i=0;i<segments;i++){
  const l=i/segments,r=(i+1)/segments;
  rod('frame',circle(l,rimY,.226),circle(r,rimY,.226),.027,0xdf5129);
  if(i%2)continue;
  for(const d of [-1,1]){
   const a=l+d*.064;
   rod('frame',circle(l,rimY-.009,.223),circle(a,rimY-.21,.144),.010,ivory);
   if(!lite)rod('frame',circle(a,rimY-.21,.144),circle(l+d*.10,rimY-.385,.116),.009,ivory);
  }
  rod('frame',circle(l,rimY-.211,.144),circle(l+1/cords,rimY-.211,.144),.010,0xd5d4bf);
 }
}

export function volleySet(w,x,z,side){
 const {rect,rod,quad,block,lite}=w,span=4.09;
 for(const dir of [-1,1]){
  const px=x+dir*span;
  rect('steel',px,1.34,z,.076,2.63,.076,ivory);
  rect('steel',px,.854,z,.164,1.525,.16,0xe4e2d8);
  rect('steel',px,.128,z,.254,.071,.24,0x727d7f);
  for(const y of [.275,1.49,2.34])rect('frame',px,y,z,.172,.042,.17,0x8e9ba0);
  block(px,z,.227,.227,'volleyball stanchion');
  for(let j=0;j<8;j++)rect('frame',px-dir*.36,2.43+j*.085,z,.017,.085,.017,j%2?ivory:0xd63227);
  rect('frame',px+dir*.076,1.68,z,.077,.102,.067,ink);
 }
 // The net itself stops the walking capsule. Leave two passing aisles.
 block(x,z,span*2,.063,'net');
 for(const time of ['present','after']){
  const n=lite?10:18;
  const curve=t=>[x+(t*2-1)*span,2.435-(time==='present'?.042:.28)*4*t*(1-t),
    z+(time==='present'?.028:.103)*sin(t*2*PI)];
  const down=(p,j)=>p.map((v,k)=>k===1?v-j:v);
  for(let j=0;j<n;j++){
   const l=j/n,r=(j+1)/n,a=curve(l),b=curve(r);
   quad('mesh',down(a,.906),a,b,down(b,.906),time==='present'?0x30393d:0x54483f,1,1,1,time,
    [l*82,0,l*82,9,r*82,9,r*82,0]);
   rod('frame',a,b,time==='present'?.058:.048,time==='present'?ivory:0x86806c,time);
   rod('frame',down(a,.914),down(b,.914),.028,0xd9dbd2,time);
  }
  for(const t of [0,1])rod('frame',curve(t),down(curve(t),.914),.042,ivory,time);
 }
 const q=x+side*span,forest=0x244d42;
 // Open A-frame referee step, as in the KL renovation report, not a tower.
 for(const a of [-1,1]){
  const u=q+a*.19;
  rod('steel',[u,.098,z+.185],[u,2.13,z+.305],.046,forest);
  rod('steel',[u,.098,z+1.17],[u,2.13,z+.41],.046,forest);
  rod('frame',[u,1.1,z+.24],[u,1.1,z+.81],.033,forest);
 }
 for(let j=1;j<=6;j++)rect('frame',q,.08+j*.256,z+1.17-j*.094,.40,.045,.064,forest);
 rect('steel',q,1.59,z+.409,.49,.054,.46,0x50735f);
 rect('frame',q,2.11,z+.35,.446,.056,.109,forest);
 block(q,z+.682,.47,1.04,'referee steps');
}

export function stormScatter(w,x,z,width,depth,seed){
 // Sparse time-shifted windrow collected under each opening. Keep changes
 // low and non-solid: the same passage works before and after the rain.
 const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(const side of [-1,1]){
  for(let i=0;i<(w.lite?11:33);i++){
   const cx=x+side*width*(.44-.105*rng()),cz=z+depth*(rng()-.5)*.94;
   const t=rng()*PI,size=.038+.094*rng();
   const V=(a,b,y=0)=>[cx+size*(cos(t)*a+sin(t)*b),deck+.013+y,cz+size*(sin(t)*a-cos(t)*b)];
   w.quad('decay',V(-.95,0),V(-.08,.43,.014),V(.91,.07,.004),V(.06,-.37,.002),
    [0x7b7134,0x655030,0x594827,0x877a3e,0x847257][i%5],1,1,1,'after');
  }
  for(let i=0;i<(w.lite?2:5);i++){
   const cx=x+side*width*(.39-.054*rng()),cz=z+depth*(rng()-.5)*.74;
   const y=deck+.003+i*.0007,sx=.16+rng()*.43,sz=.43+rng()*.78;
   const angle=rng()-.5;
   const v=(u,f)=>[cx+sx*(u+angle*f),y,cz+sz*f];
   w.quad('puddle',v(-.97,-.28),v(-.59,.83),v(.89,.18),v(.69,-.64),0x4d615b,1,1,1,'after');
  }
 }
}
