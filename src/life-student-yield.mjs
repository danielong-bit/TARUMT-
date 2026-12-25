// Local personal space with the same support/collision mover as the campus.
// Ordinary approaches never discard a nearby actor or move the player. In tight areas wait visibly.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const YIELD_NEAR=2.35,YIELD_CLEAR=3.15,AVOID_RADIUS=1.15;
// A newly admitted actor/guide arrival must not start closer than a standing
// body plus player radius (.31+.34) and a small camera clearance. Keep the
// vertical band identical to ordinary pedestrian yielding.
export const ARRIVAL_CLEARANCE=.72,ARRIVAL_Y_SEPARATION=1.3;
export function arrivalSpaceClear(distance,vertical){
 return vertical>=ARRIVAL_Y_SEPARATION||distance>=ARRIVAL_CLEARANCE;
}
export function chooseYieldStep(mover,feet,anchor,player,dt){
 const d=distance(feet,player),step=Math.min(.07,Math.max(0,dt)*1.15);
 if(d>=1.4||step<=0||Math.abs(feet.y-player.y)>1.3)return feet;
 let ax=feet.x-player.x,az=feet.z-player.z;
 if(d<1e-5){ax=anchor.dz||1;az=-(anchor.dx||0);}
 const n=Math.hypot(ax,az)||1;ax/=n;az/=n;
 let best=feet,score=d;
 for(const angle of [0,.65,-.65,1.25,-1.25,1.57,-1.57]){
  const c=Math.cos(angle),s=Math.sin(angle),candidate={...feet};
  mover.move(candidate,step*(ax*c-az*s),step*(az*c+ax*s),dt);
  const rise=Math.abs(candidate.y-feet.y),offset=distance(candidate,anchor),gap=distance(candidate,player);
  if(rise>.17||offset>AVOID_RADIUS||gap<=score+.001)continue;
  best=candidate;score=gap;
 }
 return best;
}
// Only when a body first appears or the player explicitly jumps: find the
// same legal sidestep the walker would reach over the next several frames.
// This is bounded, follows the real support mover, and never moves the player
// or changes the authored route clock. If no clearance is available we defer
// admission, instead of putting a model through the arrival's camera/body.
export function reserveYieldArrival(mover,feet,anchor,player){
 let next={...feet};
 if(!mover.place(next,{x:feet.x,z:feet.z,id:feet.supportId,y:feet.y,bodyHeight:feet.bodyHeight}))return null;
 for(let i=0;i<20;i++){
  if(arrivalSpaceClear(distance(next,player),Math.abs(next.y-player.y)))return next;
  const moved=chooseYieldStep(mover,next,anchor,player,.055);
  if(moved===next)return null;
  next=moved;
 }
 return arrivalSpaceClear(distance(next,player),Math.abs(next.y-player.y))?next:null;
}
export function rejoinYield(mover,feet,anchor,dt){
 const d=distance(feet,anchor);
 if(d<.025)return {feet:anchor,complete:true};
 const step=Math.min(d,Math.max(0,dt)*.95),next={...feet};
 mover.move(next,(anchor.x-feet.x)*step/d,(anchor.z-feet.z)*step/d,dt);
 // A blocked return waits visibly and retries; it never jumps back through a wall.
 if(Math.abs(next.y-feet.y)>.17)return {feet,complete:false};
 return {feet:next,complete:distance(next,anchor)<.025};
}
export function studentProximity(distance,vertical,distantLimit){
 return distance<=distantLimit&&vertical<=11; // no lower-distance hide threshold
}
