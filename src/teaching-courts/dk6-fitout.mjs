import { sides, tau } from "./bay-kit.mjs";
import { ceilingLamp, vine } from "./fixtures.mjs";
const lid = 4.63, alloy = "#b9c2c7", charcoal = "#2e323b", black = "#212331";
function walls(k, ix, iz, door) {
 const join = (x) => 2.64 + 1.04 * Math.max(0, x + 1.03) / (ix + 1.03); let walked = 0;
 function wall(x, z, dx, dz, r, isDoor = !1) {
  const pt = (u, y, t) => [x + dx * u - dz * t, y, z + dz * u + dx * t], runs = isDoor ? [[-r, -door - 0.94], [-door + 0.94, r]] : [[-r, r]]; for (const [a, b] of runs) {
   const cap = (u) => join(x + dx * u), h = Math.max(cap(a), cap(b)), pivot = dx ? (-1.03 - x) / dx : NaN, points = a < pivot && pivot < b ? [a, pivot, b] : [a, b];
   for (let j = 1; j < points.length; j++) {
    const lo = points[j - 1], hi = points[j]; k.face( [pt(lo, 0.121, 8e-3), pt(hi, 0.121, 8e-3), pt(hi, cap(hi), 8e-3), pt(lo, cap(lo), 8e-3)], "#c6cbd0", "paint", "scene", [0.62, 0.62, 1, 1] );
   }
   k.face([pt(a, 0.121, 0.014), pt(b, 0.121, 0.014), pt(b, 0.211, 0.014), pt(a, 0.211, 0.014)], "#7b7f83"); const step = k.lite ? 0.081 : 0.046; for (let y = 0.229; y < h - 0.018; y += step) {
    const top = Math.min(h - 0.011, y + step * 0.45), cut = top > 2.62 ? (top - 2.62) * (ix + 1.03) / 1.04 - 1.03 : -1 / 0, lo = dx === 1 ? Math.max(a, cut - x) : a, hi = dx === -1 ? Math.min(b, x - cut) : b;
    hi - lo > 1e-3 && k.face( [pt(lo, y, 0.011), pt(hi, y, 0.011), pt(hi, top, 0.011), pt(lo, top, 0.011)], "#979fa6", "paint", "scene", [0.59, 0.59, 1, 1] );
   }
   const n2 = Math.max(1, Math.round((b - a) / 0.81)); for (let i = 0; i <= n2; i++) {
    const p = a + 0.019 + (b - a - 0.038) * i / n2; k.face(
     [pt(p - 0.013, 0.137, 0.018), pt(p + 0.013, 0.137, 0.018), pt(p + 0.013, cap(p + 0.013), 0.018), pt(p - 0.013, cap(p - 0.013), 0.018)], "#e5e6e2", "paint", "scene", [0.8, 0.85, 1, 0.93]
    );
   }
  }
  const n = k.lite ? 18 : 32, edge = (u) => {
   const a = (walked + r + u) * tau / (4 * (ix + iz)), low = join(x + dx * u), span = lid - low, f = 0.275 + 0.236 * Math.cos(a * 7 - 1.07), g = f + (0.57 + 0.386 * Math.sin(a * 5 + 1.69)) * (1 - f);
   return [low - 9e-3, low + 0.021, low + span * f, low + span * g, lid].map((y) => pt(u, y, 0.022));
  }, hues = ["#7b8995", "#81b6de", "#254c91", "#b9c8da"]; let previous = edge(-r);
  for (let j = 1; j <= n; j++) { const next = edge(-r + 2 * r * j / n); for (let i = 0; i < 4; i++) k.face([previous[i], next[i], next[i + 1], previous[i + 1]], hues[i]); previous = next; }
  walked += r * 2;
 }
 wall(-ix, 0, 0, -1, iz), wall(0, -iz, 1, 0, ix), wall(ix, 0, 0, 1, iz), wall(0, iz, -1, 0, ix, !0);
}
function ceiling(k, ix, iz) {
 const w = ix / 6, d = iz / 6; k.plane("D", 0, lid, 0, 2 * ix, 2 * iz, "#bfc2bb"); for (let i = -6; i < 6; i++) for (let j = -6; j < 6; j++)
  ((i + 1) % 4 === 0 || i % 4 === 0) && k.plane("D", (i + 0.5) * w, lid - 4e-3, (j + 0.5) * d, w - 0.012, d - 0.012, "#616e77");
 for (let i = -5; i < 6; i++)
  k.plane("D", i * w, lid - 7e-3, 0, 0.012, iz * 2, "#858d8d"), k.plane("D", 0, lid - 0.01, i * d, ix * 2, 0.012, "#858d8d");
 for (const x of [-4 * w, 0, 4 * w]) for (const z of [-3.5 * d, 0.5 * d, 3.5 * d])
  ceilingLamp(k, x, lid - 0.042, z, 1.187, 0.562);
 for (const x of [-2 * w, 2 * w]) for (const z of [-2 * d, 2 * d])
  if (k.box(x, lid - 0.042, z, 0.826, 0.079, 0.826, "#d7d4c9"), k.plane("D", x, lid - 0.086, z, 0.716, 0.716, "#605f58"), k.plane("D", x, lid - 0.089, z, 0.573, 0.573, "#c8c7bc"), !k.lite) for (const s of sides)
   k.plane("D", x + s * 0.328, lid - 0.09, z, 0.014, 0.675, alloy), k.plane("D", x, lid - 0.091, z + s * 0.328, 0.644, 0.014, alloy);
}
function front(k, ix, y) {
 const x = -ix + 0.169, z = -0.44; k.box(x, 4.41, z, 0.127, 0.131, 2.912, "#d2d7d5"); for (const s of sides) k.box(x, 4.523, z + s * 1.26, 0.067, 0.209, 0.046, "#838d93");
 k.box(x, 3.235, z, 0.039, 2.238, 2.81, charcoal), k.box(x, 2.097, z, 0.078, 0.055, 2.823, black), k.plane("E", x + 0.023, 3.235, z, 2.727, 2.156, "#dfdfd8"), k.plane("E", x + 0.028, 3.235, z, 2.685, 1.538, "#b6cbd2", "glow", "present");
 const draw = (u, v, w, h, tint) => k.plane("E", x + 0.031, v, z - u, w, h, tint, "glow", "present"); draw(-0.922, 3.773, 0.562, 0.062, "#416988");
 for (let i = 0; i < 3; i++) draw(-0.924 + i * 0.037, 3.6 - i * 0.082, 0.554 - i * 0.077, 0.022, "#688795"); for (let n = 0; n < 3; n++) {
  const a = 0.71 - n * 0.151, b = 0.447 - 0.091 * n, u = 0.403; for (const s of sides)
   draw(u + s * a, 3.217, 0.014, b * 2, "#45617a"), draw(u, 3.217 + s * b, 2 * a - 0.014, 0.014, "#45617a");
 }
 const wx = -ix + 0.299, wz = 2.102;
 k.box(wx, y + 1.544, wz, 0.065, 1.246, 2.036, alloy), k.plane("E", wx + 0.035, y + 1.544, wz, 1.974, 1.186, "#eeefed"), k.box(wx + 0.068, y + 0.925, wz, 0.103, 0.023, 1.872, alloy);
 for (const s of sides) {
  const leg = wz + s * 0.82; k.box(wx, y + 0.544, leg, 0.037, 0.911, 0.043, alloy), k.box(wx, y + 0.091, leg, 0.465, 0.036, 0.052, alloy);
  for (const t of sides) k.box(wx + 0.186 * t, y + 0.037, leg, 0.058, 0.074, 0.059, charcoal); k.box(wx + 0.082, y + 0.943, wz + 0.091 * s, 0.022, 0.017, 0.128, s > 0 ? "#436190" : "#904150");
 }
 k.block(wx, wz, 0.49, 2.06), k.contact(wx, wz, 0.579, 2.156, y + 5e-3); const px = -2.748, pz = -0.436, wood = "#ddac7e"; k.solid(px, y + 0.53, pz, 0.582, 1.06, 0.726, wood, "wood");
 for (const side of sides) k.box(px + side * 0.292, y + 0.551, pz, 0.022, 1.1, 0.743, wood, "wood");
 if (k.box(px, y + 1.086, pz, 0.626, 0.047, 0.77, "#bb8d65", "wood"), k.plane("E", px + 0.307, y + 0.472, pz, 0.71, 0.071, charcoal), k.plane("E", px + 0.307, y + 0.278, pz, 0.71, 0.034, charcoal), k.contact(px, pz, 0.813, 0.911, y + 5e-3), k.box(px, y + 1.129, pz, 0.172, 0.038, 0.231, black), k.box(px, y + 1.226, pz, 0.047, 0.19, 0.039, charcoal), k.box(px, y + 1.359, pz, 0.072, 0.304, 0.469, black), k.plane("W", px - 0.039, y + 1.359, pz, 0.44, 0.274, "#607a85", "glow", "present"), !k.lite) {
  for (let i = 0; i < 8; i++) k.plane("E", px + 0.038, y + 1.41, pz - 0.084 + 0.024 * i, 0.01, 0.051, "#585963"); for (let i = 0; i < 2; i++) {
   const path = [
    [0, 1.277, 0.093], [0.104, 1.122, 0.342], [0.17, 1.121, 0.403], [0.184, 0.624, 0.426], [0.128, 0.197, 0.438], [0.131, 0.017, 0.524], [-0.148, 0.017, 0.55], [-0.403, 0.017, 0.397],
    [-0.486, 0.016, 0.243]
   ].map(([a, b, c]) => [px + a - i * 0.063, y + b, pz + c + i * 0.027]); for (let j = 1; j < path.length; j++) k.beam(path[j - 1], path[j], 9e-3, black);
  }
 }
}
function fitDk6(k, ix, iz, door, floor) { walls(k, ix, iz, door), ceiling(k, ix, iz), front(k, ix, floor), vine(k, 3.369, 4.504, iz - 0.054, 1.55, "N"); }
export { fitDk6 };
