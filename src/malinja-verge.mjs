import {frame} from './campus-packs/campus-road-geometry.mjs';
import {streetPoint} from './campus-packs/campus-road-plan.mjs';

// Continue beyond the end of the narrow Gate 2 spur onto the wider two-way
// stretch. Keep the Taman Bunga Raya side junction open behind the player.
export const avenueYaw=.559+Math.atan(.045);
const street=(s,t)=>streetPoint(s,t);
const roadAngle=(A,B)=>Math.atan2(A[1]-B[1],B[0]-A[0]);
const palette=[0xd6c7a9,0xe6ddcc,0xcab395,0xb4b3a5,0xd5c1aa];
const brick=[0xa16149,0x765246,0x805144,0x67473a,0x895847];
const light=0xe6e2d6,green=0x314746,frameGrey=0x535b57;
function bay(w,f,y,n,width,depth,height,low){
 const mid=-depth*.5;
 const box=(u,v,h,du,dv,dh,c,m=1)=>w.box(f,u,v,y+h,du,dv,dh,c,m);
 const pane=(u,h,b,dy)=>{
  box(u,mid-.054,h,b,.09,dy,frameGrey);
  box(u,mid-.109,h,b-.105,.034,dy-.082,green,2);
  box(u,mid-.171,h-dy*.5,b+.24,.305,.09,light);
  for(let i=0;i<=5;i++)box(u+(i/5-.5)*b,mid-.151,h,i%5?.019:.049,.028,dy,0x909381);
  for(const i of [-.3,.19])box(u,mid-.156,h+i*dy,b,.028,.027,0xa5a99f);
 };
 const crest=(u,h,v)=>{const [x,z]=f(u,v);return [x,y+h,z]};
 if(!low){
  box(0,0,height*.5-.2,width,depth,height+.4,palette[n%5]);
  // Corrugated pitched eaves, water channels and a shallow metal awning.
  for(const k of [-1,1]){
   const a=width*.5+.021,v=-k*(depth*.5+.34);
   w.face([crest(-a,height+.92,0),crest(a,height+.92,0),crest(a,height,v),crest(-a,height,v)],brick[n%5],1);
   box(0,v,height-.038,width+.08,.089,.13,0x83766a);
   const m=width*.5*k;
   w.face([crest(m,height+.92,0),crest(m,height,mid),crest(m,height,-mid)],palette[n%5],1);
  }
  box(0,0,height+.919,width+.04,.17,.116,brick[n%5]);
  for(let i=1;i<8;i++){
   const t=i/8;
   box(0,(mid-.34)*t,height+.92*(1-t),width,.06,.044,0x58483f);
  }
  const a=width*.48;
  w.face([crest(-a,2.84,mid),crest(a,2.84,mid),crest(a,2.445,mid-1.22),crest(-a,2.445,mid-1.22)],n%2?0x766956:0x7b8888,1);
  box(0,mid-1.22,2.43,width*.96,.063,.098,light);
  box(-a,mid-.097,1.24,.093,.114,2.59,light);
  box(-a*.44,mid-.037,1.17,.878,.092,2.28,0x634636);
  pane(a*.46,1.53,1.63,1.25);
  if(height>4.2){
   for(const k of [-1,1])pane(k*a*.47,height-1.19,1.83,1.71);
   box(0,mid-.18,2.996,width+.075,.414,.16,light);
  }
 }else{
  // Existing downhill homes use a rotated footprint. Place their window
  // bars and shutters in facade space so that every pane sits on its wall.
  pane(-.89,2.34,1.28,1.26);pane(.83,2.34,1.37,1.26);
  box(0,mid-.39,3.205,width*.956,.864,.093,brick[n%5]);
  box(0,mid-.82,3.165,width*.958,.071,.114,light);
  box(-width*.432,mid-.09,1.726,.076,.07,3.48,0x776c5c);
 }
 if(n%3!==1){
  const u=width*.354,h=low?3.45:2.95;
  box(u,mid-.218,h,.74,.368,.447,0xc1bfb1);
  for(let i=-2;i<=2;i++)box(u-.072,mid-.408,h+i*.064,.492,.015,.028,frameGrey);
  box(u+.286,mid-.408,h,.072,.015,.26,0x919083);
 }
}

