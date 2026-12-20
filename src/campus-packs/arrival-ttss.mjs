import { labelRect } from "./arrival-materials.mjs";
const cream = 16513782, pale = 15394520, teal = 7838103, iron = 3884614, dark = 3421494, grey = 7433571, red = 15757629, FRONT = 6.63, R = 22.85, LEVEL = 2.44, GROUND = 3.64, UPPER = GROUND + 5 * LEVEL, sweep = (u, t = 0) => [R * Math.sin(u / R) + t * Math.sin(u / R), FRONT - R + (R + t) * Math.cos(u / R)];
function facade(k) {
 const { surface, box, face, label, beam, inLayer, lite } = k, a = -9.27, b = 7.56;
 function band(u, v, low, high, outer, col, inner = null, style = "wall") {
  const n2 = Math.max(1, Math.ceil((v - u) / (lite ? 1.33 : 0.865))); for (let j = 0; j < n2; j++) {
   const left = u + (v - u) * j / n2, right = u + (v - u) * (j + 1) / n2, A = (Y, D = outer) => {
    const [x2, z2] = sweep(left, D); return [x2, Y, z2];
   }, B = (Y, D = outer) => {
    const [x2, z2] = sweep(right, D); return [x2, Y, z2];
   };
   surface(style, [A(low), B(low), B(high), A(high)], col, [0.36 * j, 0, 0.36, 1], [0.969, 0.969, 0.92, 0.92]), inner !== null && (surface("paired", [A(low), A(low, inner), B(low, inner), B(low)], col, [0, 0, 1, 1], [0.65, 0.41, 0.41, 0.65]), surface("paired", [A(high), B(high), B(high, inner), A(high, inner)], col), j || surface("paired", [A(low), A(high), A(high, inner), A(low, inner)], col), j === n2 - 1 && surface("paired", [B(high), B(low), B(low, inner), B(high, inner)], col));
  }
 }
 band(a, b, GROUND - 0.26, UPPER + 0.33, 0, cream, -3.95); for (let row = 0; row < 5; row++) {
  const y = GROUND + LEVEL * row, strips = [ [-9.18, -3.72, 0.935, 1.502, 8], [-3.71, 1.28, 0.496, 1.941, 7], [1.55, 6.04, 0.485, 1.941, 7], [6.035, 7.54, 1.006, 1.941, 2] ];
  for (const [l, r, bottom, top, n2] of strips) {
   const lo = y + bottom, hi = y + top; for (let i = 0; i < n2; i++) {
    const u2 = l + (r - l) * i / n2, v = l + (r - l) * (i + 1) / n2; band(u2, v, lo, hi, 0.034, (i + row * 2) % 7 === 0 ? 6587778 : row === 0 ? 4351849 : teal, null, "glass");
    const [x3, z3] = sweep(u2, 0.077); box(x3, (lo + hi) * 0.5, z3, 0.025, hi - lo, 0.057, 4412499, u2 / R);
   }
   band(l, r, hi, hi + 0.046, 0.064, 7042420, -2e-3), band(l, r, lo - 0.052, lo, 0.067, 6713709, -2e-3);
  }
  for (const off of [0.953, 1.646]) band(a, b, y + off, y + off + 0.066, 0.394, iron, 0.015); for (let j = 0; j <= 24; j += lite ? 2 : 1) {
   const u2 = a + (b - a) * j / 24, [x3, z3] = sweep(u2, 0.215); for (const o of [0.94, 1.623]) box(x3, y + o - 0.047, z3, 0.028, 0.064, 0.347, 3556163, u2 / R);
  }
  const u = 6.837, [x2, z2] = sweep(u, 0.071); label("ttss" + (4 - row), x2, y + 0.551, z2, 0.803, 0.716, u / R);
 }
 band(a, b, UPPER + 0.31, UPPER + 1.412, 0.045, 0x384049, -3.95); for (let j = 0; j < 10; j++) band(a, b, UPPER + 0.391 + j * 0.097, UPPER + 0.405 + j * 0.097, 0.084, 0x4c5661);
 band(a - 0.23, b + 0.17, UPPER + 1.392, UPPER + 1.593, 0.677, 9670533, -3.9), band(a, b, GROUND - 0.432, GROUND - 0.234, 0.5, 8881277, -3.8);
 const height = UPPER + 1.59, begin = -7.3, end = 5.89, n = 18, endPt = (u, y, d) => { const [x2, z2] = sweep(u, d); return [x2, y, z2]; }; for (let j = 0; j < n; j++) {
  const u = begin + (end - begin) * j / n, v = begin + (end - begin) * (j + 1) / n; if (surface(
   "text", [endPt(u, height, 0.357), endPt(v, height, 0.357), endPt(v, height + 0.807, 0.357), endPt(u, height + 0.807, 0.357)], 16777215, labelRect("ttss", j / n, (j + 1) / n)
  ), !(j % 2)) { const [x2, z2] = sweep(u, 0.237); box(x2, height + 0.132, z2, 0.041, 0.294, 0.045, 6448741), beam([x2, height + 0.24, z2], [x2, height - 0.113, z2 - 0.508], 0.027, grey); }
 }
 for (const s of [-1, 1]) {
  const x2 = s < 0 ? -9.616 : 8.748, z2 = s < 0 ? 3.472 : 3.457, w = s < 0 ? 1.33 : 2.911;
  box(x2, 10.213, z2, w, 13.987, 4.04, s < 0 ? 0x3f4852 : 4810344), box(x2, 17.315, z2, w + 0.205, 0.227, 4.79, 9670020);
 }
 const rightX = 8.943, rightZ = 5.54; for (let i = 0; i < 6; i++) for (let j = 0; j < 15; j++) {
  const x2 = 7.515 + (i + 0.5) * 0.454, y = 3.684 + (j + 0.5) * 0.898;
  box(x2, y, rightZ, 0.429, 0.869, 0.054, [6324607, 7968918, 7836561][(j + i % 2) % 3], 0, "glass"), i === 0 && box(rightX, y - 0.443, rightZ + 0.033, 2.783, 0.031, 0.069, 6847095), j || box(x2 - 0.228, 10.42, rightZ + 0.042, 0.029, 13.52, 0.088, 7767167);
 }
 for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) {
  const z2 = 5.16 - i * 0.799, y = 5.001 + j * 2.68;
  box(10.246, y, z2, 0.043, 2.61, 0.776, j % 2 ? 6720397 : 5732470, 0, "glass"), box(10.246 + 0.043, y, z2 + 0.392, 0.077, 2.68, 0.036, 6848123), i === 0 && box(10.246 + 0.037, y - 1.303, 3.977, 0.077, 0.051, 3.245, 8425867);
 }
 const [x, z] = sweep(b, 0.128);
 box(x, 8.713, z - 0.258, 0.571, 17.355, 1.325, red, b / R), k.block(x, z - 0.258, 0.571, 1.325, "orange facade fin", b / R), box(x + 0.211, 8.732, z + 0.349, 0.067, 17.069, 0.085, 16091981, b / R);
 for (const y of [5.18, 7.613, 10.074, 12.476, 15.084])
  box(-9.64, y, 5.519, 1.264, 0.538, 0.086, 4544853, 0, "glass"), box(-10.589, y, -1.491, 0.086, 0.585, 4.415, 3231316, 0, "glass");
}
function lawnLetters(k) {
 const { box, block, label, surface } = k, bar = (x1, y1, x2, y2, width, c) => box(
  (x1 + x2) * 0.5, 0.158 + (y1 + y2) * 0.5, 9.691, width, Math.hypot(x2 - x1, y2 - y1) + 0.021, 0.162, c, 0, "wall", 0, Math.atan2(x1 - x2, y2 - y1)
 ), Z = 9.691, A = 16194353, B = 44520;
 function T(x, c) {
  bar(x + 0.312, 0.016, x + 0.312, 0.95, 0.154, c), bar(x, 0.905, x + 0.624, 0.905, 0.139, c), bar(x + 0.122, 0.073, x + 0.502, 0.073, 0.127, c);
  for (const d of [0.06, 0.561]) bar(x + d, 0.691, x + d, 0.959, 0.089, c);
 }
 T(2.41, A); const q = 3.104; bar(q + 8e-3, 0.049, q + 0.297, 0.949, 0.151, A), bar(q + 0.632, 0.049, q + 0.338, 0.949, 0.159, A), bar(q + 0.164, 0.42, q + 0.501, 0.42, 0.123, A); const r = 3.899;
 bar(r, 0.047, r, 0.921, 0.149, A), bar(r, 0.895, r + 0.349, 0.895, 0.141, A), bar(r, 0.503, r + 0.337, 0.503, 0.139, A), bar(r + 0.331, 0.905, r + 0.472, 0.775, 0.151, A), bar(r + 0.472, 0.79, r + 0.472, 0.621, 0.143, A), bar(r + 0.472, 0.632, r + 0.329, 0.488, 0.151, A), bar(r + 0.298, 0.476, r + 0.565, 0.027, 0.152, A);
 const u = 4.657;
 bar(u, 0.205, u, 0.965, 0.156, B), bar(u + 0.511, 0.205, u + 0.511, 0.965, 0.156, B), bar(u + 0.143, 0.075, u + 0.385, 0.075, 0.148, B), bar(u, 0.232, u + 0.141, 0.072, 0.155, B), bar(u + 0.511, 0.232, u + 0.378, 0.072, 0.155, B);
 const m = 5.418; for (const x of [m, m + 0.697]) bar(x, 0.012, x, 0.956, 0.133, B);
 bar(m + 0.027, 0.943, m + 0.346, 0.069, 0.121, B), bar(m + 0.67, 0.943, m + 0.351, 0.072, 0.121, B), T(6.31, B), box(4.685, 0.141, Z, 4.75, 0.054, 0.255, 7829608);
 for (const x of [7.086, 8.127, 9.161]) box(x, 0.558, Z - 0.068, 0.043, 0.902, 0.05, iron); for (const y of [0.222, 0.602, 0.95]) box(8.108, y, Z - 0.043, 2.144, 0.046, 0.05, 6777694);
 label("motto", 8.103, 0.636, Z + 0.027, 2.355, 0.877), block(5.835, Z, 6.92, 0.211, "TAR UMT lawn landmark");
}
function entry(k) {
 const { beam, bar, block, box, solid, pillar, tiles, top, doors, label, hedge, pot, part, inLayer, surface, rail, vine, lite } = k, base = 2.321, raised = k.a.highRelief && typeof k.a.support == "function";
 raised ? inLayer("shell", () => {
  box(0, 1.098 + 1.81 * 0.5 + 0.07, base, 5.788, 1.81, 0.106, 2440003); for (let i = 0; i < 6; i++) {
   const u = -2.894 + (i + 0.5) * 0.9647;
   box(u, 1.098 + 1.81 * 0.5 + 0.07, base + 0.065, 0.918, 1.81 - 0.105, 0.032, 4609364, 0, "glass"), box(u - 0.482, 1.098 + 1.81 * 0.5 + 0.07, base + 0.097, 0.041, 1.81, 0.064, 11450030, 0, "metal"), (i === 2 || i === 3) && box(u, 2.025, base + 0.128, 0.03, 0.32, 0.048, 11385780, 0, "metal");
  }
  const rail2 = 11844784; for (const h of [1.098 + 0.106, 1.098 + 1.635, 1.098 + 1.81 + 0.052]) box(0, h, base + 0.092, 5.788, 0.059, 0.067, rail2, 0, "metal");
  box(0, 2.925, base + 0.132, 5.62, 0.36, 0.044, 14803415), label("ttssDoor", 0, 2.925, base + 0.165, 2.62, 0.32);
 }) : (doors(0, base, 5.788, 2.54, 6, 3624272, 11648178), label("ttssDoor", 0, 2.884, base + 0.14, 3.806, 0.481)), block(0, base + 0.082, 5.879, 0.257, "TTSS closed doors");
 for (const s of [-1, 1]) {
  if (pillar(s * 3.622, 5.578, 0.431, 0.491, 3.272, 4936018, "TTSS canopy pier"), pillar(s * 6.669, 3.739, 0.367, 0.422, 3.429, 11183764), pot(s * 3.149, 2.869, 0.786), box(s * 5.028, 1.542, base + 0.015, 3.061, 2.085, 0.127, 3231055, 0, "glass"), s > 0) label("plaque", s * 5.028, 1.6, base + 0.135, 2.96, 1.18);
  else for (let j = 0; j < 4; j++) box(-6.174 + j * 0.764, 1.54, base + 0.098, 0.027, 2.123, 0.029, 4740953);
  hedge(s * 6.776, 6.598, 4.72, 0.727, 0.524), box(s * 6.776, 0.319, 6.932, 4.77, 0.476, 0.216, 12171432), raised || rail(s * 2.958, 3.489, s * 2.958, 5.648, 0.982, 2, 11645349);
  for (let j = 0; !raised && j < 5; j++) { const h = 0.123 + j * 0.033; box(s * 2.324, h * 0.5, 7.21 - j * 0.247, 1.395, h, 0.264, 10196876); }
 }
 tiles(0, 4.232, 16.68, 3.981, 22, 6, [13022876, 13221027, 12300185], 10128764, 0.085), raised || tiles(0, 7.173, 3.22, 2.145, 6, 4, [11315354, 11709598, 12367783], 9602934, 0.096), top(0, 10.293, 3.537, 4.129, 11183764, 0.071);
 for (let j = 0; !raised && j < 5; j++) { const z = 7.338 - j * 0.247; top(0, z, 3.166, 0.038, 7367782, 0.111), top(0, z - 0.033, 3.166, 0.023, 13814708, 0.109); }
 for (let i = -2; i <= 2; i++) top(i * 0.603, 10.29, 0.016, 4.137, 9604997, 0.076); for (let j = 0; j < 5; j++) top(0, 8.664 + j * 0.804, 3.514, 0.013, 8552310, 0.076); for (let i = -6; i <= 6; i++) {
  const x = i * 1.15, depth = sweep(x)[1] - 2.28;
  box(x, 3.229, 2.3 + depth * 0.5, 0.077, 0.143, depth, 9012086), box(x, 3.138, 2.61 + depth * 0.41, 0.065, 0.048, depth * 0.68, 9062715), i % 2 || inLayer("now", () => box(x, 3.105, 3.984, 0.108, 0.025, 1.401, 16774347, 0, "lamp"));
 }
 const rill = raised ? -3.371 : -2.538;
 box(rill, 0.124, 9.668, 0.976, 0.151, 3.802, 3159090), block(rill, 9.668, 0.976, 3.802, "garden water trough"), box(rill, 0.21, 9.668, 0.779, 0.018, 3.59, 5142394, 0, "glass");
 for (let i = 0; i < 7; i++) {
  const z = 8.174 + i * 0.48; part("pole", rill, 0.232, z, 0.08, 0.062, 0.08, 7307647, 0, "metal"), inLayer("now", () => {
   const h = 0.18 + Math.sin(i * 0.71) * 0.061; beam([rill, 0.242, z], [rill, 0.249 + h, z], 0.021, 12512235);
   for (let j = 0; j < 4; j++) { const a = i + j * 1.571; beam([rill, 0.243 + h, z], [rill + 0.052 * Math.cos(a), 0.202 + h, z + 0.049 * Math.sin(a)], 0.012, 11984093); }
  });
 }
 for (const [u, v, s] of [[-6.681, 9.085, 0.93], [raised ? 3.43 : 2.173, 7.811, 0.68]]) {
  block(u, v, 0.213, 0.218, "rain tree"), beam([u, 0.06, v], [u + 0.19 * s, 2.96 * s, v], 0.174 * s, 7954250), beam([u + 0.19 * s, 2.96 * s, v], [u + 0.157, 4.098 * s + 0.44, v + 0.07], 0.113 * s, 7955533);
  for (let i = 0; i < 18; i += lite ? 2 : 1) {
   const a = i * 2.4, r = (0.25 + i * 0.115) * s, x = u + Math.cos(a) * r, z = v + Math.sin(a) * r, y = (5.988 - i * 0.134) * s + 0.882 + Math.cos(a) * 0.284, joint = [u + (x - u) * 0.734, (y - 0.396) * 0.98, v + (z - v) * 0.76], color = [6719549, 6192951, 8889418, 5861949][i % 4];
   beam([u + 0.17 * s, Math.max(2.13, (3.586 - i * 0.079) * s), v], joint, 0.071 * s, 6640963), beam(joint, [x, y, z], 0.044 * s, 7364681), k.crown(x, y, z, 2.13 * s, 1.029 * s, 1.717 * s, color, a, !1), inLayer("close", () => {
    for (let j = 0; j < (lite ? 3 : 5); j++) {
     const b = j * 2.399, dx = x + s * 0.672 * Math.cos(b), dz = z + s * 0.59 * Math.sin(b), dy = y + Math.cos(j * 1.48) * 0.219;
     beam([x, y - 0.116, z], [dx, dy, dz], 0.023 * s, 6903619, "box"), faceTip(dx, dy, dz, b);
    }
    function faceTip(nx, ny, nz, b) { k.face("spray", nx, ny, nz, s * 0.968, s * 0.609, color, b + a, [0, 0, 1, 1], [0.46, 0.65, 1.19, 1.18]); }
   });
  }
 }
 lawnLetters(k);
 for (const [u, d] of [[-7.941, 2.98], [-7.65, 2.29], [-5.17, 2.11], [2.81, 1.66], [3.21, 1.079], [6.03, 1.67]]) { const [x, z] = sweep(u, 0.51); vine(x, 3.36, z, Math.min(1.265, d)); }
}
function buildTTSS(k) {
 const { box, solid, face, block, pot, tiles, inLayer, lite } = k;
 solid(-0.196, 1.753, -2.215, 19.74, 3.506, 8.877, 12828336, "TTSS administrative core"), box(-0.149, 10.083, -1.565, 19.713, 13.851, 10.143, 11184287), solid(-9.837, 8.731, -1.376, 1.425, 17.456, 6.842, 0x3f4852, "TTSS side bay"), box(-3.381, 17.491, -1.359, 8.02, 1.042, 6.716, 14210249), box(-3.371, 18.092, -1.361, 7.829, 0.171, 6.503, 13223093);
 for (const s of [-1, 1]) {
  box(s * 8.015, 9.016, -6.789, 2.223, 14.994, 0.399, 8552311), block(s * 8.015, -6.812, 2.245, 0.391, "rear bay"); for (const v of [-4.806, -0.339])
   box(s * 9.938, 9.755, v, 0.133, 12.684, 0.176, 14538181);
 }
 for (let j = 0; j < 5; j++) {
  const y = GROUND + 1.186 + j * LEVEL; box(0, y, -6.708, 13.33, 1.071, 0.161, 5271671, 0, "glass"), box(0, y - 0.632, -6.838, 13.57, 0.121, 0.381, 12696753);
  for (let i = -6; i <= 6; i += lite ? 2 : 1) box(i * 1.056, y, -6.822, 0.046, 1.069, 0.047, 8622475);
  box(9.797, y, -2.094, 0.304, 1.159, 6.469, 5731194, 0, "glass"), box(9.979, y - 0.659, -2.094, 0.095, 0.098, 6.592, 12039851);
 }
 return solid(-9.638, 1.61, 3.765, 1.299, 3.219, 3.191, 7434089, "west return"), solid(9.116, 1.61, 3.765, 1.148, 3.219, 3.191, 12959921, "east return"), facade(k), entry(k), k.finish();
}
export { buildTTSS };
