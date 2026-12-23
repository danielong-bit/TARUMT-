import {buildNow} from "../build-stages.mjs";
import { installRimba } from "./rimba.mjs";
import { installBlockB } from "./block-b.mjs";
import { installArrivalBlocks } from "./campus-arrivals.mjs";
import { installCpusCourt } from "./cpus.mjs";
import { installCampusInfill } from "./campus-infill.mjs";
import { installCampusRoads } from "./campus-roads.mjs";
import { buildGateBusStop } from "../gate-bus-stop.mjs";
import { buildArenaPublicStreet } from "../arena-public-street.mjs";
import { buildSecondaryGateFrontages } from "./secondary-gates.mjs";
function installRoadsAndPublicStop(T, a, context) {
 const result = installCampusRoads(T, a, context); if (result.routes.recurve) { const bend = result.routes.byId.get("malinja-bend"); buildGateBusStop(T, a, bend), buildArenaPublicStreet(T, a, bend); }
 if (T.InstancedMesh && a.highRelief !== false) buildSecondaryGateFrontages(T,a,result.routes);
 return result;
}
import { installClubPool } from "./club-pool.mjs";
import { installPoolBoundary } from "./pool-boundary.mjs";
import { installStudentHostel } from "./hostel.mjs";
const packs = [installRimba, installBlockB, installArrivalBlocks, installCpusCourt, installClubPool, installPoolBoundary, installCampusInfill, installStudentHostel, installRoadsAndPublicStop];
function applyCampusPacks(...args){return buildNow(applyCampusPacksStages(...args));}
export function* applyCampusPacksStages(T, a, context) {
 const zones = [], seen = /* @__PURE__ */ new Set(); for (const install of packs) {
  const result = install(T, a, context);
  yield;
  for (const zone of result?.zones ?? []) { if (!zone?.id || seen.has(zone.id)) throw Error("Campus pack has duplicate zone " + zone?.id); seen.add(zone.id), zones.push(Object.freeze({ ...zone })); }
 }
 return Object.freeze(zones);
}
export { applyCampusPacks };
