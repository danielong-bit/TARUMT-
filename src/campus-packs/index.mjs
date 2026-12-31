import {buildNow} from "../build-stages.mjs";
import { installRimba } from "./rimba.mjs";
import { installBlockB } from "./block-b.mjs";
import { installArrivalBlocks } from "./campus-arrivals.mjs";
import { installCpusCourt } from "./cpus.mjs";
import { campusInfillStages } from "./campus-infill.mjs";
import { campusRoadStages } from "./campus-roads.mjs";
import { buildGateBusStop } from "../gate-bus-stop.mjs";
import { buildArenaPublicStreet } from "../arena-public-street.mjs";
import { buildSecondaryGateFrontages } from "./secondary-gates.mjs";
function* installRoadsAndPublicStop(T, a, context) {
 const result = yield* campusRoadStages(T, a, context);
 yield;
 if (result.routes.recurve) {
  const bend = result.routes.byId.get("malinja-bend");
  buildGateBusStop(T, a, bend); yield;
  buildArenaPublicStreet(T, a, bend); yield;
 }
 if (T.InstancedMesh && a.highRelief !== false) buildSecondaryGateFrontages(T,a,result.routes);
 return result;
}
import { installClubPool } from "./club-pool.mjs";
import { installPoolBoundary } from "./pool-boundary.mjs";
import { installStudentHostel } from "./hostel.mjs";
const packs = [installRimba, installBlockB, installArrivalBlocks, installCpusCourt, installClubPool, installPoolBoundary, campusInfillStages, installStudentHostel, installRoadsAndPublicStop];
function applyCampusPacks(...args){return buildNow(applyCampusPacksStages(...args));}
export function* applyCampusPacksStages(T, a, context) {
 const zones = [], seen = /* @__PURE__ */ new Set(); for (const install of packs) {
  const result = install===campusInfillStages||install===installRoadsAndPublicStop
   ? yield* install(T,a,context) : install(T,a,context);
  yield;
  for (const zone of result?.zones ?? []) { if (!zone?.id || seen.has(zone.id)) throw Error("Campus pack has duplicate zone " + zone?.id); seen.add(zone.id), zones.push(Object.freeze({ ...zone })); }
 }
 return Object.freeze(zones);
}
export { applyCampusPacks };
