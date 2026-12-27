import { createRoadIndex } from "./campus-road-math.mjs";
import { mapRoad, gateLocal } from "./campus-road-plan.mjs";
const res = [[581.25, 635, 17.8, 35.3], [568, 581, 17.1, 18.2], [544.85, 648.85, 11.9, 3.3], [561, 691, 3.3, 5.6], [567, 413, 34.4, 24.9], [876, 552, 31, 27], [465, 624, 25, 25], [388, 508, 21, 25], [182, 606, 16, 26], [623, 795, 14.3, 18.3], [535, 824, 12.3, 19.3], [576, 773, 12.3, 17.3], [576, 836, 12.3, 19.3], [527, 874, 10.3, 11.3], [841, 662, 13.3, 25.3], [882, 664, 15.3, 24.3], [282, 849, 23, 20], [362, 986, 45, 35], [380, 756, 33, 13], [262, 723, 29, 16], [396, 718, 13.8, 15], [565, 493, 28, 20], [475, 407, 18, 23], [477, 510, 15, 16], [396, 658, 5, 3.2]].map(([x, z, w, d]) => [...mapRoad(x, z), w * .5, d * .5]);
const G = gateLocal(0, 0), c = Math.cos(.559), s = Math.sin(.559);
function hardscape(x, z, r, vg) {
 const u = (x - G[0]) * c - (z - G[1]) * s, v = (x - G[0]) * s + (z - G[1]) * c;
 if (vg) {
  const rt = Math.max(1.92, 3 * r);
  if (u > 15.25 && u < 16.9 && v > 3 && v < 5.06 || u > 19.6 && u < 20.66 && v > 4.3 && v < 5.04) return false;
  if (u > 11 && u < 46 && v + rt > 7.4 || u < -82 || u > 38 || Math.abs(u) < 18.45 + r || v + .045 * u > 13.62 - rt || x > 3.94 - rt && x < 13.84 + rt && z > 42.99 - rt && z < 49.06 + rt) return true;
 }
 return Math.abs(u) < 14.65 + r && v >= -9 - r && v <= 16.4 + r || Math.abs(u) < 44.2 + r && v > 33.8 - u * .045 - r && v < 46.4 - u * .045 + r || u < -12.37 + r && u > -26.7 - r && v > -1 - r && v < 15.9 + r || Math.hypot(x, Math.max(0, Math.abs(z) - 12.5)) < 31 + r || x > -41 - r && x < -12 + r && z > 29 - r && z < 50 + r || x > -15 - r && x < 16 + r && z > 36 - r && z < 47 + r || res.some(([u2, v2, w, d]) => Math.abs(x - u2) < w + r && Math.abs(z - v2) < d + r);
}
export function createRoadPlantFit({ recurve = false, open = () => true } = {}) {
 const routes = createRoadIndex({ recurve }), moved = [], chosen = [];
 const fit = (type, x, z, clr) => {
  const req = Math.min(6.3, Math.max(.36, clr)), av = routes.near([x, z], req + .15, null, "walk") || routes.near([x, z], req + .39, null, "road");
  if (!av) return chosen.push([x, z, req]), [x, z];
  const init = ((Math.imul(Math.round(x * 100), 631) ^ Math.imul(Math.round(z * 100), 997)) >>> 0) * .034, bed = type === "bed", vg = recurve && av.id === "existing-jalan-malinja" && (type === "fig" || type === "palm");
  for (let rg = 1; rg <= (vg ? 38 : 26); rg++) {
   const rad = rg * (bed ? 1.03 : .68), sp = 12 + rg * 4;
   for (let j = 0; j < sp; j++) {
    const ag = init + j * Math.PI * 2 / sp, px = x + rad * Math.cos(ag), pz = z + rad * Math.sin(ag);
    if (px <= -315 || px >= 374 || pz <= -144 || pz >= 143 || routes.near([px, pz], req + .36, null, "walk") || routes.near([px, pz], req + 1.32, null, "road") || hardscape(px, pz, req, vg) || !open(px, pz, req) || !bed && chosen.some(([a, b, r]) => Math.hypot(a - px, b - pz) < Math.max(req + r + .75, vg ? 3.35 : 0))) continue;
    return moved.push({ type, from: [x, z], to: [px, pz], road: av.id }), chosen.push([px, pz, req]), [px, pz];
   }
  }
  return [x, z];
 };
 return { fit, moved };
}
