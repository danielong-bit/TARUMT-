import {buildNow} from "./build-stages.mjs";
const gateAngle = 0.559, gateCenter = [-19.04, 53.38];
function gatePoint(x, z, yaw = 0.559, pivot = gateCenter) {
 const c = Math.cos(yaw), s = Math.sin(yaw), u = x - pivot[0], v = z - pivot[1]; return [pivot[0] + u * c + v * s, pivot[1] - u * s + v * c];
}
function gateAssembly(...args){return buildNow(gateAssemblyStages(...args));}
export function* gateAssemblyStages(T, a, gx, gz, buildGate, buildStreet) {
 const hosts = [a.scene, a.present, a.after], old = hosts.map((g) => new Set(g.children)), pivot = [gx, gz], api = { ...a, withCampusAxes(build) {
  const start = hosts.map((h) => h.children.length), result = build(a); return hosts.forEach((h, i) => { for (const o of h.children.slice(start[i])) old[i].add(o); }), result;
 }, block: (x, z, w, d) => {
  [x, z] = gatePoint(x, z, 0.559, pivot), a.block(x, z, w, d, 0.559);
 } };
 // Only the builders below may add children until the rotation scope closes.
 const result=buildGate(T,api,gx,gz);
 const gate=result?.next ? yield* result : result;
 yield;
 const street=buildStreet(T,api,gx,gz);
 if(street?.next)yield* street;
 yield;
 for (let i = 0; i < hosts.length; i++) {
  const host = hosts[i], g = new T.Group(), [ox, oz] = gatePoint(0, 0, 0.559, pivot); g.rotation.y = 0.559, g.position.set(ox, 0, oz); for (const o of [...host.children]) old[i].has(o) || g.add(o);
  host.add(g);
 }
 return gate;
}
const gateEntranceSpawn = gatePoint(-24.66, 77.2), gateEntranceYaw = 0.559 - 0.08;
export { gateAngle, gateAssembly, gateCenter, gateEntranceSpawn, gateEntranceYaw, gatePoint };
