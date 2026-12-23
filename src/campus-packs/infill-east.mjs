import { SB_OUTLINE, installSbShell } from "./east-sb-shell.mjs";
import { studioBase, studioGround, installStudioFloor } from "./se-studios.mjs";
import { cafeLevel, scTutorial } from "./sc-tutorial.mjs";
import { facultyLanding, galleryLanding, SA_LIFT } from "./east-terraces.mjs";
import { installEastWalks } from "./east-walks.mjs";
import { faculty } from "./infill-faculty.mjs";
import { makingWorkshop } from "./infill-making.mjs";
import { installLinks, lectureArc, roofSolar } from "./infill-links.mjs";
const wall = "#e5dfd5", cool = "#8f8f97", soffit = "#cfcdc4", steel = "#454d50", dark = "#283a41", rim = "#b3b9bb", warm = "#9d6651", EAST_LAYOUT = [
 // ID, diagram centre, front rotation Y, total width, depth, own ground storey
 ["SA", 1614.4, 602.2, -0.144, 26.7, 10.7, "passage"], ["SB", 1521.7, 575.4, -Math.PI / 2, 34.6, 13.5, "closed"], ["SC", 1563.1, 482.15, 0, 35.8, 10.25, "cafe"],
 ["SD", 1678.5, 469.2, 0.151, 32.7, 10.4, "closed"], ["SE", 1711.7, 507.9, 0.151, 32.8, 10.4, "gallery"], ["SF", 1760.8, 548.7, -0.069, 12.15, 12.2, "closed"],
 ["SG", 1711, 602, 0.58, 28.2, 10.9, "arc"]
], trim = (x, y) => [x, y].map((n) => +n.toFixed(5));
function eastLocation(code, u, z, map) {
 const [, px, py, yaw] = EAST_LAYOUT.find(([name]) => name === code), [x, k] = map(px, py); return trim(x + u * Math.cos(yaw) + z * Math.sin(yaw), k - u * Math.sin(yaw) + z * Math.cos(yaw));
}
function shadeWindow(b, x, y, z, side, w = 1.62, full = !0) {
 const s = side; b.pane(x, y, z + s * 0.036, w, 1.52, 0.084, dark), b.put(x, y, z + s * 0.094, 0.05, 1.49, 0.045, rim), b.put(x, y - 0.773, z + s * 0.105, w + 0.16, 0.088, 0.24, soffit);
 const louvers = full ? 6 : 3; for (let k = 0; k < louvers; k++) b.put(x, y + 0.91 - k * (full ? 0.113 : 0.209), z + s * (0.26 + k * 0.018), w + 0.34, full ? 0.054 : 0.084, 0.205, rim, 0, -s * 0.22);
 for (const dx of [-0.5, 0.5]) b.put(x + dx * (w + 0.16), y + 0.65, z + s * 0.32, 0.047, 0.76, 0.043, steel);
}
function withSlabSupport(b, a, id, yaw, priority = 12) {
 const gradeAnchor = b.point(0, 0); return { ...b, slab(u, v, w, d, hex, top) {
  b.slab(u, v, w, d, hex, top); const [x, z] = b.point(u, v); a.support({ id, x, z, w: w - 0.02, d: d - 0.02, y: top + 0.01, priority, gradeAnchor, yaw });
 } };
}
function commonWing(b, w, d, { code, type }, lite, vertical = !1, studios = !1) {
 const half = d / 2, end = w / 2, login = type === "gallery"; if (b.slab(0, 0, w + 0.5, d + 1.05, "#b3aea2", 0.095), !login) {
  // The level SD wall meets the rendered ground just below its slab.
  // Embed only its base by 8 cm; the wall top, rim, windows and X/Z stay put.
  const embed=vertical && code==="SD" ? .08 : 0;
  b.wall(0,1.79-embed/2,0,w,3.58+embed,d,cool);
 }
 else {
  b.put(0, 3.45, 0, 4.29, 0.13, d, soffit);
  for (const s of [-1, 1]) { for (const k of [-1, 1]) b.put(s * 2.128, 0.28, k * 3.38, 0.16, 0.36, 3.64, steel); b.put(0, 3.328, s * 2, 0.39, 0.065, 1.68, "#efe7c5"); }
 }
 studios ? studioBase(b, w, d) : (b.put(0, 3.64, 0, w + 0.28, 0.27, d + 0.36, "#a6a8a8"), b.put(0, 5.84, 0, w, 4.19, d, wall)); const span = Math.max(2, Math.round((end - 2.8) / 2.87));
 for (const s of [-1, 1]) {
  for (const side of [-1, 1])
   for (let j = 0; j < span; j++) {
    const x = side * (2.98 + (j + 0.5) * (end - 3.2) / span);
    if (!(studios && j < 3) && (shadeWindow(b, x, 5.16, s * half, s, Math.min((end - 3.28) / span - 0.48, 1.7), !lite && s > 0), type !== "gallery" && (shadeWindow(b, x, 1.73, s * half, s, Math.min((end - 3.28) / span - 0.51, 1.66), !lite && s > 0), j % 2 === 0 && s === -1 || code === "SF" && s === 1))) {
     b.put(x, 0.68, s * (half + 0.35), 1.05, 0.62, 0.54, "#cbc9c0"), b.pane(x, 0.68, s * (half + 0.63), 0.53, 0.51, 0.033, "#666a6d");
     for (const u of [-0.36, 0.36]) b.put(x + u, 0.33, s * (half + 0.28), 0.036, 0.06, 0.64, steel);
    }
   }
  b.put(0, 7.99, s * (half * 0.5 + 0.44), w + 0.86, 0.16, half + 1.06, "#c4c2bd", 0, 0.082 * s), b.put(0, 7.735, s * (half + 0.94), w + 0.86, 0.18, 0.069, rim);
  for (let i = -end + 0.35, k = 0; i < end; i += 3.14, k++)
   b.put(i, 7.57, s * (half + 0.54), 0.16, 0.36, 1.14, soffit, 0, 0.084 * s), (k + 1) % 3 === 0 && b.put(i + 0.62, 7.787, s * (half + 0.47), 1.04, 0.058, 0.94, warm, 0, 0.08 * s);
 }
 for (const side of [-1, 1]) {
  b.put(side * (end + 0.08), 3.69, 0, 0.21, 0.29, d + 0.45, soffit); for (const z of [-half + 0.18, half - 0.18]) b.put(side * (end + 0.035), 3.96, z, 0.17, 7.92, 0.25, "#d3d1c9");
  for (const z of [-half * 0.52, 0, half * 0.52]) b.pane(side * (end + 0.037), 5.12, z, 0.091, 1.36, 1.36);
 }
 if (b.put(0, 3.46, half + 0.22, 6.48, 0.27, 0.58, soffit), login) {
  if (vertical || b.put(0.83, 3.59, half + 1.04, 6.3, 0.25, 2.28, soffit), !studios) {
   b.pane(0.22, 5.02, half + 0.075, 4.15, 2.63, 0.13, "#2f434b"); for (const x of [-1.85, -0.75, 0.18, 1.15, 2.25]) b.put(x, 5.02, half + 0.164, 0.061, 2.65, 0.08, steel);
  }
  if (b.put(0.3, 6.69, half + 0.91, 5.76, 0.13, 2.05, steel, 0, 0.09), !vertical) {
   for (const y of [3.93, 4.23, 4.53, 4.82]) b.put(0.66, y, half + 2.11, 5.95, 0.044, 0.044, rim);
   for (const x of [-2.24, -0.98, 0.28, 1.54, 2.88, 3.59]) b.put(x, 4.21, half + 2.11, 0.052, 1.18, 0.057, rim); const n = 19, from = 8.39, run = 4.93, slope = 3.6 / n; for (let j = 0; j < n; j++)
    b.put(from - (j + 0.5) * run / n, 0.09 + (j + 0.46) * slope, half + 1.23, run / n + 9e-3, slope + 0.012, 1.45, soffit);
   b.put(from - run / 2, 1.735, half + 1.23, Math.hypot(run, 3.6), 0.19, 1.47, soffit, 0, 0, -0.63), b.block(from - run / 2, half + 1.23, run + 0.1, 1.53, 0);
   for (const z of [half + 0.57, half + 1.89]) {
    for (let k = 0; k <= 5; k++) { const x = from - run * k / 5, y = 0.09 + 3.6 * k / 5; b.put(x, y + 0.51, z, 0.049, 1.09, 0.049, steel); }
    for (const dy of [0.53, 1.06]) b.beam([from, 0.09 + dy, z], [from - run, 3.69 + dy, z], 0.041, steel);
   }
  }
  b.word("SE    /    STUDIO", -0.34, 3.072, half + 0.53, 3.52, 0.55, "#2b4149", "#f0ede2"), b.put(-0.34, 3.072, half + 0.486, 3.59, 0.6, 0.069, steel);
 } else
  b.put(0, 1.47, half + 0.072, 3.1, 2.94, 0.138, steel), b.pane(0, 1.48, half + 0.163, 2.86, 2.64, 0.052), b.put(0, 1.48, half + 0.213, 0.062, 2.71, 0.059, rim), b.put(0, 3.16, half + 0.9, 4.23, 0.14, 1.9, steel, 0, 0.087), b.word(code === "SB" ? "CPSR   /   SB" : "BLOCK   " + code, 0, 2.77, half + 0.215, 2.74, 0.48);
}
function casuarina(b, lite, room = !1) {
 const pale = "#ede9dc", porcelain = "#c6c8c3", mocha = "#745949"; b.slab(0, 0, 36.1, 11.01, "#d1c9be", 0.089); for (let u = -17; u <= 17; u += 1.1) b.put(u, 0.102, 0, 0.015, 3e-3, 10.81, "#a3a3a2");
 for (let v = -5; v < 5; v += 1.1) b.put(0, 0.102, v, 35.95, 3e-3, 0.014, "#9e9993");
 b.wall(0, 1.924, -4.44, 35.8, 3.86, 0.212, "#898987"), b.put(0, 4.08, 0, 36.36, 0.26, 11.4, porcelain), room ? b.put(4.53, 5.852, -0.69, 26.66, 3.42, 8.26, "#ded8c4") : b.put(0, 5.852, -0.69, 35.72, 3.42, 8.26, "#ded8c4"), b.put(0, 8.36, -0.6, 35.76, 1.82, 8.22, "#b0a796");
 for (const s of [-1, 1]) {
  b.put(0, 8.9, s * 2.9, 37.18, 0.14, 6.73, "#9d9da1", 0, 0.117 * s), b.put(0, 8.44, s * 6.14, 37.13, 0.42, 0.095, "#736d61"), b.put(0, 7.65, s * 4.84, 36.46, 0.24, 0.84, "#a6947b"), b.put(0, 4.56, s * 5.34, 35.87, 1.085, 0.19, "#8f8172"), b.put(0, 5.15, s * 5.34, 35.95, 0.136, 0.31, wall);
  for (let x = -17.6; x <= 17.7; x += 4.4)
   (s < 0 || Math.abs(x) > 0.1) && (b.wall(x, 2.035, s * 4.41, 0.415, 4.09, 0.42, "#bbb6a7"), b.put(x, 6.19, s * 5.23, 0.43, 4.83, 0.53, pale), b.put(x, 2.24, s * 4.41, 0.44, 0.091, 0.446, "#ae7246"), b.put(x, 0.27, s * 4.41, 0.446, 0.36, 0.454, "#868480")), x < 17 && ((!room || x > -9) && (b.pane(x + 2.2, 6.15, s > 0 ? 3.474 : -4.865, 3.82, 1.89, 0.135, "#564e44"), b.put(x + 2.2, 6.15, s > 0 ? 3.56 : -4.95, 0.12, 1.94, 0.072, mocha)), b.put(x + 2.2, 3.71, s * 3.33, 4.4, 0.25, 0.37, porcelain));
 }
 for (let x = -17.6; x <= 17.7; x += 4.4)
  if (b.put(x, 3.746, 0, 0.32, 0.52, 10.78, pale), x < 17.5)
   for (const z of [2.7, -1.12]) {
    b.put(x + 2.22, 3.925, z, 2.32, 0.07, 0.31, "#faf6e4"), b.put(x + 2.22, 3.631, z, 0.046, 0.46, 0.046, "#cdcabe"), b.cylinder(x + 2.22, 3.39, z, 0.23, 0.16, 0.23, "#d5d2ca");
    for (const r of [0, 2.0944, 4.1888]) b.put(x + 2.22 + Math.cos(r) * 0.42, 3.374, z - Math.sin(r) * 0.42, 0.88, 0.044, 0.13, "#c8c4b9", r, 0, 0.042);
   }
 const menus = ["CONVENIENCE STORE", "CASUARINA CAF\xC9", "MASAKAN MALAYSIA", "CHICKEN RICE & NOODLES", "MIXED RICE", "", "", ""], white = "#f3f0e4", frame = "#354449", cash = "#242b2c";
 for (let i = 0; i < 8; i++) {
  const x = (i - 3.5) * 4.4;
  b.wall(x, 1.727, -4.128, 4.362, 3.454, 1.116, white), b.put(x, 1.886, -3.54, 4.084, 1.676, 0.078, "#adb7b0"), b.put(x, 2.668, -3.499, 3.945, 0.045, 0.162, "#fffbe3"), b.put(x, 3.025, -3.51, 4.377, 0.613, 0.178, white), menus[i] && b.word(menus[i], x, 3.023, -3.412, 4.131, 0.463, white, "#333536");
  for (const side of [-1, 1]) b.put(x + side * 2.114, 1.503, -3.37, 0.177, 2.891, 0.528, white); if (b.block(x, -3.22, 4.28, 0.5), i === 0) {
   for (let j = 0; j < 4; j++) {
    const u = x - 1.48 + j * 0.987; b.put(u, 1.371, -3.372, 0.933, 2.449, 0.285, "#46585b"), b.put(u, 2.536, -3.198, 0.875, 0.136, 0.073, "#fbf1b8"); for (let k = 0; k < 4; k++) {
     const y = 0.45 + k * 0.48; b.put(u, y, -3.188, 0.931, 0.049, 0.167, "#d5cfb8"); for (let m = 0; m < 4; m++) {
      const h = 0.227 + 0.112 * ((m + j + k) % 2);
      b.put( u + (m - 1.5) * 0.201, y + 0.025 + h / 2, -3.145, 0.165, h, 0.119, ["#c9984c", "#b35244", "#7a975b", "#5598a4", "#efd5af"][(m + j * 3 + k) % 5] );
     }
    }
   }
   b.put(x, 2.779, -3.314, 3.975, 0.049, 0.331, white);
  } else if (i === 1) {
   b.put(x, 1.68, -3.312, 3.98, 3.122, 0.554, white), b.put(x, 1.998, -3.007, 2.43, 1.381, 0.097, "#305e45"), b.word("Casuarina Caf\xE9", x, 1.836, -2.946, 2.318, 0.476, "#305e45", "#f5d874");
   for (let j = 0; j < 4; j++) b.put(x, 2.098 + j * 0.121, -2.938, 0.78 - 0.147 * j, 0.086, 0.04, white, 0, 0, 0.114);
  } else {
   b.put(x, 0.604, -3.356, 4.078, 0.943, 0.611, "#ebe5d9"), b.put(x, 1.113, -3.309, 4.167, 0.078, 0.759, cash), b.put(x, 0.796, -2.982, 3.924, 0.034, 0.126, "#9d998b"); for (let j = 0; j < 3; j++) {
    const u = x - 0.962 + j * 0.904;
    b.put(u, 1.213, -3.285, 0.767, 0.118, 0.373, "#999f9c"), b.put(u, 1.27, -3.285, 0.709, 0.02, 0.307, "#a1a6a3"), lite || b.put(u, 1.293, -3.285, 0.584, 0.021, 0.202, ["#d4bc84", "#b97e56", "#789a5b"][(i + j) % 3]);
   }
   i % 2 === 0 && b.word("", x + 0.73, 2.01, -3.479, 1.416, 0.524, white, frame, 0, "stall"), b.put(x - 1.853, 1.949, -3.191, 0.374, 0.701, 0.037, "#e1b945");
   for (let m = 0; m < 5; m++) b.put(x - 1.85, 2.156 - 0.101 * m, -3.168, 0.275, 0.016, 0.013, "#966044");
  }
 }
 for (const [i, x] of [-15.35, -12.52, -9.44, -6.15, -3.17, 3.17, 6.15, 9.44, 12.52, 15.35].entries())
  for (const z of [-0.87, 2.37]) {
   const ink = i < 3 ? "#df9e48" : i < 6 ? "#bc6470" : i < 8 ? "#d58547" : "#a95060"; b.put(x, 0.886, z, 0.872, 0.07, 1.956, ink), b.put(x, 0.829, z, 0.826, 0.054, 1.818, "#423c35");
   for (const sign of [-1, 1]) for (const off of [-0.742, 0.742]) b.put(x + sign * 0.333, 0.471, z + off, 0.046, 0.722, 0.046, cash); for (const side of [-1, 1]) for (const k of [-1, 1]) {
    const xx = x + 0.736 * side, zz = z + k * 0.461, blue = (i + k + side) % 3 ? "#2c5586" : "#285f99";
    b.put(xx, 0.527, zz, 0.411, 0.06, 0.458, blue), b.put(xx + side * 0.188, 0.644, zz, 0.051, 0.244, 0.366, blue, 0, 0, -side * 0.095), b.put(xx + side * 0.206, 0.804, zz, 0.056, 0.187, 0.446, blue, 0, 0, -side * 0.142), b.put(xx + side * 0.219, 0.907, zz, 0.057, 0.043, 0.372, blue, 0, 0, -side * 0.141);
    for (const kx of [-1, 1]) for (const kz of [-1, 1])
     b.put(xx + kx * 0.157, 0.298, zz + kz * 0.157, 0.026, 0.41, 0.026, cash, 0, kz * 0.049, -kx * 0.088);
    if (!lite) for (let slit = -1; slit <= 1; slit++)
     b.put(xx + side * 0.219, 0.621, zz + slit * 0.06, 7e-3, 0.133, 0.015, "#203e64", 0, 0, -side * 0.095);
   }
   b.block(x, z, 2.17, 2.01);
  }
 for (const x of [-12.52, 3.17, 6.15])
  b.cylinder(x - 0.21, 1.028, 2.27, 0.106, 0.209, 0.106, "#e4decf"), b.cylinder(x - 0.21, 1.136, 2.27, 0.111, 0.013, 0.111, steel);
 b.word("CASUARINA   /   SC", 0, 4.528, 5.454, 7.86, 0.836, "#345e48", "#fff3c9");
}
function modelGallery(b, lite) {
 const paper = "#fffbef", birch = "#bf9960", graphite = "#384349", ivory = "#e6e0cf"; b.slab(-9.2, 0, 14.06, 10.18, "#c9bfae", 0.109); for (const s of [-1, 1]) {
  b.wall(-2.265, 1.762, s * 3.38, 0.18, 3.54, 3.64, ivory), b.wall(-9.294, 0.674, s * 5.07, 14.121, 1.216, 0.177, "#9b9b9d"), b.put(-9.294, 3.219, s * 5.068, 14.12, 0.49, 0.202, ivory);
  for (let j = 0; j <= 7; j++) {
   const u = -16.21 + j * 1.979;
   b.put(u, 2.168, s * 5.071, 0.096, 1.838, 0.224, graphite), j < 7 && (b.put(u + 0.99, 2.626, s * 5.071, 1.97, 0.076, 0.179, graphite), b.put(u + 0.99, 1.298, s * 5.071, 1.97, 0.086, 0.209, ivory));
  }
 }
 b.wall(-16.279, 1.784, 0, 0.213, 3.58, 10.34, ivory), b.put(-2.265, 3.245, 0, 0.257, 0.556, 3.162, wall), b.word("", -16.141, 1.85, 0, 3.738, 2.252, "#e9e7de", graphite, Math.PI / 2, "crit"), b.wall(-15.512, 0.518, 0, 0.702, 0.818, 3.36, "#93846d"), b.put(-15.512, 0.975, 0, 0.831, 0.08, 3.513, "#f3eee1");
 for (let j = -4; j <= 4; j++) {
  const z = j * 0.328, y = 1.066 + 0.079 * Math.cos(j * 1.13); b.put(-15.503, 1.069, z, 0.521, 0.078, 0.287, ivory);
  for (const side of [-1, 1]) b.put(-15.491 + side * 0.213, y + 0.169, z, 0.018, 0.369, 0.016, birch);
  b.put(-15.505, y + 0.371, z, 0.605, 0.026, 0.317, j % 2 ? birch : ivory, 0, 0, 0.067 + 0.157 * Math.sin(j));
 }
 for (let x = -15.93; x < -2.47; x += 1.17) b.put(x, 0.117, 0, 0.012, 4e-3, 9.878, "#aca89b"); for (let z = -4.431; z < 4.898; z += 1.13) b.put(-9.212, 0.117, z, 13.807, 4e-3, 0.011, "#aba397");
 for (const z of [-1.18, 1.18]) {
  b.put(-9.18, 3.267, z, 13.701, 0.047, 0.084, graphite); for (let i = 0; i < 6; i++)
   b.cylinder(-3.87 - i * 2.14, 3.198, z, 0.123, 0.152, 0.123, rim), b.cylinder(-3.87 - i * 2.14, 3.113, z, 0.09, 0.029, 0.09, "#fff4d9");
 }
 b.put(-9.329, 3.279, 0, 0.902, 0.09, 0.852, "#f6f3e7"); for (let j = -3; j <= 3; j++) b.put(-9.324 + j * 0.081, 3.218, 0, 0.041, 0.033, 0.638, rim);
 b.put(-2.136, 2.824, 0, 0.089, 0.461, 2.3, graphite), b.word("SE004   GALLERY", -2.078, 2.836, 0, 2.206, 0.42, graphite, paper, Math.PI / 2), b.put(-9.24, 3.452, 0, 13.77, 0.21, 10.05, ivory);
 for (const x of [-4.35, -8.66, -12.854])
  for (const z of [-3.55, 0, 3.55])
   b.cylinder(x, 3.312, z, 0.28, 0.075, 0.28, "#fffce2"), b.cylinder(x, 3.351, z, 0.312, 0.095, 0.312, rim);
 for (const s of [-1, 1]) for (const [i, x] of [-5.43, -9.34, -13.22].entries()) {
  const z = s * 1.742, k = s * 3.76; b.put(x, 1.421, z, 2.67, 1.91, 0.101, "#bcbcb4"); for (const p of [-1, 1]) {
   b.word("", x, 1.421, z + p * 0.058, 2.542, 1.736, "#eee9dc", graphite, p === 1 ? 0 : Math.PI, "crit"), b.put(x + p * 1.334, 1.315, z, 0.068, 2.261, 0.138, rim), b.put(x + p * 1.334, 0.216, z, 0.113, 0.101, 0.749, rim);
   for (const f of [-0.28, 0.28]) b.cylinder(x + p * 1.334, 0.154, z + f, 0.136, 0.092, 0.136, steel);
  }
  b.block(x, z, 2.75, 0.69), b.put(x, 0.878, k, 2.421, 0.077, 1.047, paper);
  for (const p of [-0.96, 0.96]) for (const f of [-0.435, 0.435]) b.beam([x + p, 0.144, k + f], [x + p, 0.834, k - f], 0.048, graphite);
  b.block(x, k, 2.4, 1.05), b.put(x, 0.948, k, 1.48, 0.066, 0.73, i % 2 ? birch : ivory); for (let j = 0; j < 5; j++) {
   const h = 0.12 + 0.094 * ((j + 2 * i) % 4), xx = x + (j - 2) * 0.247; b.put(xx, 1 + h * 0.5, k, 0.19, h, 0.26, ivory), lite || b.put(xx, 1.04 + h, k, 0.235, 0.033, 0.299, birch);
  }
 }
}
function addEast(kit, a, map, zones, T) {
 const vertical = !!(a.highRelief && a.support && T); let seFront; for (const [code, px, py, yaw, w, d, type] of EAST_LAYOUT) {
  const b = kit.local(px, py, yaw, 0, code === "SB"), studios = type === "gallery" && vertical && !!a.seStudios; if (type === "arc") { lectureArc(kit, zones, map); continue; }
  const mainFloor = vertical && (type === "cafe" || type === "gallery") ? withSlabSupport(b, a, type === "cafe" ? "east-sc-floor" : "east-se-breezeway-floor", yaw) : b;
  if (type === "cafe" && vertical && a.scTutorial ? (casuarina(cafeLevel(mainFloor, a), a.lite, !0), scTutorial(T, b, a)) : type === "cafe" ? casuarina(mainFloor, a.lite) : code === "SA" ? (faculty(vertical ? kit.local(px, py, yaw, SA_LIFT) : b, a.lite, vertical), vertical && facultyLanding(b, a)) : (code === "SB" ? installSbShell(T, b, a) : commonWing(mainFloor, w, d, { code, type }, a.lite, vertical, studios), vertical && type === "gallery" && galleryLanding(b, a, studios)), ["SC", "SB", "SD"].includes(code) && roofSolar(b, code, w, code === "SC" ? 8.9 : 7.99), type === "gallery") {
   vertical && (seFront = [b, (d + 1.05) / 2]); const lower = studios ? studioGround(b, a) : b;
   modelGallery(vertical ? withSlabSupport(lower, a, "east-se004-floor", yaw, 13) : lower, a.lite), makingWorkshop(vertical ? withSlabSupport(lower, a, "east-se006-floor", yaw, 13) : lower), studios && installStudioFloor(T, b, a);
   const cv = [[2.35, -4.84], [15.93, -4.84], [2.35, 4.84], [15.93, 4.84]].map((v) => b.point(...v)), xx2 = cv.map((p) => p[0]), zz2 = cv.map((p) => p[1]);
   zones.push({ id: "east-se006", displayName: "Model Making  \xB7  SE006", status: "photo-interior", bounds: [Math.min(...xx2), Math.min(...zz2), Math.max(...xx2), Math.max(...zz2)] });
  }
  const fg = code === "SE" || code === "SC", ext = code === "SF" || code === "SA", displayName = { SA: "FAFB  \xB7  Block SA", SB: "CPSR  \xB7  Block SB", SC: "Casuarina Caf\xE9  \xB7  SC", SE: "Architecture Gallery  \xB7  SE004" }[code] || "Block " + code, corners = code === "SB" ? SB_OUTLINE.map(([u,z]) => b.point(u,z)) : type === "gallery" ? [b.point(-15.9, -4.8), b.point(-2.35, 4.8), b.point(-15.9, 4.8), b.point(-2.35, -4.8)] : [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, z]) => b.point(u * (w / 2 + 0.95), z > 0 && code === "SA" ? 11.41 : z * (d / 2 + 1.28))), xx = corners.map((c) => c[0]), zz = corners.map((c) => c[1]);
  zones.push({ id: "east-" + code.toLowerCase(), status: fg ? "photo-interior" : ext ? "photo-exterior" : "map-only", displayName, bounds: [Math.min(...xx), Math.min(...zz), Math.max(...xx), Math.max(...zz)] });
 }
 vertical ? installEastWalks(T, kit, a, map, seFront) : installLinks(kit);
}
export { EAST_LAYOUT, addEast, eastLocation };
