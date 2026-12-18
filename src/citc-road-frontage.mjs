import {rainTreeRow} from './malinja-trees.mjs';
import {streetPoint} from './campus-packs/campus-road-plan.mjs';
import {avenueYaw} from './malinja-verge.mjs';
import { roadWriter } from './campus-packs/campus-road-geometry.mjs';
import { compact, CAR_SPECS } from './campus-packs/campus-road-cars.mjs';

export const GATE2_WEST_FENCE_JOIN=Object.freeze([-102.1+3.92*(134.88-134.24)/3.45,134.24]);

// Present-day roadside furnishings are representative, not a recreation
// of the identifiable cars or temporary construction in the panorama.
// Oriented plan overlap, including a visible clearance beyond the body.
export function streetBoundsIntersect(A,B,padding=.16){
 if(![A.x,A.z,A.w,A.d,B.x,B.z,B.w,B.d].every(Number.isFinite))return false;
 const axes=q=>{const a=q.yaw??0,c=Math.cos(a),s=Math.sin(a);return [[c,-s],[s,c]];};
 const a=axes(A),b=axes(B),dot=([x,z],[u,v])=>x*u+z*v,delta=[B.x-A.x,B.z-A.z];
 const extent=(q,l,k)=>Math.abs(dot(l[0],k))*q.w*.5+Math.abs(dot(l[1],k))*q.d*.5;
 return [...a,...b].every(k=>Math.abs(dot(delta,k))<extent(A,a,k)+extent(B,b,k)+padding);
}
export function addCITCStreetEdges(T, root, road, t0, grade, lite, api){
 const asphaltLift=.086;
 const segment=(t0,t1,u,v,lift,colour)=>{
  const t=road.at(t0,u),s=road.at(t0,v),q=road.at(t1,v),r=road.at(t1,u);
  kerbs.face([t,s,q,r].map(([x,z])=>[x,grade(x,z)+lift,z]),colour);
 };
 const kerbs=roadWriter(T,{scene:root,lite},{cell:64});
 // Skip the actual Gate 2 throat on the left; keep vehicles in the
 // signed shoulder and the two-lane center unobstructed.
 const bounds=[[1,4.7,15.4],[-1,8.25,16.4]];
 for(const [side,lo,hi] of bounds){
  for(let d=lo;d<hi;d+=.42){
   const a=t0-d,b=t0-Math.min(d+.42,hi);
   const inner=side*5.54,outer=side*5.70,walk=side*7.17;
   segment(a,b,inner,outer,.153,0x77756c);
   segment(a,b,outer,walk,.147,0x99968a);
   const A=road.at(a,inner),B=road.at(b,inner);
   kerbs.face([[...A],[...B]].flatMap(([x,z],i)=>i?[[x,grade(x,z)+.153,z],[x,grade(x,z)+asphaltLift,z]]:[[x,grade(x,z)+asphaltLift,z],[x,grade(x,z)+.153,z]]),0x77756c);
   if((Math.floor((d-lo)/.55)%5)<3)segment(a,b,side*3.53,side*3.62,.112,0xc3a24c);
  }
 }
 // Broken centerline ends short of the interlocking junction.
 for(const start of [5.62,10.19,14.67])for(let i=0;i<6;i++)
  segment(t0-start-i*.315,t0-start-(i+1)*.315,-.054,.054,.123,0xeee7cf);
 for(const d of [4.55,4.78,10.06,15.03])for(let i=0;i<6;i++)
  segment(t0-d,t0-d-.081,3.41+i*.341,3.41+(i+1)*.341,.118,0xe1b547);
 kerbs.finish();
 const cars=[[6.8,4.38,1,4],[12.35,4.38,0,6],[15.35,-4.36,0,3]];
 // Parked rows follow the expanding road width, leaving a gap at the
 // merge, and a clear shoulder beside the security post.
 for(let i=0;i<6;i++){
  const t=21.26+i*5.87,k=4.43+Math.min(1,(t-17)/10)*2.18;
  cars.push([t,k,[2,3,0,1,0,2][i],[3,6,8,2,7,3][i]]);
  if(i!==2)cars.push([t-.35,-k,[1,0,3,0,1,0][i],[6,3,5,3,8,2][i]]);
 }
 const obstacles=api.streetObstacles??[],placed=[];
 const clear=shape=>![...obstacles,...placed].some(v=>{
  const y=grade(shape.x,shape.z);
  return (v.minY===undefined||v.minY<y+1.8)&&(v.maxY===undefined||v.maxY>y+.08)&&streetBoundsIntersect(shape,v);
 });
 const parked=roadWriter(T,{scene:root,after:api.after??root,lite},{cell:54});
 for(const [d,u,variant,colour] of cars){
  const t=t0-d,[x,z]=t>=0?road.at(t,u):streetPoint(-91-t,u),[dx,dz]=road.dir(Math.max(0,t));
  const yaw=(t>=0?Math.atan2(dx,dz):avenueYaw-Math.PI/2)+(u<0?Math.PI:0);
  const [width,L]=CAR_SPECS[variant],size={x,z,yaw,w:2.12*width,d:2.05*L};
  if(!clear(size))continue;
  // Write transformed faces into shared cells. This also avoids generating
  // a 256² road texture per vehicle and keeps the tyres on sloping asphalt.
  const a=Math.sin(yaw),b=Math.cos(yaw),tyre=.64*L;
  const front=grade(x+a*tyre,z+b*tyre),rear=grade(x-a*tyre,z-b*tyre);
  const slope=(front-rear)/(2*tyre),h=(front+rear)*.5+.014;
  const project=([u,y,v])=>[x+u*b+v*a,h+y+v*slope,z-u*a+v*b];
  const face=(points,color,mode,factor)=>parked.face(points.map(project),color,mode,factor);
  const corners=(u,v,du,dv,y)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>[u+i*du/2,y,v+j*dv/2]);
  const box=(_,u,v,y,du,dv,dy,color,mode)=>{
   const top=corners(u,v,du,dv,y+dy*.5),bottom=corners(u,v,du,dv,y-dy*.5);
   face(top,color,mode);face([...bottom].reverse(),color,mode);
   for(let i=0;i<4;i++){
    const j=(i+1)%4;
    face([bottom[i],bottom[j],top[j],top[i]],color,mode);
   }
  };
  const rect=(_,u,v,du,dv,y,color)=>face(corners(u,v,du,dv,y),color,0);
  compact({face,box,rect},{},0,0,0,variant,colour);
  placed.push(size);api.block?.(x,z,size.w,size.d,yaw);
 }
 parked.finish();
 const trees=rainTreeRow(T,root,api,grade);
 // The old planting at station 13.35 crossed a parking space and was
 // silently culled. Reserve the gap beyond the guard canopy instead.
 const sites=[road.at(t0-12.5,-5.47),road.at(t0-9.1,6.67),road.at(t0-15.3,7.28)];
 for(let n=0;n<5;n++)for(const side of [-1,1]){
  const s=-86.76+n*7.83+(side>0?2.12:0);
  sites.push(streetPoint(s,side*(8.92-.87*(n===0))));
 }
 for(const [i,[x,z]] of sites.entries()){
  const size={x,z,w:.64,d:.64,yaw:0};
  if(!clear(size))continue;
  placed.push(size);api.block(x,z,.51,.51);
  trees.tree(x,z,7.4+.79*(i%4),i);
 }
 trees.finish();
 return placed;
}
