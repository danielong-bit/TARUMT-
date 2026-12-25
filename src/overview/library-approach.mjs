// Aerial reconstruction from the 2026-12-25 Block M/Library marked view.
// These are estimated world coordinates, not a measured survey. Keep walking
// data, physical supports, arrival keys and collision untouched until review.
import {campusProfile} from '../campus-height.mjs';

const STAIR='library-stair-approach',RAMP='library-redline-ramp';
const copy=p=>p.map(q=>q.slice());
const length=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
const toe=[-36.4,-47.1],head=[-36.4,-54.3],landing=[-36.4,-56.1];
export const LIBRARY_REDLINE=Object.freeze({
 lower:[-36.6,-41.3],toe,head,landing,
 ramp:[landing,[-35.1,-57.25],[-32.9,-57.65],[-24,-58.4],[-21.5,-58.6],[-20.2,-59.25],[-19.4,-60.65],[-19.3,-69.85],[-19.8,-71.2],[-21.1,-72.08],[-30.45,-72.08]],
 width:3.6,landingRun:1.0,stairAngle:24
});

// Keep all old road IDs, indices and node counts so saved draft edits load.
function resample(points,n){
 const runs=[0];for(let i=1;i<points.length;i++)runs.push(runs[i-1]+length(points[i-1],points[i]));
 return Array.from({length:n},(_,i)=>{
  const t=runs.at(-1)*i/(n-1),j=Math.min(runs.length-1,runs.findIndex(v=>v>=t)||1);
  if(i===0)return points[0].slice();if(i===n-1)return points.at(-1).slice();
  const k=Math.max(1,j),f=(t-runs[k-1])/(runs[k]-runs[k-1]);return points[k-1].map((v,a)=>mix(v,points[k][a],f));
 });
}
export function fitLibraryApproach(roads){
 const old=roads.find(r=>r[3]==='library-south');
 if(!old)return;
 const {lower,toe,head,landing,ramp,width}=LIBRARY_REDLINE;
 old[1]=resample([old[1][0],[-53.72,-57.86],[-42.14,-57.80],landing],old[1].length);
 roads.push(['walk',copy([lower,toe,head,landing]),width,STAIR],['walk',copy(ramp),width,RAMP]);
}
function withHeights(points,start,end){
 const d=[0];for(let i=1;i<points.length;i++)d.push(d[i-1]+length(points[i-1],points[i]));
 return points.map((p,i)=>[...p,mix(start,end,d.at(-1)?d[i]/d.at(-1):0)]);
}
export function libraryApproach(plan,base=campusProfile){
 const stairs=plan.roads.find(r=>r[3]===STAIR),ramp=plan.roads.find(r=>r[3]===RAMP);
 if(!stairs||!ramp)return null;
 const [start,toe,head,landing]=stairs[1],width=stairs[2],rw=ramp[2];
 const run=length(toe,head);if(run<.25||ramp[1].length<2)return null;
 const mid=Math.min(LIBRARY_REDLINE.landingRun,run*.25),active=run-mid;
 const startY=base(...start)+.09,footY=startY+.18,rise=active*Math.tan(LIBRARY_REDLINE.stairAngle*Math.PI/180);
 const topY=footY+rise,entry=ramp[1].at(-1),endY=Math.max(topY+.65,base(...entry)+1.10);
 const flights=Math.max(2,Math.ceil(rise/.34))*2,perFlight=flights/2,unit=rise/flights,tread=active/flights;
 const lower=[...start,startY],foot=[...toe,footY],top=[...head,topY],turn=[...landing,topY];
 const ascending=withHeights(ramp[1],topY,endY);
 const entryLink=[[...entry,endY],[-37.22,-72.08,endY]];
 const stairStations=[foot];
 const at=(d,h)=>[mix(toe[0],head[0],d/run),mix(toe[1],head[1],d/run),h];
 let d=0,level=footY;const treads=[];
 for(let i=0;i<flights;i++){
  if(i===perFlight){treads.push({a:at(d,level),b:at(d+mid,level),landing:true});d+=mid;stairStations.push(at(d,level));}
  level=footY+(i+1)*unit;treads.push({a:at(d,level),b:at(d+tread,level),landing:false});d+=tread;stairStations.push(at(d,level));
 }
 const west=plan.roads.find(r=>r[3]==='library-south');
 return {lower:[lower,foot],topLanding:[top,turn],ramp:ascending,west:west?.[1],entry,entryLink,endY,topY,footY,run,active,rise,flights,unit,tread,mid,width,rw,treads,stairStations,padLift:endY-base(...entry),center:[start,toe,head,landing]};
}
function nearest(x,z,points){
 let best={distance:Infinity,h:0};
 for(let i=1;i<points.length;i++){
  const [a,b,h]=points[i-1],[u,v,j]=points[i],dx=u-a,dz=v-b,l=dx*dx+dz*dz;
  const t=clamp(l?((x-a)*dx+(z-b)*dz)/l:0),distance=Math.hypot(x-a-dx*t,z-b-dz*t);
  if(distance<best.distance)best={distance,h:mix(h,j,t)};
 }return best;
}

