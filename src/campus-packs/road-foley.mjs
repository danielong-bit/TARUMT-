import { createRoadIndex } from "./campus-road-math.mjs";
import { bayuRoof } from "../block-l/placement.mjs";
const routes = createRoadIndex({ recurve: !0 }), roofs = [
 // x, z, eave width/depth, covered ground at either side of the road
 [bayuRoof.x, bayuRoof.z, 20.6 * bayuRoof.scale, 7.05, bayuRoof.angle],
 // Block L to Arena
 [-48.92, 3.22, 16.2, 33.55], [-53.4, -14.7, 16, 17.3],
 // Block L
 [-61.11, 8.11, 11.9, 2.72], [-66.93, 5.62, 2.43, 6.87],
 // covered C dogleg
 [-78.36, 79.56, 4.53, 37.4],
 // campus bus arcade
 [-96.2, 120, 18.07, 18.2], [-127.25, 53.065, 2.44, 6.91]
 // installed CITC + Block A
], peak = (d) => { const t = Math.min(1, Math.max(0, 0.5 - d / 0.85)); return t * t * (3 - 2 * t); }, c = Math.cos(0.559), s = Math.sin(0.559);
function kitchenFoley(u, v) {
 const dining = Math.max(1.658 - u, v - 13.12, 0.04 - v), hood = Math.max(0.99 - u, 3.869 - v, v - 7.111), west = Math.max(-7.574 - u, u + 2.222, 0.52 - v, v - 6.724), rear = Math.max(-7.506 - u, u - 1.6455, 6.875 - v, v - 12.739), roof = peak(Math.min(dining, hood, west, rear));
 return { roof, surface: u >= 2.216 && v >= 0.719 ? "tile" : roof > 0.5 ? "roofed-concrete" : "concrete" };
}
function roadFoley(x, z) {
 if (x >= 69.74 && x <= 87.74 && z >= -79.94 && z <= -66.94) return kitchenFoley(x - 77.42, z + 79.94); if (x > -192.11 && x < -177.13) {
  const hall = Math.min(7.487 - Math.abs(x + 184.62), 12.4855 - Math.abs(z + 6.46)), pavilion = 2.07 - Math.max(Math.abs(x + 189.47), Math.abs(z - 15.97)), inset = Math.max(hall, pavilion);
  if (inset > 1e-3) return { roof: peak(0.425 - 1.6 * inset), surface: "tile" };
 }
 const p = [x, z], dx = x + 19.04, dz = z - 53.38, u = c * dx - s * dz, v = s * dx + c * dz, apron = Math.abs(u) < 14.05 && v > -7.75 && v < 15.35, lot = x > -102.17 && x < -78.84 && z > 62.07 && z < 99.81, platform = x > -80.23 && x < -76.28 && z > 60.86 && z < 98.26;
 let roof = peak((Math.hypot(u / 10.1, v / 3.65) - 1) * 3.65); for (const [cx, cz, w, d, angle = 0] of roofs) {
  const u2 = x - cx, v2 = z - cz, cc = Math.cos(angle), ss = Math.sin(angle); roof = Math.max(roof, peak(Math.max(Math.abs(cc * u2 - ss * v2) - w / 2, Math.abs(ss * u2 + cc * v2) - d / 2)));
 }
 let surface; if (x > -56.83 && x < -45.9 && z > -6.51 && z < 18.4 || x > -61.28 && x < -46.18 && z > -23.3 && z <= -6.51) surface = "tile";
 else if (platform) surface = "roofed-concrete";
 else if (apron || lot || routes.near(p, 0, null, "road")) surface = "asphalt";
 else if (roof > 0.5 || routes.near(p, 0, null, "walk")) surface = roof > 0.5 ? "roofed-concrete" : "concrete";
 else {
  const shoulder = routes.near(p, 2.2, null, "road");
  shoulder && shoulder.nearest(p).distance < shoulder.half + (shoulder.shoulder ?? 1.32) ? surface = "concrete" : x > -114 && x < -102.4 && z > 64 && z < 99 && (surface = "grass");
 }
 return { roof, surface };
}
export { roadFoley };
