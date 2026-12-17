import { MELATI_BRIDGE, ROAD_GATES } from "./campus-road-plan.mjs";
import { frame, pt } from "./campus-road-geometry.mjs";
import { MELATI_BOARDS, BOUNDARY_MARKERS, GATE_WAYFINDING } from "./campus-road-signs.mjs";
import { dist } from "./campus-road-math.mjs";
const charcoal = 3425092, galv = 7700348, glaze = 6523794, trim = 3228486, light = 15592150;
import { bayuRoof } from "../block-l/placement.mjs";
function roofLink(w) {
 const { x: cx, z: cz, angle, scale } = bayuRoof, axes = frame([cx, cz], angle), f = (u, v) => axes(u * scale, v); w.box(f, 0, 0, 3.99, 14.22, 7.05, 0.11, 13357003, 1);
 for (let i = -12; i <= 12; i++) { const c = 3.47 + i * 4e-3; w.box(f, i * 0.56, 0, 4.055, 0.026, c * 2, 0.027, 9411223, 1); }
 for (const side of [-1, 1]) {
  for (let i = 0; i < 3; i++) {
   const x = side * (7.1 + (i + 0.5) * 1.056); for (let n = 0; n < 7; n++) { const z = n - 3; w.box(f, x, z, 3.955, 1.027, 0.974, 0.057, (i + n) % 3 ? 7049883 : glaze, 1); }
   w.box(f, x + side * 0.528, 0, 3.921, 0.039, 7.08, 0.112, trim, 1);
  }
  for (let n = -3; n <= 4; n++) w.box(f, side * 8.64, n - 0.5, 3.914, 3.19, 0.054, 0.12, trim, 1); for (const x of [-8.24, 7.92]) {
   w.post(f, x, side * 3.21, 0.11, 0.155, 0.155, 3.69, 4542027, 1), w.box(f, x, side * 3.21, 3.65, 0.56, 0.19, 0.13, 6121834, 1), w.box(f, x + 0.115, side * 3.23, 1.86, 0.052, 0.051, 3.5, 6319979, 1);
   for (let j = 0; j < 3; j++) w.box(f, x + 0.09, side * 3.23, 0.65 + j * 1.29, 0.14, 0.092, 0.039, 8358532, 1);
  }
  w.box(f, 0, side * 3.21, 3.817, 20.58, 0.137, 0.24, charcoal, 1), w.box(f, 0, side * 3.49, 3.912, 20.58, 0.113, 0.17, trim, 1), w.box(f, 0, side * 3.57, 3.986, 20.58, 0.063, 0.037, 12502723, 1);
 }
 for (let i = -4; i <= 4; i++) {
  const x = i * 1.47; w.box(f, x, 0, 3.868, 0.063, 6.46, 0.154, galv, 1), i % 2 === 0 && (w.box(f, x, 0, 3.735, 0.13, 1.34, 0.065, 3620412, 1), w.box(f, x, 0, 3.69, 0.094, 1.22, 0.032, light, 1));
 }
 w.rect(f, 5.965, 0, 2.98, 6.08, 0.082, 11184542), w.rect(f, 7.826, 0, 1.06, 5.83, 0.068, 10395281), w.rect(f, -8.36, 0, 2.67, 5.72, 0.068, 10526098);
 for (const side of [-1, 1]) for (let i = 0; i < 6; i++) { const z = i - 2.5; w.line(f(side * 7, z), f(side * 9.51, z), 0.019, 0.095, 7765621); }
}
function melati(w, a) {
 for (let i = 0; i < 3; i++) {
  const p = MELATI_BRIDGE[i], e2 = MELATI_BRIDGE[i + 1], L2 = dist(p, e2), f2 = frame(p, Math.atan2(e2[0] - p[0], e2[1] - p[1])), begin = i === 0 ? 1.67 : 0, end = i === 2 ? L2 - 0.03 : L2, span = end - begin, mid = (end + begin) / 2, count = Math.ceil(span / 4.1);
  w.box(f2, 0.1, mid, 2.77, 3.62, span + 0.2, 0.09, 6581612, 1); for (const u of [-1.6, -0.42, 0.78, 1.8]) w.box(f2, u, mid, 2.693, 0.046, span + 0.09, 0.071, 5266780, 1);
  for (let j = 0.18; j < span - 0.02; j += 0.185) w.box(f2, 0.1, begin + j, 2.715, 3.6, 0.026, 0.027, 5265754, 1); for (let j = 0; j < count; j++) {
   const l = begin + (j + 0.16) * span / count, foot = w.graded ? -0.065 : 0.09;
   w.post(f2, -1.47, l, foot, 0.118, 0.13, 2.69 - foot, 5397593, 1), w.box(f2, 0.1, l, 2.652, 3.59, 0.099, 0.11, 5463388, 1), w.box(f2, -0.3, l, 2.582, 1.04, 0.143, 0.046, 5397342, 1), w.box(f2, -0.3, l, 2.542, 0.96, 0.129, 0.031, 13225930, 1);
   const pipe = w.graded ? foot : 0.05;
   if (w.box(f2, -1.61, l, (2.67 + pipe) / 2, 0.039, 0.04, 2.67 - pipe, 4411726, 1), w.rect(f2, 0, l, 3.06, 0.025, w.graded ? 0.014 : 0.106, 7370609), j % 2 === 0) {
    w.box(f2, 0.23, l + 1.14, 2.83, 2.75, 1.61, 0.058, 3161932, 1); for (const u of [-1.09, -0.63, -0.17, 0.29, 0.75, 1.21, 1.55]) w.box(f2, u, l + 1.14, 2.864, 0.014, 1.6, 9e-3, 5730939, 1);
   }
  }
  for (let cut = begin + 0.55; cut < end - 0.55; cut += 1.9) { const base = w.graded ? -0.065 : 0; w.box(f2, -1.77, cut, (1.62 + base) / 2, 0.055, 0.055, 1.62 - base, 4346442, 1); }
  for (const y of [0.31, 0.66, 1.04, 1.42]) w.box(f2, -1.77, mid, y, 0.027, span, 0.023, 3819587, 1); w.rect(f2, 2.98, mid, 2.68, span, 5e-3, 7702603);
 }
 for (const b2 of MELATI_BOARDS) {
  const f2 = frame([b2.x, b2.z], b2.yaw); w.box(f2, 0, -0.036, b2.y, b2.width + 0.033, 0.054, b2.height + 0.025, 3558215, 1); for (const side of [-1, 1]) {
   const u = side * (b2.width * 0.5 - 0.147); w.box(f2, u, -0.036, 2.619, 0.028, 0.037, 0.234, 4806231, 1), w.box(f2, u, -0.036, 2.512, 0.084, 0.057, 0.038, 7502197, 1);
  }
  const [x2, z2] = f2(0, -0.072); a.sign?.(b2.back, x2, b2.y, z2, b2.width, b2.height, { background: b2.bg, yaw: b2.yaw + Math.PI });
 }
 const f = frame([-211.78, -25.74], Math.PI * 0.26); w.box(f, 0, -0.053, 2.35, 3.31, 0.062, 0.474, 3691341, 1); const [x, z] = f(0, -0.094);
 a.sign?.("GATE 3  \xB7  RED BRICKS", x, 2.35, z, 3.3, 0.45, { background: "#38534d", yaw: Math.PI * 1.26 });
 const [b, e] = MELATI_BRIDGE, L = dist(b, e), beam = frame(b, Math.atan2(e[0] - b[0], e[1] - b[1])), t = 1.67 + 0.16 * (L - 1.67) / Math.ceil((L - 1.67) / 4.1);
 for (const [u, v] of [[-1.42, 0.24], [1.42, -1.57]]) {
  const start = beam(v, t), end = f(u, -0.064), h = frame(start, Math.atan2(end[0] - start[0], end[1] - start[1])), d = dist(start, end);
  w.box(h, 0, d * 0.5, 2.624, 0.048, d + 0.028, 0.054, 4542802, 1), w.box(f, u, -0.06, 2.574, 0.045, 0.054, 0.105, 4081990, 1);
 }
}
function markers(w, a, index) {
 for (const [number, x, z] of BOUNDARY_MARKERS) {
  const g = ROAD_GATES.find((b) => b.number === number), f = frame([x, z], g.bearing); if (!index.near([x, z], 0.39)) {
   w.post(f, 0, 0, 0.015, 0.42, 0.41, 1.45, 11644580, 1), w.box(f, 0, 0, 1.504, 0.51, 0.5, 0.1, 4609366, 1), w.box(f, 0, 0, 1.087, 0.88, 0.45, 0.49, 3426630, 1); for (const side of [-1, 1]) {
    const p = f(0, side * 0.241);
    a.sign?.("GATE " + g.number, p[0], 1.08, p[1], 0.83, 0.37, { background: "#344946", color: "#f6f0da", yaw: g.bearing + (side > 0 ? 0 : Math.PI), subtitle: GATE_WAYFINDING[number] });
   }
  }
 }
}
function signs(w, a) {
 if (w.graded && a.box && a.sign && a.mat) {
  const finish = a.mat("Rimba / guide mount", "#35433b"); a.box(-120.36, 2.685, 4, 1.93, 0.444, 0.064, finish); for (const side of [1, -1]) a.sign(
   side > 0 ? "<  DK 1\u20138" : "<  THE RIMBA", -120.36, 2.685, 4 + 0.035 * side, 1.86, 0.383, { yaw: side > 0 ? 0 : Math.PI, background: "#394b42", color: "#eee6ce" }
  );
 }
 if (w.graded) {
  const f = frame([-74.19, 5.68]); w.post(f, 0, 0, 9e-3, 0.066, 0.066, 1.85, 5395278, 1, !1);
  for (let i = 0; i < 7; i++) w.box(f, 0, 0, 0.15 + i * 0.185, 0.068, 0.068, 0.124, i % 2 ? 4869449 : 13749436, 1); const sheet = (u, y) => pt(f(u, 0.043), y);
  w.face([sheet(0, 1.52), sheet(0.333, 1.853), sheet(0, 2.186), sheet(-0.333, 1.853)], 3882288, 1); const panel = (u, y) => pt(f(u, 0.046), y);
  w.face([panel(0, 1.543), panel(0.31, 1.853), panel(0, 2.163), panel(-0.31, 1.853)], 14593608, 1), w.face([panel(-0.169, 1.81), panel(0.169, 1.81), panel(0.096, 1.888), panel(-0.091, 1.888)], 3421995, 1);
 }
 for (const [x, z, ang] of [[-40.98, 2.11, 1.2], [-30.54, -9.7, 4.7]]) {
  const f = frame([x, z], ang); w.post(f, 0, 0, 4e-3, 0.055, 0.055, 1.85, 5331028, 1, !1), w.box(f, 0, 0.025, 1.75, 0.46, 0.021, 0.46, 14855743, 1);
  const a1 = pt(f(-0.16, 0.052), 1.68), b = pt(f(0.16, 0.052), 1.68), c = pt(f(0.078, 0.052), 1.793), d = pt(f(-0.078, 0.052), 1.793); w.face([a1, b, c, d], 2436396, 1);
 }
}
function createRoadFixtures(w, a, index) { roofLink(w), melati(w, a), markers(w, a, index), signs(w, a); }
export { createRoadFixtures };