// Tapered utility poles, curved lamp arms and catenary wire spans.
function lighting(w,grade,a,points,yaw,side){
 const world=frame([0,0]),ends=[];
 function rod(A,B,r,c){
  const [x,y,z]=A,[X,Y,Z]=B;
  for(const [u,v] of [[r,0],[0,r]])w.face([[x-u,y,z-v],[x+u,y,z+v],[X+u,Y,Z+v],[X-u,Y,Z-v]],c,1);
  w.face([[x,y-r,z],[x,y+r,z],[X,Y+r,Z],[X,Y-r,Z]],c,1);
 }
 for(const [i,[x,z]] of points.entries()){
  const h=7.3+(i%2)*.65,y=grade(x,z),f=frame([x,z],yaw),p=(u,b,v)=>{const [X,Z]=f(u,v);return [X,y+b,Z]};
  w.box(world,x,z,y+h*.47,.119,.123,h*.98,0x888576);
  w.box(f,0,0,y+.64,.176,.177,1.34,0x666862);
  w.box(f,0,0,y+h-.77,.14,1.31,.083,0x414949);
  for(const v of [-.51,0,.51])w.box(f,0,v,y+h-.685,.077,.078,.109,0x383733);
  a.block(x,z,.18,.18);ends.push(p(0,h-.62,0));
  let prev=p(0,h-.41,0);
  for(let j=1;j<=7;j++){
   const t=j/7*Math.PI*.5,k=p(0,h-.41+Math.sin(t)*.97,side*.91*(Math.cos(t)-1));
   rod(prev,k,.042,0x818b88);prev=k;
  }
  rod(prev,p(0,h+.54,-side*2.26),.036,0x818b88);
  w.box(f,0,-side*2.31,y+h+.53,.277,.598,.083,0x666f6b);
  w.box(f,0,-side*2.31,y+h+.475,.253,.527,.039,0xffe9b6);
 }
 for(let i=1;i<ends.length;i++){
  const [x,y,z]=ends[i-1],[X,Y,Z]=ends[i];
  for(const v of [-.51,0,.51]){
   const step=t=>[x+(X-x)*t+Math.sin(yaw)*v,y+(Y-y)*t-2.24*t*(1-t),z+(Z-z)*t+Math.cos(yaw)*v];
   for(let j=0;j<10;j++)rod(step(j*.1),step((j+1)*.1),.012,0x332e2d);
  }
 }
}
export function vergeDetails(w,a,grade){
 for(let j=0;j<8;j++){
  const x=-136.5+j*4.13,z=180.1-j*1.522;
  bay(w,frame([x,z],.328),grade(x,z),j,4.13,5.5,3.74,true);
 }
 for(let n=0;n<7;n++){
  const [x,z]=street(-86.8+n*5.16,14.96+(n%3)*.19),d=6.24;
  bay(w,frame([x,z],avenueYaw),grade(x,z),n,5.04,d,n%3===2?5.82:3.78,false);
  a.block(x,z,5.04,d,avenueYaw);
 }
 // Low white plinth and open railings on the campus side, continuous
 // warm stucco at the houses. Offset the kerb out to the parking bay.
 for(const side of [-1,1]){
  const from=side>0?[-76.16,132.97]:[-84.34,121.12];
  let p=from;
  for(let i=0;i<18;i++){
   const s=-91+(i+1)*2.18,t=Math.min(1,(s+91)/10),r=side>0?8.1+1.91*t:-6.3-3.42*t;
   const q=street(s,r),l=Math.hypot(q[0]-p[0],q[1]-p[1]),x=(p[0]+q[0])*.5,z=(q[1]+p[1])*.5;
   const y=grade(x,z),yaw=roadAngle(p,q),f=frame([x,z],yaw);
   const b=(u,h,du,dh,c,d=.17)=>w.box(f,u,0,y+h,du,d,dh,c);
   if(side>0){
    b(0,.99,l+.02,1.97,[0xc6a68c,0xc09f89,0xcbaa95][i%3]);
    b(0,.163,l+.04,.51,0x635f57,.213);b(0,1.989,l+.029,.082,0xccc7b7,.259);
    b(l/2,1,.167,2.041,0xa3a18e,.242);
   }else{
    b(0,.24,l+.02,.544,0xd3d1c5,.246);
    for(const h of [.61,1.59])b(0,h,l,.048,0x949d95,.057);
    for(let j=0;j<13;j++)b(l*(j/13-.5),1.095,.022,1.23,0x9ba59c,.036);
    b(l/2,.92,.204,1.92,0xe5e3d6,.238);b(l/2,1.92,.26,.095,0xecebdd,.294);
   }
   a.block(x,z,l,.204,yaw);p=q;
  }
  const ribbon=(s,r,h)=>{const t=Math.max(0,Math.min(1,(s+91)/10)),[x,z]=street(s,side*(5.55+2.46*t+r));return [x,grade(x,z)+h,z]};
  for(let i=0;i<80;i++){
   const s=-91+.49*i,S=s+.49;
   w.face([ribbon(s,0,.091),ribbon(s,0,.19),ribbon(S,0,.19),ribbon(S,0,.091)],0x7b786f);
   w.face([ribbon(s,0,.19),ribbon(s,1.63,.19),ribbon(S,1.63,.19),ribbon(S,0,.19)],i%3?0xa39f93:0xa09c91);
   if(i%3===0)w.face([ribbon(s,0,.193),ribbon(s,1.63,.193),ribbon(s+.028,1.63,.193),ribbon(s+.028,0,.193)],0x626056);
  }
 }
 lighting(w,grade,a,[-87.2,-69.4,-53.3].map(s=>street(s,8.44)),avenueYaw,1);
 lighting(w,grade,a,[[-137.8,172.55],[-121.4,166.96],[-106.8,161.68]],.328,1);
}
