// A rigid horizontal mapping derives mesh, collision and camera positions from one angle.
// Driveway assets use the oblique entrance frame; independent courts can keep campus axes.
export const gateAngle=.559, gateCenter=[-19.04,53.38];
export function gatePoint(x,z,yaw=gateAngle,pivot=gateCenter){
 const c=Math.cos(yaw),s=Math.sin(yaw),u=x-pivot[0],v=z-pivot[1];
 return [pivot[0]+u*c+v*s,pivot[1]-u*s+v*c];
}
export function gateAssembly(T,a,gx,gz,buildGate,buildStreet){
 const hosts=[a.scene,a.present,a.after], old=hosts.map(g=>new Set(g.children)), pivot=[gx,gz];
 const api={...a,withCampusAxes(build){
  // A street-side asset can belong to the campus grid rather than the
  // oblique driveway. Build it in sequence (shared material/RNG budget),
  // with the original block writer; keep all three roots in world space.
  const start=hosts.map(h=>h.children.length),result=build(a);
  hosts.forEach((h,i)=>{for(const o of h.children.slice(start[i]))old[i].add(o);});
  return result;
 },block:(x,z,w,d)=>{
  [x,z]=gatePoint(x,z,gateAngle,pivot);
  a.block(x,z,w,d,gateAngle);
 }};
 const gate=buildGate(T,api,gx,gz);
 buildStreet(T,api,gx,gz);
 for(let i=0;i<hosts.length;i++){
  const host=hosts[i], g=new T.Group(), [ox,oz]=gatePoint(0,0,gateAngle,pivot);
  g.rotation.y=gateAngle;g.position.set(ox,0,oz);
  for(const o of [...host.children])if(!old[i].has(o))g.add(o);
  host.add(g);
 }
 return gate;
}

// Use the open approach lane, not the curb-to-booth sightline used by the
// reference-photo camera. Keep the booth visible while forward travel is clear.
export const gateEntranceSpawn=gatePoint(-24.66,77.2);
export const gateEntranceYaw=gateAngle-.080;
