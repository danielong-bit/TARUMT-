// In a TAR_QA Vite session after loading the walking world, run
// (await import('/scripts/qa/auto-walk.mjs')).replayAutoWalks(__audit.mover, __campus.arrivals())
// This drives the real static collision field without moving the local player or ticking buses.
import {destinations,planWalk,follow,directions} from '../../src/overview/navigate.mjs';

export function replayAutoWalks(mover,arrivals,dt=.055,stops=destinations){
 if(!Number.isFinite(dt)||dt<=0)throw Error('Invalid walking step');
 const nodes=new Map(arrivals.map(p=>[p.key,p]));
 const failures=[];
 let count=0;
 for(const start of stops)for(const end of stops){
  if(start===end)continue;
  count++;
  const route=planWalk(start,end,end),at=nodes.get(start),player={bodyHeight:1.76};
  if(!route||!at||at.ready===false||!mover.place(player,{x:at.x,z:at.z,id:at.supportId,y:at.y})){
   failures.push({start,end,reason:!route?'No path':'Invalid start'});
   continue;
  }
  const walk=follow(route,mover);
  // A blocked follower also returns null. Confirm arrival using the HUD's test.
  const limit=Math.ceil(route.length/dt)+1;
  let yaw=at.yaw??0;
  for(let i=0;i<limit&&yaw!==null;i++)yaw=walk(player,dt,yaw);
  const {x,z}=player,status=directions(route,x,z,0);
  if(!status.arrived)failures.push({start,end,x,z,remaining:status.remaining});
 }
 return {count,dt,failures};
}
