import { campusProfile } from "../campus-height.mjs";
import { infillKit } from "./infill-kit.mjs";
import { addEast } from "./infill-east.mjs";
import { addSurround } from "./infill-surround.mjs";
import { addCampusRidges } from "./campus-ridges.mjs";
function installCampusInfill(T, a, context) {
 const { map } = context, kit = infillKit(T, a.highRelief ? { ...a, gradePlaque: campusProfile } : a, map), zones = [];
 context.dem || addCampusRidges(T, a, context), addSurround(kit, a, map, zones, T), addEast(kit, a, map, zones, T); const stats = kit.finish(); return { zones, stats };
}
export { installCampusInfill };
