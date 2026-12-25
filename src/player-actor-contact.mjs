// Swept player clearance against previously rendered, support-checked
// standing bodies. Static walls, dynamic buses and authored route geometry
// remain owned by their existing movers. An overlapping player may escape.
import {radius as playerRadius} from './motion.mjs';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const STANDING_PERSON_RADIUS=.34;
export function standingActorStepClear(start,end,actors,accept,bodyRadius=playerRadius,personRadius=STANDING_PERSON_RADIUS){
 const dx=end.x-start.x,dz=end.z-start.z,l2=dx*dx+dz*dz;
 if(l2<1e-12)return true;
 const clearance=bodyRadius+personRadius,rr=clearance*clearance;
 for(const a of actors){
  if(!accept(a)||Math.abs(a.y-start.y)>.75&&Math.abs(a.y-end.y)>.75)continue;
  const ax=start.x-a.x,az=start.z-a.z,bx=end.x-a.x,bz=end.z-a.z;
  const at=ax*ax+az*az,bt=bx*bx+bz*bz;
  if(at<rr&&bt>=at&&ax*dx+az*dz>=0)continue;
  const f=clamp(-(ax*dx+az*dz)/l2,0,1),x=ax+f*dx,z=az+f*dz;
  if(x*x+z*z<rr-1e-8)return false;
 }
 return true;
}
export function resolveStandingActorStep(mover,player,before,actors,accept,personRadius=STANDING_PERSON_RADIUS){
 const clear=(a,b)=>standingActorStepClear(a,b,actors,accept,playerRadius,personRadius);
 if(!before||!actors.length||clear(before,player))return false;
 const dx=player.x-before.x,dz=player.z-before.z;
 // Slide on an unobstructed existing support axis. The standing character's
 // own yielding update still runs normally and may reopen the direct path.
 const alternatives=[{...before},{...before}];
 mover.move(alternatives[0],dx,0);mover.move(alternatives[1],0,dz);
 const valid=alternatives.filter(p=>clear(before,p))
  .sort((a,b)=>Math.hypot(b.x-before.x,b.z-before.z)-Math.hypot(a.x-before.x,a.z-before.z));
 const result=valid[0]??before;
 for(const k of ['x','y','z','supportId','groundSkin'])player[k]=result[k];
 return true;
}
export const physicalCampusActor=a=>a.role==='walk'||a.role==='queue'||a.kind==='queue';
export function campusActorWalkStart(player,actors,enabled=true){
 return enabled&&actors.some(a=>physicalCampusActor(a)&&Math.abs(a.y-player.y)<.75&&Math.hypot(a.x-player.x,a.z-player.z)<3)?{...player}:null;
}
