import {hangingPlant} from '../arena-foliage.mjs';
import {skyPath,SKY} from '../sports-plan.mjs';

// The maintained walking Arena's first vine planes are the spatial oracle.
// The walking and overview origins both use the (0,0) pad, not the raw DEM.
// SKY.heights are walking slab tops; the vine band's local base is .16 below.
const tones=['#4c6133','#5f7339','#697b42','#778748'];
export function* arenaCurtains(face,groundY){
 for(const [row,slab] of SKY.heights.slice(2,-1).entries()){
  const y=groundY+slab-.16-.469;
  for(let i=0;i<64;i++){
   if(i%8===0)yield;
   if(i===12||i>=40&&i<=48||i>23&&i<31&&i%3===0)continue;
   const [x,z]=skyPath(i,26.81),[innerX,innerZ]=skyPath(i,25.81);
   const sin=x-innerX,cos=z-innerZ,w=i>=56||i>=24&&i<=32?2.44:2.82;
   const u=cos*w/2,v=-sin*w/2,h=2.42/2;
   // One distant-color face per primary vine plane, no extra mesh/material,
   // shadow caster, wall, collider, geometric leaves or second close-up plane.
   face([x-u,y-h,z-v],[x+u,y-h,z+v],[x+u,y+h,z+v],[x-u,y+h,z-v],hangingPlant(i,row).color);
  }
 }
}

// Hang foliage from each balcony lip, between columns. A few staggered
// lengths give the lower edge the irregular fringe visible from Gate 1.
export function vineBay(face,[x,z],[X,Z],h,i,row){
 const dx=X-x,dz=Z-z,len=Math.hypot(dx,dz);
 const point=(t,y,r)=>[x+t*dx-r*dz/len,y,z+t*dz+r*dx/len];
 for(let j=0;j<11;j++){
  const a=.074+j*.078,b=a+.08,k=(i*31+row*13+j*7)%17;
  const r=.15+k*.0075,top=h+.37,foot=h-1.58-k*.042;
  face(point(a,top,r),point(b,top,r),point(b,foot+.06,r),point(a,foot,r),['#82913b','#9dad50','#95a74a','#8b9f42'][k%4]);
  if(k%2)face(point(a,top,r+.01),point(a+.022,top,r+.01),point(a+.02,foot-.17,r+.085),point(a+.011,foot-.2,r+.085),tones[k%4]);
  face(point(a,top,r),point(b,top,r),point(b,top,0),point(a,top,0),tones[k%4]);
 }
}
