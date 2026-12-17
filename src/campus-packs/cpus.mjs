import { workshop, sides } from "../teaching-courts/bay-kit.mjs";
import { plantCourt } from "./cpus-garden.mjs";
const CPUS_ANCHOR = Object.freeze([262, 727.5]), grid = [-14.28, -9.52, -4.76, 0, 4.76, 9.52, 14.28], pitch = 3.18, tint = ["#515c5c", "#4d5b5a", "#49595d", "#455051", "#5c6159"], cast = "#dad8ce", aluminium = "#bbbcb5", label = "Block H \xB7 CPUS garden", fallbackMap = (u, v) => [(u - 725) * 0.34, (v - 625) * 0.34];
function roof(k, s) {
 const z0 = 5.4 * s, peak = 9.71 + 1.09, span = 3.36; k.box(0, 9.71 - 0.12, z0, 30.06, 0.24, 2 * span, cast, "stone"); for (const side of sides) {
  const low = z0 + span * side, a = [-15.03, 9.71, low], b = [15.03, 9.71, low], c = [15.03, peak, z0], d = [-15.03, peak, z0];
  k.face(side > 0 ? [a, b, c, d] : [b, a, d, c], "#714942", "paint", "scene", [0.8, 0.79, 1, 1]), k.box(0, 9.71 - 0.064, low, 30.07, 0.22, 0.085, "#a89f90"); const ribs = k.lite ? 26 : 50;
  for (let i = 0; i < ribs; i++) { const x = -14.86 + 29.72 * i / (ribs - 1); k.beam([x, 9.71 + 0.018, low], [x, peak + 0.018, z0], 0.038, "#875955"); }
 }
 k.box(0, peak, z0, 30.18, 0.135, 0.14, "#79564e"); for (const side of sides) {
  const x = 15.107 * side, end = [[x, 9.71 - 0.27, z0 + span], [x, 9.71 - 0.27, z0 - span], [x, peak + 0.046, z0]];
  k.face(side === 1 ? end : [end[1], end[0], end[2]], "#d6d2c7", "stone", "scene", 1, [0, 0, 4.2, 1]);
  for (const t of sides) k.beam([x, 9.71 + 0.016, z0 + span * t], [x, peak + 0.046, z0], 0.142, "#d0d0c7", "stone", "scene", 0.2);
 }
}
function bay(k, s, x, j, row) {
 const y = row * pitch + 0.113, side = s === 1 ? "N" : "S", reverse = s === 1 ? "S" : "N", front = (u, h, w, d, c, off = 0.043, kind = "paint", shade = 1) => k.plane(side, u, h, s * (4.72 - off), w, d, c, kind, "scene", shade), outside = (u, h, w, d, c, off = 0.035) => k.plane(reverse, u, h, s * (8.18 + off), w, d, c), door = (j + row + (s === 1 ? 1 : 0)) % 2 ? 1 : -1, center = x - 0.52 * door;
 front(center, y + 1.46, 3.65, 1.6, "#716f69", 0.026); for (let pane = 0; pane < 5; pane++) {
  const u = center + (pane - 2) * 0.703;
  front(u, y + 1.46, 0.675, 1.49, tint[(row + pane + j) % tint.length], 0.039, "paint", [1.21, 1.14, 0.56, 0.62]), row === 0 && pane % 2 === 0 && front(u, y + 2.058, 0.677, 0.219, "#657577", 0.053, "paint", [1, 0.9, 0.5, 0.55]);
 }
 for (let pane = 0; pane <= 5; pane++) { const u = center + (pane - 2.5) * 0.703; front(u, y + 1.46, 0.042, 1.53, aluminium, 0.074); }
 for (const h of [0.694, 1.91, 2.214]) k.box(center, y + h, s * 4.653, 3.59, 0.046, 0.04, aluminium); k.box(center, y + 0.673, s * 4.639, 3.66, 0.065, 0.126, "#bab8af", "stone");
 const dx = x + door * 1.812;
 if (front(dx, y + 1.124, 1.028, 2.25, "#857f76", 0.026), front(dx, y + 1.014, 0.893, 2.016, "#c6b6a1", 0.04, "paint", [0.77, 0.78, 1, 1]), front(dx, y + 0.056, 0.892, 0.1, "#7a766e", 0.047), front(dx, y + 2.121, 0.897, 0.162, "#35413f", 0.05), front(dx, y + 1.89, 0.184, 0.076, "#2c3237", 0.058), row === 0 && (k.box(dx - door * 0.346, y + 0.902, s * 4.61, 0.066, 0.08, 0.116, "#cfcfc7", "metal"), j % 2 === 1)) {
  front(dx, y + 1.392, 0.38, 0.42, "#3a3d40", 0.058); for (let l = 0; l < 5; l++) front(dx, y + 1.523 - l * 0.056, 0.26 - l % 2 * 0.081, 0.014, "#e3d9bf", 0.066);
 }
 outside(x, y + 1.876, 4.63, 1.082, "#292f31", 0.038); for (let l = 0; l < 7; l++) outside(x + (l - 3) * 0.637, y + 1.868, 0.582, 1, tint[(j + l) % tint.length], 0.052);
 for (let l = 0; l <= 7; l++) outside(x + (l - 3.5) * 0.637, y + 1.867, 0.041, 1.09, "#b7bebb", 0.073);
 k.box(x, y + 1.314, s * 8.274, 4.7, 0.066, 0.246, "#ccc7b8", "stone"), k.box(x, y + 2.436, s * 8.237, 4.7, 0.053, 0.12, "#c8c4b5", "stone");
}
function wing(k, s) {
 const { box, solid, plane } = k; solid(0, 4.806, s * 6.45, 29.16, 9.59, 3.46, "#f4e5cc", "stone"); for (const p of sides) box(p * 14.58, 4.82, s * 6.47, 0.076, 9.48, 3.52, "#dbcabd", "brick");
 box(0, 0.042, s * 3.669, 29.23, 0.118, 2.3, "#afaba2", "stone"), plane("U", 0, 0.104, s * 3.668, 29.23, 2.285, "#f0f0e9", "tile", "scene", [0.72, 0.71, 0.88, 0.86]), box(0, 0.036, s * 2.403, 29.15, 0.031, 0.225, "#2e312a"), box(0, 0.054, s * 2.488, 29.15, 0.026, 0.06, "#736e60"), box(0, 0.062, s * 2.28, 29.15, 0.053, 0.076, "#a8a599", "stone"), box(0, 0.137, s * 4.68, 29.06, 0.093, 0.091, "#aaa398");
 for (const row of [0, 1, 2]) {
  const y = row * pitch; for (let j = 0; j < grid.length - 1; j++) bay(k, s, (grid[j] + grid[j + 1]) / 2, j, row);
  for (const x of grid) box(x, 2.94 + y, s * 3.59, 0.144, 0.2, 2.74, "#dddace", "stone");
  row && (box(0, y + 2.611, s * 4.617, 28.82, 0.033, 0.047, "#a84a38"), box(0, y + 6e-3, s * 3.615, 29.19, 0.218, 2.82, "#dedbd1", "stone"), box(0, y + 0.182, s * 2.457, 29.19, 0.244, 0.183, cast, "stone"), box(0, y + 0.719, s * 2.457, 29.19, 0.646, 0.183, cast, "stone"), box(0, y + 1.044, s * 2.457, 29.2, 0.044, 0.197, "#e9e5dd"), box(0, y - 0.026, s * 8.252, 29.13, 0.134, 0.331, "#d1d0c2", "stone"));
 }
 for (let i = 0; i < grid.length; i++) {
  const x = grid[i];
  if (solid(x, 4.8, s * 2.444, 0.255, 9.48, 0.259, cast, "stone"), k.contact(x, s * 2.632, 0.914, 1.09, 0.108), box(x, 0.143, s * 2.444, 0.262, 0.129, 0.278, "#c7c5b9", "stone"), box(x, 4.8, s * 8.214, 0.125, 9.41, 0.127, "#c5bfb0", "stone"), i % 2 === 0) {
   k.ring(x + 0.047, 4.8, s * 2.256, 0.061, 9.28, "#d8d3c6", "paint", 7), k.beam([x + 0.047, 0.185, s * 2.256], [x + 0.047, 0.102, s * 2.078], 0.108, "#c3bdb0");
   for (const h of [0.786, 3.844, 7.183, 8.983]) box(x + 0.047, h, s * 2.258, 0.144, 0.043, 0.148, "#938e83");
  }
 }
 box(0, 2.585, s * 4.617, 28.72, 0.036, 0.047, "#a44532"); for (let i = 0; i < 6; i++) {
  const x = grid[i] + 2.38; i % 2 === 0 && box(x + 2.17, 2.735, s * 4.608, 0.044, 0.362, 0.054, "#a44532"), box(x, 2.698, s * 3.812, 3.42, 0.071, 0.163, "#bcb9a8");
  for (const n of [-1, 0, 1]) box(x + n * 1.37, 2.836, s * 3.812, 0.019, 0.238, 0.02, "#675e52"); plane("D", x, 2.655, s * 3.813, 2.98, 0.095, "#ebe8d1", "glow", "present");
 }
 roof(k, s);
}
function link(k, s, a) {
 const { box, solid } = k, mid = s * 10.87; for (const row of [1, 2, 3]) {
  const y = pitch * row; box(mid, y, 0, 2.89, 0.211, 4.69, "#d4d1c8", "stone");
  for (const d of sides) { if (row === 3) continue; const x = mid + 1.37 * d; box(x, y + 0.707, 0, 0.121, 0.61, 4.76, cast, "stone"), box(x, y + 0.164, 0, 0.131, 0.278, 4.76, cast, "stone"); }
 }
 solid(mid, 4.849, 0, 2.174, 9.58, 1.704, "#daccc3", "brick"); for (const end of sides) {
  const x = mid + 1.12 * end; box(x, 4.84, 0, 0.118, 9.54, 1.624, "#524a40"); for (const edge of sides) box(x + end * 0.084, 4.836, edge * 0.825, 0.173, 9.58, 0.208, "#e5ded1", "stone");
  const count = k.lite ? 28 : 48;
  for (let i = 0; i < count; i++) k.plane(end > 0 ? "E" : "W", x + end * 0.165, 0.192 + i * 9.295 / (count - 1), 0, 1.488, 9.19 / (count * 2), "#a39c8f", "paint", "scene", [0.7, 0.76, 1.21, 1.17]);
 }
 s < 0 && box(mid + 1.353, 4.824, 0, 0.192, 9.534, 1.966, "#ccbfb6", "brick"), box(mid, 9.774, 0, 2.883, 0.206, 4.56, "#d2cabc", "stone"); const u = mid + 1.503 * s;
 box(u, 3.78, 0, 0.092, 0.645, 2.705, "#303636"), a.sign?.(
  "BLOCK H  \xB7  CPUS", k.origin[0] + u + 0.051 * s, 3.78, k.origin[1], 2.61, 0.583, { yaw: s * Math.PI * 0.5, background: "#35443e", color: "#fff8df" }
 );
}
function approach(k, s) {
 const { box, plane } = k, x = 17.42 * s; for (const sign of sides)
  box((13.49 + sign * 0.596) * s, 0.043, 0, 1.14, 0.071, 5.04, "#bbb7ab", "stone");
 box(x, 0.043, -3.22, 2.457, 0.072, 12.09, "#bdb3a0", "stone"); for (let j = 0; j < 8; j++) plane("U", x, 0.082, -8.58 + 1.514 * j, 2.402, 1.458, j % 3 ? "#bdb7ac" : "#c6c1b6", "stone");
 for (const d of sides)
  box(16.527 * s, 0.044, d * 3.589, 3.81, 0.088, 2.176, "#beb7a6", "stone"), plane("U", 16.527 * s, 0.092, d * 3.589, 3.82, 2.156, "#e2dfd7", "tile"), box(14.7 * s, 0.097, d * 3.58, 0.207, 0.041, 2.216, "#999587", "stone");
}
function installCpusCourt(T, a, { map = fallbackMap, lite = a.lite ?? !1, recordOccluder } = {}) {
 const kit = workshop(T, { ...a, lite }, { recordOccluder }), origin = map(...CPUS_ANCHOR), k = kit.district("CPUS \xB7 Block H", origin, 20260727); for (const s of sides)
  wing(k, s), link(k, s, a), approach(k, s);
 plantCourt(k), k.finish(); const [x, z] = origin;
 return { ...kit.finish(), zones: [{ id: "cpus-court", displayName: label, status: "photo-exterior", bounds: [x - 14.65, z - 8.23, x + 14.65, z + 8.23] }] };
}
export { CPUS_ANCHOR, installCpusCourt };
