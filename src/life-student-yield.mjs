// Local personal space with the same support/collision mover as the campus.
// Never discard a nearby actor or move the player. In tight areas wait visibly.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const YIELD_NEAR=2.35,YIELD_CLEAR=3.15,AVOID_RADIUS=1.15;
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

// Slide a manual step along a nearby student's personal space. Always
// feed the adjusted step through the normal wall, stair and bus checks.
// Keep the scripted route follower on its authored path.
export function walkPastStudents(mover,busOpen,p,dx,dz,dt,actors){
 // The cafeteria queue has a dedicated resolver after movement.
 const step=Math.hypot(dx,dz);
 let headOn=false;
 if(step>0)for(const actor of actors){
  if(actor.role==='queue'||Math.abs(actor.y-p.y)>.85)continue;
  const x=actor.x-p.x,z=actor.z-p.z,r2=x*x+z*z;
  if(r2>(.57+step)**2||r2<1e-10)continue;
  const toward=dx*x+dz*z;
  if(toward<=0||(x-dx)**2+(z-dz)**2>=.57**2)continue;
  const side=dx*z-dz*x;
  headOn=Math.abs(side)<step*.1;
  const slide=(side<0?-1:1)*step/Math.sqrt(r2);
  dx=slide*z;dz=-slide*x;
 }
 const clear=(x,y,z,h)=>{
  if(!busOpen(x,y,z,h))return false;
  for(const a of actors){
   if(a.role==='queue'||Math.abs(a.y-y)>.85)continue;
   const next=(x-a.x)**2+(z-a.z)**2;
   if(next<.57**2&&next+1e-9<(p.x-a.x)**2+(p.z-a.z)**2)return false;
  }
  return true;
 };
 const startX=p.x,startZ=p.z;
 mover.move(p,dx,dz,dt,clear,true);
 // A head-on approach may choose the wall side of a corridor first.
 if(headOn&&p.x===startX&&p.z===startZ)mover.move(p,-dx,-dz,dt,clear,true);
 return p;
}