// The raised library pad and small stair toe cut belong to the overview only.
// Both the worker landscape and synchronous fallback receive the same profile.
export function libraryOverviewGrade(plan,base=campusProfile){
 const route=libraryApproach(plan,base);if(!route)return base;
 const rows=[[route.lower,route.width,.45],[[route.stairStations[0],route.stairStations.at(-1)],route.width,.56],[route.topLanding,route.width,.45],[route.ramp,route.rw,.48],[route.entryLink,3.15,.32]];
 const {wings}=plan;const lib=wings.filter(w=>w.name==='Library');
 const lx=Math.min(...lib.map(w=>w.x-w.w/2)),rx=Math.max(...lib.map(w=>w.x+w.w/2)),
 lz=Math.min(...lib.map(w=>w.z-w.d/2)),rz=Math.max(...lib.map(w=>w.z+w.d/2));
 const every=rows.flatMap(([p])=>p),left=Math.min(lx,...every.map(p=>p[0]))-10,right=Math.max(rx,...every.map(p=>p[0]))+10,near=Math.min(lz,...every.map(p=>p[1]))-10,far=Math.max(rz,...every.map(p=>p[1]))+10;
 return (x,z)=>{
  const y=base(x,z);if(x<left||x>right||z<near||z>far)return y;
  const padDistance=Math.hypot(Math.max(lx-2-x,x-rx-2,0),Math.max(lz-2-z,z-rz-2,0));
  let h=y+(1-smooth(padDistance/5))*route.padLift;
  let weight=0,target=0;
  for(const [points,w,below] of rows){
   const q=nearest(x,z,points),m=1-smooth((q.distance-w/2)/3.9);
   if(m>weight){weight=m;target=q.h-below;}
  }
  return mix(h,target,weight);
 };
}

// Continuous mitred edges shared between adjacent runs, including the bend.
function edge(points,i,side,w){
 const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
 const normal=(a,b)=>{const l=length(a,b)||1;return [(b[1]-a[1])/l,-(b[0]-a[0])/l];};
 const n1=normal(a,p),n2=normal(p,b),n=i===0?n2:i===points.length-1?n1:[n1[0]+n2[0],n1[1]+n2[1]];
 const m=Math.hypot(...n)||1,unit=n.map(v=>v/m),scale=i===0||i===points.length-1?1:Math.min(1.5,1/Math.max(.667,unit[0]*n2[0]+unit[1]*n2[1]));
 return [p[0]+unit[0]*side*w/2*scale,p[2],p[1]+unit[1]*side*w/2*scale];
}
const topColor='#e6d9bc',sideColor='#c8bba2',railColor='#687771';
function strip(points,w,face,ground){
 for(let i=1;i<points.length;i++){
  const a=edge(points,i-1,-1,w),b=edge(points,i-1,1,w),c=edge(points,i,1,w),d=edge(points,i,-1,w);
  face(a,d,c,b,topColor);
  const bottom=p=>[p[0],Math.min(p[1]-.14,ground(p[0],p[2])-.08),p[2]];
  face(a,bottom(a),bottom(d),d,sideColor);face(b,c,bottom(c),bottom(b),sideColor);
 }
}
function rail(points,width,box,face){
 for(const sign of [-1,1]){
  const w=width-.22,rails=points.map((p,i)=>edge(points,i,sign,w));
  for(let i=1;i<rails.length;i++){
   const a=rails[i-1],b=rails[i],d=Math.hypot(b[0]-a[0],b[2]-a[2]);if(d<.01)continue;
   const top=p=>[p[0],p[1]+.91,p[2]],upper=p=>[p[0],p[1]+.965,p[2]],offset=p=>[p[0]+(b[2]-a[2])*.024/d,p[1],p[2]-(b[0]-a[0])*.024/d];
   face(top(a),top(b),upper(b),upper(a),railColor);face(upper(a),upper(b),offset(upper(b)),offset(upper(a)),railColor);
   const n=Math.ceil(d/1.55);
   for(let k=0;k<n;k++){const t=k/n;box(mix(a[0],b[0],t),mix(a[1],b[1],t)+.48,mix(a[2],b[2],t),.055,.96,.055,railColor);}
  }
  const p=rails.at(-1);box(p[0],p[1]+.48,p[2],.055,.96,.055,railColor);
 }
}
export function drawLibraryApproach(plan,box,face,terrain){
 const a=libraryApproach(plan);if(!a)return;
 strip(a.lower,a.width,face,terrain);strip(a.topLanding,a.width,face,terrain);strip(a.ramp,a.rw,face,terrain);strip(a.entryLink,3.15,face,terrain);
 const turn=a.topLanding.at(-1),bed=Math.min(turn[2]-.16,terrain(turn[0],turn[1])-.1);
 box(turn[0],(turn[2]+bed)/2,turn[1],a.width,turn[2]-bed,a.width,topColor);
 for(const step of a.treads){
  const [x,z,h]=step.a,[u,v]=step.b,d=length(step.a,step.b),yaw=Math.atan2(u-x,v-z),mx=(x+u)/2,mz=(z+v)/2;
  const bed=Math.min(h-.24,terrain(mx,mz)-.14);
  box(mx,(h+bed)/2,mz,a.width,h-bed,d,topColor,yaw);
  if(!step.landing)box(x+(u-x)*.07,h-.025,z+(v-z)*.07,a.width,.05,.046,'#c1b195',yaw);
 }
 // Rail follows the two pitched flights and remains level on the rest landing.
 const top=a.stairStations,railNodes=[top[0],top[a.flights/2],top[a.flights/2+1],top.at(-1),a.topLanding[1]];
 rail(railNodes,a.width,box,face);rail(a.ramp,a.rw,box,face);
}
