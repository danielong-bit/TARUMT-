import {radius} from './motion.mjs';

// Signed circle-to-oriented rendered-car footprint clearance. Negative means
// overlap; a player who arrives inside may move only toward an exit.
export function trafficClearance(body,x,z){
 const dx=x-body.x,dz=z-body.z;
 const a=Math.abs(dx*body.dz-dz*body.dx)-body.halfW,b=Math.abs(dx*body.dx+dz*body.dz)-body.halfL;
 return Math.hypot(Math.max(0,a),Math.max(0,b))+Math.min(0,Math.max(a,b))-radius;
}
const overlapsHeight=(b,y,h)=>y<b.maxY&&y+h>b.minY;
export function trafficPlayerOpen(bodies,x,y,z,height,from){
 if(![x,y,z,height].every(Number.isFinite)||height<=0)return false;
 for(const body of bodies){
  if(!overlapsHeight(body,y,height))continue;
  const next=trafficClearance(body,x,z);
  if(next>=-1e-5)continue;
  const prior=from&&overlapsHeight(body,from.y,from.bodyHeight??height)?trafficClearance(body,from.x,from.z):0;
  if(!(prior<0&&next>prior+1e-6))return false;
 }
 return true;
}
