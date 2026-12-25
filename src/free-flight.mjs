import {clamp} from './math-util.mjs';
import {FLIGHT_LANDING,stopFlightVelocity} from './arena-flight.mjs';

// Look for a nearby supported point on the same surface. Never force
// the player through a collider when the nominal spot is occupied.
export function flightSpot(origin,valid){
 if(valid(origin))return origin;
 for(const radius of [.45,.9,1.35,2.25,3.6]){
  for(let i=0;i<16;i++){
   const angle=i*Math.PI/8;
   const candidate={...origin,x:origin.x+radius*Math.cos(angle),z:origin.z+radius*Math.sin(angle)};
   if(valid(candidate))return candidate;
  }
 }
 return null;
}

export function freeStep(p,f,{forward,strafe,up,yaw,dt,open,land,terrain,world,fast}){
 if(f.phase!=='air'||!(dt>0))return;
 dt=Math.min(.055,dt);
 const pad=f.landing??FLIGHT_LANDING;
 const distance=Math.hypot(p.x-pad.x,p.z-pad.z);
 const touchdown=distance<pad.radius&&up<0&&!forward&&!strafe;
 const floor=touchdown?land(p.x,p.z,false):null;
 const ease=1-Math.exp(-dt*7);
 const speed=(fast?39:16)/Math.max(1,Math.hypot(forward,strafe));
 const dx=strafe*Math.cos(yaw)-forward*Math.sin(yaw);
 const dz=-forward*Math.cos(yaw)-strafe*Math.sin(yaw);
 f.vx+=(dx*speed-f.vx)*ease;
 f.vz+=(dz*speed-f.vz)*ease;
 f.vy+=(up*12-f.vy)*ease;
 if(touchdown)f.vx=f.vz=0;
 const n=Math.max(1,Math.ceil(Math.hypot(f.vx,f.vy,f.vz)*dt/.16));
 for(let i=0;i<n;i++){
  const x=clamp(p.x+f.vx*dt/n,world.left+1,world.right-1);
  const z=clamp(p.z+f.vz*dt/n,world.near+1,world.far-1);
  const minimum=Number.isFinite(floor)?floor:Math.max(30.6,terrain(x,z)+25);
  // Climb back out of the landing column before resuming lateral flight.
  const y=clamp(p.y+f.vy*dt/n,Math.min(minimum,p.y+12*dt/n),150);
  if(y>=minimum&&open(x,y,z)){p.x=x;p.z=z;p.y=y;}
  else if(open(p.x,y,p.z)){p.y=y;f.vx=f.vz=0;}
  else stopFlightVelocity(f);
 }
 if(Number.isFinite(floor)&&p.y<=floor+.04&&land(p.x,p.z,true)!==null){
  stopFlightVelocity(f);f.phase='landed';
 }
}
