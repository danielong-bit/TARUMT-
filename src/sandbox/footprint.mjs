import {radius} from '../motion.mjs';

// Keep the fixed route graph unchanged. These blockers exist only on the present-day walk.
export function gateFootprint(guard,intercom){
 const shapes=[
  {point:guard,r:radius+.31},
  {point:intercom,r:radius+.205}
 ];
 return function open(p,x,y,z,contact){
  for(const {point,r} of shapes){
   const dx=x-point.x,dz=z-point.z,d2=dx*dx+dz*dz;
   if(d2>=r*r||Math.abs(y-point.y)>1.7)continue;
   const nx=p.x-point.x,nz=p.z-point.z;
   // Changing era may reveal the guard around the player. Always allow backing out.
   if(d2>nx*nx+nz*nz)continue;
   contact.x=nx;contact.z=nz;
   return false;
  }
  return true;
 };
}
