import { lectureMap, lectureShellPlan, dk2Roof } from "./lecture-layout.mjs";
import { sides } from "./bay-kit.mjs";
import { chair, ceilingLamp, grove, fallen, vine } from "./fixtures.mjs";
import { installLectureBank } from "./lecture-bank.mjs";
import { installDk6 } from "./dk6.mjs";
const blue = "#273659", indigo = "#172850", edge = "#425877", light = "#e9e4d5", sky = "#99c9d0", sash = "#4f5f61", brick = "#f2dfd2", dark = "#41484b", colors = ["#b63e3a", "#e4af23", "#246ecb", "#3a9e61", "#ca602d", "#75527d"];
// Fit the hips to the surveyed roof edging. Keep the slab below as the
// continuous soffit over the rectangular rooms, including DK 2 and DK 6.
const fascia = "#94a3b8", roofing = "#bfc5ca";
function hippedRoof(k, x, z, width, depth, base) {
 const a = width / 2, b = depth / 2, cut = Math.min(a, b) * .39;
 const outline = [[-a + cut, -b], [-a, -b + cut], [-a, b - cut], [-a + cut, b],
  [a - cut, b], [a, b - cut], [a, -b + cut], [a - cut, -b]];
 const ring = (sx, sz, y) => outline.map(([u, v]) => [x + sx * u, y, z + sz * v]);
 const bottom = ring(1, 1, base - .015), lip = ring(1, 1, base + .148);
 const crown = ring(.24, .105, base + 1.45);
 for (let i = 0; i < 8; i++) {
  const j = (i + 1) % 8;
  k.face([bottom[j], bottom[i], [x, base - .015, z]], fascia, "metal");
  k.face([bottom[i], bottom[j], lip[j], lip[i]], fascia, "metal");
  k.face([lip[i], lip[j], crown[j], crown[i]], roofing, "metal");
  k.face([crown[i], crown[j], [x, base + 1.45, z]], roofing, "metal");
  // Folded hip flashings finish just inside the drip line.
  const start = lip[i].map((v, axis) => v + .02 * (crown[i][axis] - v));
  k.beam(start, crown[i], .048, fascia, "metal");
 }
}
function lectureShell(k, x, z, id, open = !1, graded = !1) {
 const { solid, plane, box, sign } = k, h = id >= 5 ? 4.871 : 4.709, { hw, hd, roofW, roofD } = lectureShellPlan(id), entrySide = id === 1 || id === 4 ? -1 : 1, near = entrySide > 0 ? "S" : "N";
 open || (solid(x, h / 2, z, hw * 2, h, hd * 2, brick, "brick"), box(x, 0.286, z, hw * 2 + 0.053, 0.49, hd * 2 + 0.079, blue)); for (const sx of sides) {
  const side = sx > 0 ? "E" : "W", ex = x + sx * (hw + 0.014); box(ex, 2.492, z + entrySide * (hd - 0.63), 0.168, 5.012, 0.721, indigo); for (const j of [-1, 1]) {
   const p = z + j * (hd - 0.997) * 0.47; plane(side, ex + sx * 3e-3, 3.435, p, hd - 0.978, 0.756, "#3e5352", "paint", "scene", [0.54, 0.55, 1.42, 1.26]);
   for (const i of [0, 0.273]) box(ex + sx * 0.043, 3.252 + i, p, 0.06, 0.036, hd - 0.947, sash); box(ex + sx * 0.067, 3.881, p, 0.272, 0.086, hd - 0.734, edge);
  }
 }
 for (const signZ of sides) {
  const face = signZ > 0 ? "S" : "N", zz = z + signZ * hd; for (const side of [-1, 0, 1]) {
   const dx = x + side * 2.226;
   plane(face, dx, 3.451, zz + signZ * 0.011, 1.861, 0.625, "#3e5752", "paint", "scene", [0.51, 0.55, 1.22, 1.04]), box(dx, 3.465, zz + signZ * 0.037, 0.052, 0.652, 0.042, "#959c95"), box(dx, 3.841, zz + signZ * 0.128, 2.044, 0.069, 0.342, blue);
  }
 }
 box(x, h + .027, z, 2 * hw + .61, .427, 2 * hd + .668, fascia);
 hippedRoof(k, x, z, roofW, roofD, h + .2405);
 const u = x + (id % 2 === 1 ? 1.971 : -1.971), v = z + entrySide * hd; if (!open) {
  box(u, 1.336, v + entrySide * 0.036, 1.947, 2.613, 0.092, blue); for (const sx of sides) {
   const dx = u + sx * 0.426;
   plane(near, dx, 1.341, v + entrySide * 0.091, 0.832, 2.369, "#68756f"), plane(near, dx, 1.732, v + entrySide * 0.101, 0.69, 0.81, "#33474b"), box(u + sx * 0.094, 1.176, v + entrySide * 0.129, 0.046, 0.331, 0.047, "#bcbdbc");
  }
 }
 if (box(u, 2.85, v + entrySide * 0.325, 2.676, 0.15, 0.891, edge), box(u, 2.914, v + entrySide * 0.374, 2.763, 0.058, 1.043, light), sign(near, x + (id % 2 === 1 ? -1.832 : 1.832), 1.967, v + entrySide * 0.03, 1.687, 0.565, "DK " + id, "#f9f5ef", "#243255"), graded && id === 3 ? box(u, -0.024, v + 0.221, 2.215, 0.117, 0.535, "#aaa79b", "stone") : box(u, 0.072, v + entrySide * 0.409, 2.215, 0.117, 0.911, "#aaa79b", "stone"), id !== 3 && id !== 1 && id !== 4)
  for (const sx of sides)
   box(u + sx * 1.048, 0.398, v + entrySide * 0.529, 0.041, 0.686, 0.07, light), box(u + sx * 1.048, 0.764, v + entrySide * 0.438, 0.041, 0.048, 0.805, light), k.block(u + sx * 1.048, v + entrySide * 0.438, 0.051, 0.807);
 if (open) return { hw, hd, h, u, brick, blue }; if ((id === 3 || id === 7) && vine(k, x - hw - 0.089, h - 0.08, z - 0.245, 2.8, "W"), id === 5 || id === 8)
  for (let i = -1; i <= 1; i++) grove(k, x + i * 0.68, 0.052, z - hd - 0.29, 0.569);
}
function vestibule(k) {
 const { box, block, solid, sign, plane } = k, h = 5.438; box(0, 0.057, 0, 9.28, 0.128, 7.604, "#aaa096", "stone"), plane("U", 0, 0.124, 0, 9.138, 7.536, light, "tile"); for (const s of sides) {
  const side = s > 0 ? "E" : "W", inside = s > 0 ? "W" : "E";
  solid(s * 4.578, h * 0.5, 0, 0.227, h, 7.632, brick, "brick"), plane(inside, s * 4.455, h * 0.5, 0, 7.335, h - 0.201, sky), box(4.728 * s, 2.688, -2.917, 0.261, 5.411, 0.821, indigo), box(4.713 * s, 0.303, 0, 0.075, 0.465, 7.609, blue);
  for (const z of [-1.991, 0, 1.991])
   plane(side, s * 4.715, 3.885, z, 1.714, 0.692, "#435956", "paint", "scene", [0.47, 0.49, 1.25, 1.18]), box(s * 4.828, 4.309, z, 0.366, 0.115, 1.956, indigo), box(s * 4.743, 3.878, z, 0.039, 0.661, 0.063, light);
 }
 for (const s of sides) {
  const near = s > 0 ? "S" : "N", inner = s > 0 ? "N" : "S", z = 3.709 * s; for (const [x, w] of [[-1.427, 6.313], [3.936, 1.267]])
   solid(x, h * 0.5, z, w, h, 0.243, brick, "brick"), plane(inner, x, 2.675, z - s * 0.131, w, 5.161, sky), box(x, 0.291, z + s * 0.142, w, 0.48, 0.067, blue);
  box(2.522, 4.014, z, 1.601, 2.864, 0.243, brick, "brick"), plane(inner, 2.522, 4.043, z - s * 0.134, 1.601, 2.789, sky);
  for (const x of [1.744, 3.299]) box(x, 1.366, z, 0.067, 2.535, 0.272, indigo);
  box(2.523, 2.614, z, 1.603, 0.106, 0.301, edge), box(2.52, 2.939, z + s * 0.273, 2.776, 0.131, 0.907, edge), box(2.52, 3.026, z + s * 0.343, 2.849, 0.056, 1.023, light), box(2.52, 0.069, z + s * 0.229, 2.087, 0.123, 0.72, "#aaa391", "stone"), sign(inner, 2.524, 2.787, z - s * 0.147, 0.871, 0.212, "KELUAR", "#eaf7eb", "#368578"), sign(near, 1.099, 1.969, z + s * 0.133, 1.067, 0.481, "DK 2", "#f1f4f7", "#1d2950");
  for (const x of [-3.439, -1.23, 0.972, 3.173])
   plane(near, x, 3.891, z + s * 0.138, 1.793, 0.691, "#41575b", "paint", "scene", [0.52, 0.53, 1.38, 1.06]), box(x, 4.308, z + s * 0.244, 2.08, 0.095, 0.329, indigo), box(x, 3.899, z + s * 0.154, 0.067, 0.705, 0.032, light);
  if (box(-3.912, 2.631, z + s * 0.197, 0.653, 5.467, 0.172, indigo), s < 0) for (const a of sides)
   box(2.521 + a * 0.978, 0.465, z + s * 0.772, 0.051, 0.821, 0.051, light), k.beam([2.521 + a * 0.978, 0.997, z + s * 0.162], [2.521 + a * 0.978, 0.867, z + s * 0.974], 0.045, light), block(2.521 + a * 0.978, z + s * 0.557, 0.053, 0.863);
 }
 box(0, 5.367, 0, 9.841, .429, 8.294, fascia);
 hippedRoof(k, 0, 0, dk2Roof.w, dk2Roof.d, 5.5815);
 box(0, 5.101, 0, 9.21, .116, 7.418, "#c8c6be");
}
function lectureRoom(k, api) {
 const { box, plane } = k; for (const s of sides) {
  const n = s > 0 ? "N" : "S", z = s * 3.557; for (const end of sides) box(end * 4.418, 2.627, z, 0.129, 4.974, 0.112, "#86b8bc"); for (const x2 of [-3.746, -2.042, -0.355, 1.028]) {
   const y = x2 < 0 ? 3.759 : 3.117, dy = 5 - y;
   plane(n, x2, y + dy * 0.5, z, 0.142, dy, "#3178aa"), plane(n, x2 + (x2 > 0 ? -0.409 : 0.572), y, z - s * 4e-3, x2 > 0 ? 0.969 : 1.278, 0.149, "#246395");
  }
  plane(n, -1.347, 1.064, z, 6.096, 1.9, "#c6cfca", "tile"), plane(n, 3.896, 1.056, z, 0.988, 1.89, "#cfd1c9", "tile");
  for (let j = 0; j < 13; j++) plane(n, -1.326, 0.208 + j * 0.14, z - s * 0.013, 6.011, 0.018, "#a1b7ae");
  box(-1.359, 3.106, s * 3.419, 1.638, 0.346, 0.255, "#e9eae1"), plane(n, -1.364, 3.012, s * 3.284, 1.399, 0.081, "#394944"), box(-0.202, 3.172, s * 3.505, 0.099, 0.394, 0.097, "#333b40");
  const x = s * 4.438; plane(s > 0 ? "W" : "E", x, 1.031, 0, 7.086, 1.841, "#cad6cf", "tile"); for (const j of [-2, 0, 2]) {
   const dz = j * 1.407; plane(s > 0 ? "W" : "E", x, 4.318, dz, 0.162, 1.39, "#276599"), plane(s > 0 ? "W" : "E", x - s * 7e-3, 3.644, dz + (j < 0 ? 0.342 : -0.342), 0.841, 0.149, "#2669a2");
  }
 }
 if (api) installLectureBank(k, api, colors);
 else for (const side of sides) {
  const cz = side * 1.933; for (let row = 0; row < 6; row++) {
   const x = 1.099 - 0.907 * row, y = 0.135 + row * 0.095; box(x, (y + 0.119) * 0.5, cz, 0.909, y - 0.114, 2.269, "#ccbfa8", "tile"), box(x, y + 0.096, cz, 0.07, 0.191, 2.206, "#383e40");
   for (let j = 0; j < 4; j++) { const index = (j + 5 * row + (side > 0 ? 2 : 1) + (row % 3 === 0 ? 3 : 1)) % 6; chair(k, x, y, side * (1.091 + 0.552 * j), 0, "lecture", colors[index]); }
  }
  k.contact(-1.22, cz, 6.809, 3.448, 0.128), k.block(-1.224, cz, 5.525, 2.265);
 }
 for (let col = 0; col < 14; col++) for (let row = 0; row < 12; row++) {
  const tone = col < 6 && row % 4 < 2 || col > 7 && row > 1 && row < 10 ? "#555e63" : "#adb6b7"; plane("D", (col - 6.5) * 0.635, 5.021, (row - 5.5) * 0.594, 0.621, 0.581, tone);
 }
 for (const x of [-3.245, -1.165, 1.121, 3.399]) for (const z of [-2.276, 0, 2.276]) ceilingLamp(k, x, 4.965, z, 1.056, 0.463);
 box(4.356, 3.341, 0, 0.062, 2.099, 3.655, "#444542"), plane("W", 4.311, 3.336, 0, 3.533, 1.973, "#e2ebe8", "paint", "scene", [0.83, 0.91, 1.11, 1.04]), box(4.323, 4.438, 0, 0.174, 0.094, 3.847, light);
 for (const s of sides) {
  box(4.104, 1.383, s * 2.007, 0.086, 1.164, 2.674, "#8e9997"), plane("W", 4.053, 1.386, s * 2.007, 2.571, 1.081, "#dce6e0");
  for (const ds of sides) { const z = s * 2.007 + 1.184 * ds; box(4.104, 0.49, z, 0.038, 0.726, 0.042, "#68736f"), box(4.104, 0.189, z, 0.452, 0.057, 0.065, "#666d69"); }
  k.block(4.104, s * 2.007, 0.459, 2.67);
 }
 box(3.736, 0.963, -0.232, 0.557, 0.067, 1.66, "#cbbea8"); for (const z of [-0.929, 0.458]) box(3.741, 0.536, z, 0.5, 0.832, 0.069, "#787e7a");
 box(3.748, 0.728, 0.795, 0.612, 1.199, 0.673, "#a47e56", "wood"), box(3.763, 1.389, 0.798, 0.654, 0.139, 0.69, "#616b69"), k.block(3.815, 0.031, 0.799, 2.229), api || box(0.334, 1.013, 0.938, 0.224, 0.029, 0.179, "#dbd3b8", "paint", "after", -0.19), fallen(k, 2.687, 0.147, 2.567, 1.688, 14), vine(k, 1.706, 4.501, 3.445, 2.64, "N");
}
function installLectureQuadrangle(kit, map, api = null) {
 const zones = []; for (const [group, first, last] of [["DK 1\u20134", 1, 4], ["DK 5\u20138", 5, 8]]) {
  const origin = map(277.44, first === 1 ? 565.69 : 463.38), k = kit.district(group + " \xB7 lecture court", origin, 7490 + first); for (const [id, u, v] of lectureMap) {
   if (id === 2 || id < first || id > last) continue; const [x2, z2] = map(u, v); if (id === 6 && api?.dk6) {
    const hall = kit.district("DK 6 \xB7 2023 interpretation", [x2, z2], 27164); zones.push(installDk6(hall, api, lectureShell(hall, 0, 0, 6, !0))), hall.finish();
   } else lectureShell(k, x2 - origin[0], z2 - origin[1], id, !1, !!api);
  }
  k.finish();
 }
 const [, dk2px, dk2py] = lectureMap.find(([id]) => id === 2), [x, z] = map(dk2px, dk2py), interior = kit.district("DK 2 \xB7 representative lecture room", [x, z + dk2Roof.zOffset], 91131);
 return vestibule(interior), lectureRoom(interior, api), interior.finish(), zones;
}
export { installLectureQuadrangle, lectureMap };
