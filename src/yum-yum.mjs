import { exterior } from "./block-l/exterior.mjs";
import { buildNow } from "./build-stages.mjs";
import { kit, H, PI } from "./block-l/kit.mjs";
import { building } from "./block-l/building.mjs";
import { dining } from "./block-l/dining.mjs";
import { counters, foyer } from "./block-l/counters.mjs";
import { approaches } from "./block-l/approaches.mjs";
import { frontPocket, pocketRoutes, pocketViews } from "./block-l/front-pocket.mjs";
import { traces } from "./block-l/traces.mjs";
import { threshold, forecourt, cLeg, arenaLeg } from "./block-l/placement.mjs";
const YUM_YUM_ROUTES = Object.freeze({
 "arena-to-c": [...arenaLeg.slice().reverse(), ...forecourt.slice(1), ...cLeg.slice().reverse()],
 "east-gallery": [[-43.66, 20.3], [-43.65, 19.24], [-43.66, 17.36], [-50.01, 17.36], [-49.75, 6.16], [-49.63, -9.22], [-46.21, -9.22], [-45.57, -11.45], [-45.12, -22.45], [-45.05, -23.36]],
 "east-apron": [[-39.98, -13.45], [-39.95, -5.85], [-39.94, -0.95], [-39.99, 6.12], [-39.97, 7.54], [-39.96, 15.73], [-39.96, 19.73]],
 "rear-apron": [[-62.98, -22.69], [-45.12, -22.45], [-40.31, -23.53]], "south-apron": [[-55.73, 19.06], [-45.93, 19.2], [-43.65, 19.24]],
 "centre-aisle": [[-50.01, 16.01], [-49.75, 6.16], [-49.63, -9.22], [-46.21, -9.22], [-45.57, -11.45]],
 "service-queue": [[-49.75, 6.16], [-49.75, -18.46], [-55.48, -18.46], [-55.48, -9.04], [-57.22, -9.04], [-57.22, -7.64], [-57.22, -9.04], [-55.48, -9.04], [-55.48, -18.46], [-59.59, -18.46]],
 "west-frontage": [[-55.05, -6.59], [-55.42, 7.35], [-55.73, 19.06], [-55.77, 19.98], [-55.77, 25.23], [-59.04, 25.23], [-60.79, 26.53], [-61.17, 30.32], [-62.44, 34.28], [-65.04, 38.7]],
 "bus-approach": [[-40.1, 33.29], [-42.38, 29.66], [-44.76, 24.58], [-44.85, 19.73], [-43.65, 19.24], [-43.66, 17.36], [-50.01, 17.36], [-49.75, 6.16]],
 "map-to-hall": [[threshold.x, threshold.z], [-47.08, 17.34], [-50.01, 17.34], [-49.75, 6.16], [-49.75, -19.04]], ...pocketRoutes,
 "map-to-roadside": [[threshold.x, threshold.z], ...pocketRoutes["coffee-store-to-yum"].slice(0, 3).reverse(), ...pocketRoutes["roadside-ramp"].slice(0, -1).reverse()],
 "mini-mart": [[-43.7,12.38],[-47.105,12.38],[-47.105,8.91],[-44.89,8.91],[-47.105,8.91],[-47.105,10.406],[-44.89,10.406]],
 "shop-to-coffee": [[-43.65, 19.24], [-43.51, 12.38], [-46.81, 12.38], [-45.41, 13.16], [-45.41, 17.35], [-50.01, 17.35]]
}), YUM_YUM_VIEWS = Object.freeze([
 ...pocketViews, ["led", threshold.x, threshold.z, threshold.yaw, threshold.pitch, threshold.supportId], ["dining", -49.75, 3.24, 0.088, -0.096, "yum-hall"],
 ["dining-reverse", -49.75, -13.82, PI - 0.16, -0.025, "yum-rear"], ["corner", -56.08, -19.84, H + 0.763, -0.021, "yum-rear"], ["queue", -57.26, -15.32, PI - 0.372, -0.043, "yum-rear"],
 ["shop", -45.1, 16.18, 0.39, 0.146, "yum-foyer"], ["apron", -35.15, 21.98, 1.041, 0.084, "ground"], ["bayu", -30.3, 6, 1.685, 0.064, "ground"], ["west", -67.1, 8.11, -H, 0.154, "yum-c-foot"],
 ["c-turn", -72.1, 2.65, -H, 0.088, "ground"], ["yard", -56.05, 27.3, 0.025, 0.161, "ground"], ["south", -47.5, 26.3, 0.28, 0.137, "ground"]
]);
function buildYumYum(T, a, options = {}) {
 return buildNow(yumYumStages(T,a,options));
}
export function* yumYumStages(T, a, options = {}) {
 if (options.preserveLegacySeed !== !1) for (let i = 0; i < 3; i++) a.rng?.(); const k = kit(T, a);
 yield;
 for(const install of [building,dining,counters,foyer,approaches,frontPocket,exterior,traces]){
  install(k);
  yield;
 }
 return { tick: k.finish(options.reducedMotion ?? globalThis.matchMedia?.("(prefers-reduced-motion:reduce)")?.matches ?? !1), counts: k.counts, routes: YUM_YUM_ROUTES, zones: [
  { id: "yum-yum", displayName: "Yum Yum Cafeteria", status: "photo-interior", bounds: [-61.36, -23.35, -40.79, 20.44] }
 ] };
}
export { YUM_YUM_ROUTES, YUM_YUM_VIEWS, buildYumYum };
