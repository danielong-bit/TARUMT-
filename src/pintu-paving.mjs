import {westLine} from './pintu-fence.mjs';
import {makeCurve} from './campus-packs/campus-road-math.mjs';

// Dimensions are a local fit to the existing Malinja road, in metres.
const walk=makeCurve({points:westLine,width:1,round:0});
export const paverY=.134;
const inner=u=>Math.max(-4.38,-4.38-(u+3.05)*1.17),outer=u=>Math.min(8.7,4.7-.905*u);
export function apronPoint(i,j){
 const u=-10.2+13.2*i;
 return [u,inner(u)+(outer(u)-inner(u))*j];
}
const fade=d=>Math.max(0,Math.min(1,1-d/.62));
const inGate2=(x,z)=>x>=-113&&x<=-88&&z>=129&&z<=144;
// Only in the fitted Gate 2 apron: exposed physical kerbs above the
// interlock can carry the foot. Buried roads and all Rimba cuts keep precedence.
export const gateKerbBase=grade=>(x,z)=>inGate2(x,z)?grade(x,z):null;
export function gateFooting(ground){
 return (x,z)=>{
  const y=ground(x,z);
  if(y==null||!inGate2(x,z))return y;
  const u=x+92.6,v=z-134.24;
  // Keep the existing ground ID for spawns, guide travel and the return
  // leg. Blend back into bare grade just beyond the pavers and footpath.
  const apron=paverY*fade(Math.max(-10.2-u,u-3,inner(u)-v,v-outer(u)));
  let pavement=0;
  if(x< -98.45){
   const {t}=walk.nearest([x,z]),[X,Z]=walk.at(t),[dx,dz]=walk.dir(t);
   const side=(z-Z)*dx-(x-X)*dz;
   const r=Math.sign(side)*Math.hypot(x-X,z-Z);
   const end=Math.max(westLine[0][0]-x,x-westLine.at(-1)[0]);
   pavement=.192*fade(Math.max(-r,r-2.02,end));
  }
  return y+Math.max(apron,pavement);
 };
}

export function tiledVerge(w,grade){
 const point=(t,r,h)=>{
  const [x,z]=walk.at(t,-r);return [x,grade(x,z)+h,z];
 };
 const strip=(s,t,u,v,h,c)=>w.face([point(s,u,h),point(s,v,h),point(t,v,h),point(t,u,h)],c);
 for(let j=1;j<walk.s.length;j++){
  const start=walk.s[j-1],span=walk.s[j]-start,n=Math.ceil(span/.41);
  for(let i=0;i<n;i++){
   const s=start+span*i/n,t=start+span*(i+1)/n;
   strip(s,t,.135,.28,.192,0xa98069);
   strip(s,t,1.42,1.57,.192,0xa98069);
   for(let k=0;k<3;k++){
    const r=.28+.38*k;
    const drain=k===0&&i===Math.floor(n/2)&&n>4;
    if(drain){
     strip(s,t,r,r+.38,.17,0x25292b);
     for(let b=0;b<9;b++)strip(s+(t-s)*b/9,s+(t-s)*(b+.44)/9,r,r+.38,.192,0x757675);
    }else strip(s,t-.009,r,r+.371,.192,[0xbebbb1,0xc7c4b7,0xb7b5ab][(k+i)%3]);
   }
   strip(s,t,1.57,1.93,.183,i%2?0x828648:0x868a4c);
   strip(s,t,1.93,2.02,.192,0xa8a399);
   w.face([point(s,2.02,.192),point(t,2.02,.192),point(t,2.02,.04),point(s,2.02,.04)],0x827d74);
  }
 }
}
