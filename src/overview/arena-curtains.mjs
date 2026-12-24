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
   face([x-u,y-h,z-v],[x+u,y-h,z+v],[x+u,y+h,z+v],[x-u,y+h,z-v],tones[(i*3+row*5)%tones.length]);
  }
 }
}
