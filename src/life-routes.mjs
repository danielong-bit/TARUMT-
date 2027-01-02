import {promenade} from './overview/arena-access.mjs';
import {buildNow} from './build-stages.mjs';
// Non-colliding, era-aware ambient life. Pedestrians use the real support field
// and collision mover to preflight their entire route, never a second terrain map.
const ROUTES=[
 // Separate the two walkers for the entire turn, including the end pauses.
 // Both lines go through the same terrain and obstacle preflight below.
 ['Gate 1 · Arena footpath',[[-16.77,42.23],[-11.7,43.7],[-8.1,43.42],[-1.2,43.25]],1],
 ['Gate 1 · Arena west path',[[-15.37,43.63],[-11.7,44.76],[-8.1,44.48],[-2.6,44.36]],1],
 ['Gate 1 · covered promenade',promenade.slice(2,8),2],
 ['Arena · east promenade',promenade.slice(8),3],
 ['Arena · Bayu Walk',[[0,0],[-20.1,0],[-20.1,10.19],[-22.06,10.19]],2],
 ['South court bus stops',[[-78.2,52.55],[-78.2,98.5],[-83.6,103]],3],
 ['CITC approach',[[-92.6,135.3],[-92.6,130.52],[-92.6,124.4],[-92.6,120],[-97.31,120],[-100.42,120]],2],
 ['Tun Tan Siew Sin',[[-137.561,85.4],[-142.302,82.046],[-146.024,79.412],[-147.779,78.17]],1],
 ['Block A and B',[[-135.61,39.402],[-119.02,39.402],[-103.37,39.402]],2],
 ['Rimba walk',[[-120.36,3.52],[-120.36,11.9],[-114.24,11.9],[-113.05,14.94]],2],
 ['Block C walkway',[[-105.47,-0.34],[-88.4,-0.34],[-72.11,-0.34]],2],
 ['Yum Yum approach',[[-56.54,8.11],[-57.03,8.11],[-64.9,8.11]],1],
 ['Red Bricks',[[-184.62,-21.22],[-184.62,-6.46],[-175.28,-6.46]],2],
 ['Library approach',[[-30.45,-72.08],[-30.45,-80.305],[-30.63,-80.975],[-31.12,-81.465],[-31.79,-81.645],[-34.36,-81.645]],2],
 ['Sports complex',[[47.3,-115.6],[55.1,-115.6],[60.12,-115.6],[60.12,-101.97]],2],
 ['Pool viewing path',[[77.42,-98.46],[81.16,-98.46],[81.16,-85.19],[77.42,-85.19]],1],
 ['East Campus gate',[[225.45752,65.25001],[220.66,62.22],[210.7,68.05],[192.43,65.8]],2],
 ['East Campus walk',[[263.5,-41.48],[278.72,-41.48],[279.45327,-41.48386],[280.18642,-41.49543],[280.91945,-41.51472],[284.94584,-41.64187]],2],
 ['East Campus teaching',[[284.954,-29.92],[298.86,-22.1],[318.58,-22.1],[325.72,-26.18]],2],
 ['DTAR corridor',[[29,-24.82],[36,-24.82],[36,-21.62],[42,-21.62]],1],
 ['CPUS campus walk',[[-174.84,24.48],[-174.84,31.26],[-140,31.26],[-140,24.82]],2]
];
export const campusLifeRoutes=ROUTES;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const smooth=x=>{let a=clamp(x);return a*a*(3-2*a);};
// The preflight samples, not the schematic waypoints, bound every interpolated
// actor position (including slope-adjusted collision steps). Use a conservative
// broad phase; an actor anywhere near the visibility boundary still gets the
// same exact position, interaction and pose evaluation as before.
export function lifeRouteBounds(samples){
 let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
 for(const p of samples){
  minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);
  minZ=Math.min(minZ,p.z);maxZ=Math.max(maxZ,p.z);
 }
 return {minX,maxX,minZ,maxZ};
}
export function lifeRouteMayBeNear(bounds,p,range){
 const dx=Math.max(bounds.minX-p.x,0,p.x-bounds.maxX);
 const dz=Math.max(bounds.minZ-p.z,0,p.z-bounds.maxZ);
 // Keep floating-point boundary cases in the precise narrow phase.
 return dx*dx+dz*dz<=(range+1e-6)**2;
}
export function* preflightLifeRouteStages(points,mover){
 const [x,z]=points[0], field=mover.field;
 // Prefer ground if open; otherwise use the closest plausible support instead of a roof.
 const choices=field.at(x,z).slice().sort((a,b)=>(a.id==='ground'?-1:0)-(b.id==='ground'?-1:0)||a.y-b.y);
 for(const q of choices){
  const p={x,z,y:q.y,bodyHeight:1.76};
  if(!mover.place(p,{x,z,id:q.id}))continue;
  let l=0,valid=true;const samples=[{x:p.x,y:p.y,z:p.z,s:0}];
  outer:for(let i=1;i<points.length;i++){
   let [ax,az]=points[i-1],[bx,bz]=points[i],d=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(d/.1));
   for(let j=1;j<=n;j++){
    const xx=ax+(bx-ax)*j/n,zz=az+(bz-az)*j/n,oldY=p.y;
    mover.move(p,xx-p.x,zz-p.z,.1);
    if(Math.hypot(xx-p.x,zz-p.z)>.004||Math.abs(p.y-oldY)>.32){valid=false;break outer;}
    l+=d/n;samples.push({x:p.x,y:p.y,z:p.z,s:l});
    // The caller's frame scheduler now has a place to give input/paint a
    // turn within even the longest route. Synchronous fixtures drain this
    // identical generator, so no samples or collision checks are skipped.
    if((samples.length&15)===0)yield;
   }
  }
  if(valid&&l>3)return {length:l,samples,bounds:lifeRouteBounds(samples)};
 }
 return null;
}
export function preflightLifeRoute(points,mover){return buildNow(preflightLifeRouteStages(points,mover));}
export function* prepareCampusLifeRoutes(mover){
 const prepared=[];
 for(const [name,points,count] of ROUTES){
  const route=yield* preflightLifeRouteStages(points,mover);
  if(route)prepared.push({name,points,count,route});
  yield;
 }
 return prepared;
}
export function sampleLifeRoute(route,s){
 s=clamp(s,0,route.length);const a=route.samples;
 let lo=0,hi=a.length-1;while(lo+1<hi){let m=(lo+hi)>>1;if(a[m].s<=s)lo=m;else hi=m;}
 const A=a[lo],B=a[hi],t=clamp((s-A.s)/Math.max(1e-6,B.s-A.s));
 return {x:A.x+(B.x-A.x)*t,y:A.y+(B.y-A.y)*t,z:A.z+(B.z-A.z)*t,dx:B.x-A.x,dz:B.z-A.z};
}
export function lifeRouteClock(length,clock,speed,phase=0){
 const walk=length/speed,wait=1.8,total=2*(walk+wait),t=((clock+phase)%total+total)%total;
 if(t<walk)return {s:t*speed,dir:1,moving:true};
 if(t<walk+wait)return {s:length,dir:1,moving:false,waiting:t-walk};
 if(t<2*walk+wait)return {s:length-(t-walk-wait)*speed,dir:-1,moving:true};
 return {s:0,dir:-1,moving:false,waiting:t-2*walk-wait};
}
