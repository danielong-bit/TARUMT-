import { campusProfile } from "../campus-height.mjs";
import { infillKit } from "./infill-kit.mjs";
import { addEast } from "./infill-east.mjs";
import { addSurround } from "./infill-surround.mjs";
import { addCampusRidges } from "./campus-ridges.mjs";
import {buildNow} from "../build-stages.mjs";
function installCampusInfill(T,a,context){return buildNow(campusInfillStages(T,a,context));}
export function* campusInfillStages(T, a, context) {
 const { map } = context, kit = infillKit(T, a.highRelief ? { ...a, gradePlaque: campusProfile } : a, map), zones = [];
 if(!context.dem){addCampusRidges(T, a, context); yield;}
 addSurround(kit, a, map, zones, T); yield;
 addEast(kit, a, map, zones, T); yield;
 const stats = kit.finish(); return { zones, stats };
}
export { installCampusInfill };
