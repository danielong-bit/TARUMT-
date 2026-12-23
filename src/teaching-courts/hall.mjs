import { solarBay, teachingPanel } from "../solar-bay.mjs";
import { sides } from "./bay-kit.mjs";
import { DTAR_LIFT, DTAR_PLANTER, dtarLevels, makeDtarSteps, makeDtarSideApron, dtarPlanterContact, dtarLeafKit } from "./dtar-porch.mjs";
import { chair, ceilingLamp, grove, vine, fallen } from "./fixtures.mjs";
const cream = "#eee6d2", plaster = "#f1e9dc", clay = "#f8e6dd", white = "#ffffff", charcoal = "#29262b", trim = "#644333", steel = "#95968a", dtar = "DEWAN TUNKU ABDUL RAHMAN", gilt = "#c4ad82", gold = "#c79648", ivory = "#ebd69e", roomFloor = 0.135, porchFloor = 0.126, bay = 3.2;
function chromeTitle(g) {
 g.font = "bold 95px Arial, sans-serif"; const ratio = 477 / Math.max(1, g.measureText(dtar).width); g.scale(ratio, 1); const a = g.createLinearGradient(0, 21, 0, 108);
 [["#f6eddf", 0], ["#e1dbcb", 0.377], ["#fffdf4", 0.493], ["#9a907e", 0.558], ["#f8f2e3", 0.844], ["#cfc6ae", 1]].forEach(([c, n]) => a.addColorStop(n, c)), g.fillStyle = a, g.fillText(dtar, 256 / ratio, 67);
}
function runner(k) {
 const { plane } = k, x = -1.436, w = 22.542; plane("U", x, 0.143, 0, w, 2.03, "#ad354b", "cloth", "scene", [0.92, 1.035, 1.12, 0.84]); for (const s of sides)
  plane("U", x, 0.142, s * 1.036, w, 0.057, "#673a39", "cloth"), plane("U", x, 0.147, s * 0.981, w, 0.027, "#d28577", "cloth"), plane("U", x, 0.148, s * 0.933, w, 0.011, "#ca5f63"), k.contact(x, s * 1.026, w * 1.65, 0.089, 0.152);
}
function rearDrop(k) {
 const { face, box } = k; box(14.291, 3.986, 0, 0.112, 5.818, 19.98, "#2e2b2e");
 const n = k.lite ? 28 : 52, m = k.lite ? 5 : 8, dz = 19.33 / n, dy = 5.713 / m, point = (j, u) => [14.169 + (j % 2 === 0 ? -0.036 : 0.022), 1.083 + u * dy, -9.665 + j * dz], light = (j, u) => {
  const [, y, z] = point(j, u), h = (y - 1.083) / 5.713; let spill = 0.29 + 0.17 * h + 0.59 * Math.exp(-h * 10);
  for (const x of [-6, -2, 2, 6]) { const q = (z - x) / (1.98 - 1.477 * h); spill += (0.26 + 0.938 * h) * Math.exp(-q * q); }
  return spill * (0.958 + 0.039 * Math.cos(j * 0.984) + 0.082 * (j % 2));
 }; for (let j = 0; j < n; j++) for (let u = 0; u < m; u++)
  face(
   [point(j, u), point(j + 1, u), point(j + 1, u + 1), point(j, u + 1)], "#514f55", "cloth", "scene", [light(j, u), light(j + 1, u), light(j + 1, u + 1), light(j, u + 1)],
   [j * 0.231, u * 0.619, (j + 1) * 0.231, (u + 1) * 0.619]
  );
 box(12.417, 6.181, 0, 3.776, 0.217, 18.63, "#373139"); for (const z of [-6, -2, 2, 6])
  k.ring(13.217, 6.019, z, 0.135, 0.187, "#2c2827", "paint", 8, 0.165), k.ring(13.217, 5.919, z, 0.109, 0.024, "#edd0a2", "glow", 8, 0.099, "present");
}
function proscenium(k) {
 for (const s of sides) {
  k.box(10.287, 1.167, s * 4.931, 0.389, 0.178, 6.998, "#704e37"), k.plane("U", 10.287, 1.262, s * 4.931, 0.374, 6.92, "#56382b"); for (let i = 0; i < 11; i++) {
   const z = s * (1.865 + i * 0.599), r = 0.336 + 0.041 * Math.sin(i * 2.324);
   grove(k, 10.261, 1.242, z, r, "scene", i % 3 === 0 ? 1.67 : 1.18), i % 2 === 0 && (grove(k, 10.316, 1.21, z + 0.142, r * 1.493, "after", 1.912), vine(k, 9.841, 1.116, z, 0.728 + 0.139 * Math.cos(i * 0.712), "W"));
  }
 }
}
function ceilingDetails(k) {
 for (const x of [-9.3, 1.88, 10.221]) {
  k.plane("D", x, 8.087, 0, 1.02, 25.374, "#4b4546"), k.plane("D", x, 8.083, 0, 0.012, 25.364, "#8a8076"); for (let j = -19; j <= 19; j++) k.plane("D", x, 8.081, j * 0.637, 1.04, 0.011, "#9a9189");
 }
 for (const x of [-11.831, -6.482, -0.271, 5.294, 9.253])
  for (const z of [-9, -4.5, 0, 4.5, 9])
   k.plane("D", x, 8.196, z, 2.076, 0.971, "#efe9db", "paint", "scene", [0.89, 0.91, 1.12, 1.07]);
}
function portico(k, gradePorch = !1) {
 const { box, solid, block, plane, sign, ring, contact } = k, [landing, firstStep] = dtarLevels(), postFoot = gradePorch ? landing.height : 0.09, bedFoot = gradePorch ? firstStep.height - 0.01 : 0.074;
 gradePorch ? makeDtarSteps(k) : (box(-16.37, 0.049, 0, 7.48, 0.15, 25.87, "#b9b1a4", "stone"), plane("U", -16.37, porchFloor, 0, 7.48, 25.87, "#d1c8b9", "tile")); for (const s of sides) {
  if (!gradePorch) for (const dz of [2.11, 4.16, 8.65]) plane("U", -16.61, porchFloor + 2e-3, s * dz, 6.97, 0.31, "#b98976", "tile"); const z = DTAR_PLANTER.z * s;
  solid(-14.25, 4.45, z, 2.41, 8.83, 4.35, clay, "brick"); for (const dz of [-2.08, 0, 2.08]) box(-15.492, 4.51, z + dz, 0.24, 8.92, 0.31, plaster, "stone");
  for (const h of [0.26, 4.27, 8.63]) box(-15.525, h, z, 0.25, 0.42, 4.52, cream, "stone");
  box(-14.23, 8.87, z, 2.96, 0.21, 4.79, cream, "stone"), box(-14.23, 8.98, z, 3.02, 0.057, 4.83, "#b5aba0", "metal"), box(-14.7, 4.27, s * 12.93, 1.86, 0.41, 0.23, cream), solid(-16.39, (0.604 + bedFoot) / 2, z, 1.22, 0.604 - bedFoot, 3.07, "#a49480", "stone"), plane("U", -16.39, 0.609, z, 1.11, 2.95, "#48392e");
  for (let n = -1; n <= 1; n++) grove(k, -16.39, 0.6, z + n * 0.94, 0.69, "scene", 1.39);
  for (const d of sides) box(-17.31, (1.09 + postFoot) / 2, z + d * DTAR_PLANTER.postOffset, 0.058, 1.09 - postFoot, 0.06, steel, "metal");
  for (const h of [0.77, 1.09]) box(-17.31, h, z, 0.058, 0.053, 3.57, steel, "metal");
  block(-17.31, z, 0.059, 3.55), gradePorch ? dtarPlanterContact(k, z) : contact(-16.65, z, 2.5, 4.9, porchFloor + 6e-3);
 }
 box(-15.42, 6.85, 0, 0.25, 3.46, 17.4, plaster, "stone"), box(-15.57, 6.98, 0, 0.081, 1.54, 17.13, "#283032", "metal");
 for (let i = -16; i <= 16; i++) box(-15.631, 6.98, i * 0.52, 0.048, 1.56, 0.05, "#ddd7ca", "metal"); for (const y of [6.29, 7.35, 7.72]) box(-15.633, y, 0, 0.063, 0.046, 17.19, plaster);
 box(-15.49, 8.56, 0, 0.66, 0.39, 17.95, cream, "stone"), box(-15.55, 8.81, 0, 0.83, 0.093, 17.96, "#b4b0a3", "metal"), box(-14.32, 5.88, 0, 2.83, 0.33, 17.8, cream), k.oriented(-16.04, 6.95, 0, [1.27, 0.55, 0], [-0.035, 0.079, 0], [0, 0, 11.94], "#9a4f3c", "metal"), box(-16.68, 6.62, 0, 0.092, 0.154, 11.99, "#884637"), box(-16.07, 5.02, 0, 6.33, 0.35, 16.96, "#ded8c9", "stone");
 for (const z of [-8.07, -2.69, 2.69, 8.07]) {
  const down = gradePorch ? DTAR_LIFT : 0;
  ring(-18.78, 2.5 - down * 0.5, z, 0.237, 4.82 + down, plaster, "paint", k.lite ? 10 : 18, 0.225), block(-18.78, z, 0.53, 0.53), box(-18.78, 0.225 - down, z, 0.58, 0.247, 0.58, gradePorch ? "#4d6776" : cream, "stone");
  for (let i = 0; i < 3; i++) box(-18.78, 4.56 + i * 0.132, z, 0.54 + i * 0.15, 0.14, 0.54 + i * 0.15, cream);
  box(-16.03, 4.835, z, 6.32, 0.271, 0.335, "#d3ccb9"), contact(-18.78, z, 1.28, 1.36, 0.132 - down);
 }
 for (const [x, y, w, h, l] of [[-19.1, 5.38, 0.47, 0.787, 17.35], [-19.21, 5.02, 0.56, 0.124, 17.52], [-19.21, 5.749, 0.65, 0.117, 17.68], [-19.26, 5.87, 0.77, 0.144, 17.94]])
  box(x, y, 0, w, h, l, cream, "stone");
 for (const s of sides)
  box(-16.22, 5.37, 8.59 * s, 5.86, 0.75, 0.21, cream), box(-16.22, 5.798, 8.65 * s, 6.19, 0.12, 0.29, cream);
 sign("W", -19.348, 5.395, 0, 9.37, 0.759, dtar, "#273955", null, "heading"); for (const z of [-5.45, 0, 5.45]) ceilingLamp(k, -16.74, 4.78, z, 0.34, 0.34);
}
function leaves(k, center) {
 const { box, block } = k; for (const s of sides) {
  const z = center + s * 1.095; box(-13.42, 1.417, z, 1.079, 2.565, 0.082, "#754536"), block(-13.42, z, 1.079, 0.095), box(-12.99, 1.414, center + s * 1.17, 0.44, 2.59, 0.124, "#69382a");
  for (const i of sides) for (const j of [0, 1, 2, 3])
   box(-13.42 + i * 0.227, 0.49 + j * 0.61, z - s * 0.057, 0.382, 0.473, 0.044, "#905a43"), box(-13.42 + i * 0.227, 0.49 + j * 0.61, z - s * 0.081, 0.315, 0.399, 0.018, "#79402b");
  box(-13.747, 1.27, z - s * 0.122, 0.071, 0.285, 0.042, "#c4a472", "metal");
 }
 box(-12.99, 2.755, center, 0.445, 0.122, 2.46, "#734532");
}
function threshold(k) {
 const { box, solid, plane, sign } = k, entryLeft = bay - 1.19, entryRight = bay + 1.19; solid(-12.98, 4.32, 0, 0.36, 8.61, entryLeft * 2, plaster, "stone"); for (const s of sides) {
  solid(-12.98, 4.32, s * (12.86 + entryRight) / 2, 0.36, 8.61, 12.86 - entryRight, plaster, "stone"), box(-12.98, 5.64, s * bay, 0.36, 5.991, 2.38, plaster, "stone"), leaves(k, s * bay);
  for (const w of [0.77, 0.32]) for (const u of sides)
   plane("W", -13.176, 3.29 + u * w * 0.5, s * bay, w, 0.023, "#9f9381"), plane("W", -13.176, 3.29, s * bay + u * w * 0.5, 0.023, w, "#9f9381");
  plane("W", -13.187, 2.63, s * 6.46, 3.49, 2.86, "#eee2ce", "brick"); for (const z of [1.516, 8.23]) k.ring(-13.211, 2.63, s * z, 0.149, 5.08, cream, "paint", 12);
  sign("E", -12.78, 3.12, s * bay, 1.04, 0.32, "KELUAR", "#f6f7dd", "#247344");
 }
 plane("W", -13.17, 2.62, 0, 2.756, 2.84, "#f4e8da", "brick"), box(-13.201, 2.19, 0, 0.054, 1.001, 1.32, "#69583e", "metal"), box(-13.235, 2.19, 0, 0.035, 0.965, 1.26, "#ccbd99", "metal"), sign("W", -13.256, 2.19, 0, 1.195, 0.881, "DTAR \xB7 commemorative plaque", "#463823", null, (g) => {
  g.font = "bold 16px Arial", g.fillText("TUNKU ABDUL RAHMAN", 256, 26, 482), g.font = "13px Arial", g.fillText("PUTRA AL-HAJ", 256, 45, 354);
  for (let n = 0; n < 6; n++) g.fillRect(84, 61 + n * 9, n === 5 ? 200 : 345 - n % 2 * 18, 1.42);
 }); for (const y of [0.86, 1.1, 4.15]) box(-13.174, y, 0, 0.026, 0.029, 3.35, "#a59787"); box(-13.178, 4.99, 0, 0.019, 0.674, 16.53, "#5d5047");
 for (const y of [4.677, 5, 5.298]) box(-13.209, y, 0, 0.035, 0.043, 16.58, cream); for (let i = -16; i <= 16; i++) box(-13.204, 4.98, i * 0.5, 0.036, 0.631, 0.034, cream);
}
function returnWall(k) {
 const { plane, face, box } = k; for (const [z, w] of [[0, 3.826], [-8.53, 8.012], [8.53, 8.012]]) {
  plane("E", -12.794, 1.352, z, w, 2.41, "#cbaa93", "wood"); for (const y of [0.23, 0.664, 2.035, 2.471]) plane("E", -12.789, y, z, w, 0.104, "#76432e"); for (const dz of w > 4 ? [-1.99, 1.99] : [0])
   for (const [x, d, ink] of [[-12.786, 0.868, "#6e3b27"], [-12.781, 0.748, "#efba86"]])
    k.placard(x, 1.351, z + dz, [0, d, -d], [0, d, d], ink, "wood");
 }
 const low = 3.445, high = 8.235, half = 12.57, rise = (high - low) / 4, pitch = 2 * half / 18;
 plane("E", -12.787, (low + high) / 2, 0, 2 * half, high - low, "#b9a580"), box(-12.742, low - 0.057, 0, 0.156, 0.116, 2 * half, "#c6ac74");
 const coffee = [[3, 4, 9, 10, 16, 21, 25, 26, 31], [8, 9, 18, 24, 30], [5, 14, 19, 28], [1, 2, 6, 7, 12, 13, 17, 23, 24, 29, 30, 34]], ochre = [[1, 7, 8, 12, 18, 19, 23, 24, 27, 32], [4, 5, 12, 20, 27, 28], [7, 8, 15, 20, 23, 29], [5, 9, 10, 14, 15, 20, 22, 26, 31, 32]];
 for (let row = 0; row < 4; row++) for (let i = 0; i < 35; i++) {
  const dark = coffee[row].includes(i), accent = ochre[row].includes(i), base = (row + i) % 2 === 0 ? 0 : 1, y = low + row * rise, z = half - i * pitch / 2, x = -12.773 + (dark || accent ? 0.023 : 0), a = [x, y + base * rise, z - 0.011], b = [x, y + base * rise, z - pitch + 0.011], c = [x, y + (1 - base) * rise, z - pitch / 2], shade = 0.98 + (i * 11 + row * 3) % 7 * 0.012;
  face(
   base ? [b, a, c] : [a, b, c], dark ? "#5e4336" : accent ? "#d4a353" : "#f5e3b0", "cloth", "scene", [shade * 0.96, shade, shade * 1.035], [i * 0.3, row * 0.41, i * 0.3 + 0.55, row * 0.41 + 0.69]
  );
 }
 box(-12.58, 5.735, 0, 0.34, 2.716, 4.72, "#262429"), plane("E", -12.402, 5.735, 0, 4.604, 2.607, "#53616a", "metal", "scene", [0.59, 0.71, 1.22, 0.92]); for (const s of sides) {
  const center = s * 6.11; box(-12.693, 5.73, center, 0.167, 1.232, 4.102, "#71442a"); for (const j of [-1, 0, 1]) {
   const z = center + j * 1.341; plane("E", -12.598, 5.737, z, 1.281, 1.108, "#353638", "metal", "scene", [0.49, 0.65, 1.43, 0.81]), plane("E", -12.591, 5.573, z, 1.281, 0.033, "#3f3429");
  }
  plane("E", -12.719, 5.873, s * 10.535, 3.876, 1.852, "#623421", "wood"); for (let j = 0; j < 5; j++) plane("E", -12.71, 5.244 + 0.286 * j, s * 10.535, 3.85, 0.029, "#402016");
  const sections = k.lite ? 16 : 32, y0 = 3.62, y1 = 5.128, arc = (i, h) => {
   const t = i / sections * Math.PI / 2; return [-12.79 + 2.32 * Math.sin(t), h, s * (12.632 - 4.094 * Math.cos(t))];
  }, corner = (h) => [-12.79, h, s * 12.632]; for (let j = 0; j < sections; j++) {
   const p = arc(j, y0), q = arc(j + 1, y0), r = arc(j, y1), u = arc(j + 1, y1), v = 0.28 * j, light = 1.05 + 0.14 * Math.sin(2.7 * j);
   face(s > 0 ? [p, r, u, q] : [q, u, r, p], "#ffc496", "wood", "scene", [0.8 * light, 1.17 * light, light, 0.76 * light], [0, v, 0.75, v + 0.31]), face(s > 0 ? [corner(y0), p, q] : [corner(y0), q, p], "#977662"), face(s > 0 ? [corner(y1), u, r] : [corner(y1), r, u], "#633b27");
  }
 }
}
function acousticWall(k, side) {
 const { face, plane, box } = k, dir = side === 1 ? "N" : "S", pitch = 1.31, step = 1.305; plane(dir, 0, 5.48, side * 12.623, 25.86, 5.433, ivory); for (let i = 0; i < 20; i++)
  for (let j = 0; j < 4; j++) {
   const a = -13.12 + pitch * i + j % 2 * pitch * 0.5, y = 2.86 + step * j, d = j % 2 === 1 ? -1 : 1; for (let m = 0; m < 2; m++) {
    const q = a + m * pitch * 0.5, base = y + m * step, hi = y + (1 - m) * step, offset = side > 0 ? 0 : 3, cell = i + offset, term = (cell * 5 + j * 13 + Math.floor(cell / 4) * 7) % 29, pick = term < 7 ? term : (term + 13 * m + 5 * Math.round(Math.sin((cell + j) * 0.9)) + 29) % 29, pale = ["#ead69d", "#eedca9", "#ebd49f", "#eddbab", "#e8d69f", "#e6d2a4"], col = pick < 4 ? "#5c4440" : pick < 8 ? "#d2a75d" : pale[(cell * 7 + j * 11 + m * 5) % pale.length], z = side * (12.609 - (pick < 8 ? 0.053 : 0.01)), a0 = [q + 0.01, base + 7e-3 * (1 - 2 * m), z], a1 = [q + pitch - 0.01, base + 7e-3 * (1 - 2 * m), z], a2 = [q + pitch / 2, hi - 0.01 * (1 - 2 * m), z];
    if (d < 0 && (a0[0] -= pitch * m, a1[0] -= pitch * m, a2[0] -= pitch * m), Math.min(a0[0], a1[0], a2[0]) < -13.04 || Math.max(a0[0], a1[0], a2[0]) > 12.88) continue;
    const glow = 0.934 + 0.068 * Math.cos((i - 0.1) * 1.314 + j * 0.562) + j * 0.031; face(
     m === 0 == side > 0 ? [a0, a2, a1] : [a0, a1, a2], col, "cloth", "scene", [glow * 0.943, glow * 1.048, glow * 0.972], [i * 0.384, j * 0.517, i * 0.384 + 0.618, j * 0.517 + 0.618]
    ), pick < 8 && face([a0, a1, [a1[0], a1[1], side * 12.622], [a0[0], a0[1], side * 12.622]], "#9a784b");
   }
  }
 box(0, 2.7, side * 12.563, 26.06, 0.223, 0.116, gilt, "metal"); for (const [x, w] of [[-2.56, 20.43], [11.42, 3.42]]) {
  plane(dir, x, 1.36, side * 12.619, w, 2.49, "#c6ab92", "wood"); for (const y of [0.263, 2.47]) box(x, y, side * 12.594, w, 0.079, 0.091, "#734432");
 }
 for (let i = -12; i <= 6; i += 2)
  if (box(i, 1.35, side * 12.58, 0.055, 2.21, 0.077, "#613b2b"), i % 4) for (const t of sides) for (const u of sides) k.beam([i + 0.82 * t, 1.356, side * 12.526], [i, 1.356 + 0.72 * u, side * 12.526], 0.064, "#9f6643");
 signExit(k, side);
}
function signExit(k, side) {
 const dir = side === 1 ? "N" : "S"; k.sign(dir, 8.63, 2.71, side * 12.488, 1.028, 0.317, "KELUAR", "#eaffdf", "#207439"); for (const s of sides)
  k.box(8.63 + s * 1.01, 1.32, side * 12.76, 0.113, 2.48, 0.435, "#704337"), k.box(8.63 + s * 1.035, 1.32, side * 13.31, 0.075, 2.43, 0.865, "#6c392a"), k.block(8.63 + s * 1.035, side * 13.31, 0.09, 0.87);
}
function envelope(k, gradePorch = !1) {
 const { solid, box, plane } = k; box(1.065, 0.042, 0, 28.04, 0.177, 25.62, "#a58b74"), plane("U", 1.05, roomFloor, 0, 28.02, 25.54, white, "wood"), runner(k); for (const s of sides) {
  for (const [x, w] of [[-2.685, 20.57], [12.09, 4.82]])
   solid(x, 4.31, s * 12.813, w, 8.61, 0.34, "#f1e7dc", "stone");
  box(8.64, 5.58, s * 12.813, 2.08, 6.121, 0.34, plaster, "stone"); for (let i = -12; i < 14; i += 4)
   i !== 8 && (box(i, 4.33, s * 13.036, 0.392, 8.65, 0.201, clay, "brick"), plane(s < 0 ? "N" : "S", i + 2, 3.58, s * 12.994, 3.675, 0.306, "#d0b7a4"));
  for (const y of [3.29, 8.565]) box(0.377, y, s * 13.035, 28.49, 0.241, 0.375, cream, "stone");
  box(8.63, 3.145, s * 13.528, 2.76, 0.161, 1.264, cream, "stone"), gradePorch ? makeDtarSideApron(k, s) : box(8.63, 0.058, s * 13.816, 3.15, 0.106, 1.996, "#bbb5ac", "stone"), acousticWall(k, s);
 }
 solid(14.59, 4.35, 0, 0.43, 8.66, 25.91, clay, "brick"); for (const z of [-12.62, -6.31, 0, 6.31, 12.62]) box(14.84, 4.3, z, 0.167, 8.55, 0.32, plaster, "stone");
 box(0.23, 8.484, 0, 29.84, 0.397, 26.665, "#e3dccc", "stone"), box(0.23, 8.74, 0, 29.012, 0.143, 25.757, "#b2a998", "metal");
 // Four paired banks leave a central service aisle on the main metal deck.
 const panel = teachingPanel(k);
 for (const side of sides) for (const row of [-2, -1, 1, 2])
  solarBay(panel, .23 + side * 6.84, 8.74 + .143/2, Math.sign(row) * (Math.abs(row)*5 - 2),
   11.78, 4.12, Math.sign(row)*.1, k.lite);
 for (const x of [-9.3, 1.88, 10.221]) { box(x, 8.2, 0, 1.017, 0.178, 25.36, "#514849"); for (let i = -9; i <= 9; i++) box(x, 8.08, i * 1.226, 0.074, 0.078, 0.074, "#fff5d4", "glow", "present"); }
 for (const x of [-11.923, -6.416, -0.337, 5.418, 9.266]) for (const z of [-9, -4.5, 0, 4.5, 9])
  ceilingLamp(k, x, 8.127, z, 1.42, 0.516);
}
function stageFront(k) {
 const { box, plane, block } = k, front = 9.888, back = 14.738, deck = 1.082, half = 1.24, wing = 24.967 / 2 - half; block(12.313, 0, 4.85, 24.967); for (const s of sides) {
  const z = s * (half + wing / 2);
  box(12.313, 0.599, z, 4.85, 0.951, wing, "#965d42"), plane("U", 12.313, deck, z, 4.85, wing, white, "wood"), plane("W", front - 3e-3, 0.604, z, wing, 0.868, "#efc4b3", "wood"), plane("W", front - 7e-3, 0.184, z, wing, 0.089, "#522916"), plane("W", front - 7e-3, 1.036, z, wing, 0.087, "#9c5741");
  for (const offset of [2.254, 4.103, 7.216, 9.065]) {
   const at = s * offset; plane("W", front - 9e-3, 0.598, at, 1.818, 0.516, "#451f16"), plane("W", front - 0.014, 0.598, at, 1.731, 0.461, "#251a16"); for (let j = 0; j < 5; j++)
    plane("W", front - 0.021, 0.421 + j * 0.089, at, 1.723, 0.036, "#875947", "paint", "scene", [0.48, 0.48, 1, 1]);
  }
 }
 const n = 6, tread = 0.27, rise = (deck - roomFloor) / n, join = front + n * tread;
 box((join + back) / 2, 0.599, 0, back - join, 0.951, 2 * half, "#965d42"), plane("U", (join + back) / 2, deck, 0, back - join, 2 * half, white, "wood"); for (let i = 0; i < n; i++) {
  const edge = front + i * tread, top = roomFloor + (i + 1) * rise;
  plane("W", edge, top - rise / 2, 0, 2 * half, rise, "#c6324c", "cloth", "scene", [0.65, 0.65, 1.08, 1.08]), plane("U", edge + tread / 2, top, 0, tread, 2 * half, "#cf394f", "cloth", "scene", [1.08, 0.76, 0.76, 1.08]), plane("W", edge - 3e-3, top - 0.011, 0, 2 * half, 0.022, "#ec7468", "cloth");
 }
}
function stage(k) {
 const { box, plane, face, sign } = k; stageFront(k); for (const s of sides) {
  const n2 = k.lite ? 17 : 32; for (let i = 0; i < n2; i++) {
   const z = s * (7.921 + i * 3.969 / n2), v = z + s * 3.969 / n2, x = 10.704 + 0.082 * (i % 2), q = 10.704 + 0.082 * (1 - i % 2), pts = [[x, 1.1, z], [q, 1.1, v], [q, 5.93, v], [x, 5.93, z]];
   face(s > 0 ? pts : pts.reverse(), i % 3 ? "#c4334e" : "#a62a40", "cloth", "scene", [0.54, 0.82, 1.11, 0.89], [i * 0.24, 0, (i + 1) * 0.24, 4.891]);
  }
  for (const z of [s * 8.12, s * 11.83]) box(11.75, 3.504, z, 1.81, 4.911, 0.122, "#791b37");
  box(11.412, 3.558, s * 12.173, 2.215, 4.943, 0.85, "#88513b"), box(10.493, 4.762, s * 9.736, 0.086, 1.678, 2.95, "#201e1f"), plane("W", 10.441, 4.762, s * 9.736, 2.844, 1.572, "#354149", "metal", "scene", [0.55, 0.6, 1.32, 1.6]);
  for (let j = 0; j < 3; j++) box(9.704, 5.99 - j * 0.287, s * 7.97, 0.345, 0.258, 0.508, "#252525"); box(9.75, 7.17, s * 7.97, 0.028, 2.136, 0.029, charcoal);
 }
 rearDrop(k), box(10.581, 6.046, 0, 0.331, 0.739, 24.851, "#9f243d"); const n = k.lite ? 40 : 86;
 for (let i = 0; i < n; i++) plane("W", 10.406, 6.01, (i + 0.5) * 24.76 / n - 12.38, 24.76 / n, 0.676, i % 2 ? "#811b38" : "#9b1f3b", "paint", "scene", [0.64, 0.76, 1, 0.9]);
 box(10.533, 7.287, 0, 0.342, 1.871, 25.193, ivory); for (let i = 0; i < 15; i++) {
  const z = i * 1.64 - 12.31;
  face([[10.34, 6.378, z], [10.34, 6.378, z + 1.626], [10.34, 8.19, z + 0.814]], i % 5 === 2 ? "#503731" : i % 3 ? gold : "#f2dfa7"), i < 14 && face([[10.34, 8.19, z + 0.82], [10.34, 6.378, z + 1.633], [10.34, 8.19, z + 2.453]], i % 4 ? "#e9cf88" : "#4e3630");
 }
 sign("W", 10.288, 7.259, -0.034, 13.42, 1.01, dtar, "#33271f", null, "heading"), sign("W", 10.27, 7.305, 0, 13.42, 1.01, dtar, "#f4f2df", null, chromeTitle), box(11.02, 1.629, 6.32, 0.524, 1.103, 0.667, "#805139", "wood"), box(11.02, 2.201, 6.32, 0.661, 0.108, 0.797, "#9f6e43"), k.beam([11.05, 2.23, 6.1], [11.23, 2.54, 6.25], 0.021, "#171c20"), box(11.23, 2.547, 6.25, 0.09, 0.042, 0.043, "#272629");
}
function auditorium(k) {
 const { block, plane } = k; for (const side of sides) for (const lane of [0, 1]) {
  const z0 = side * (1.58 + 5.117 * lane); for (let section = 0; section < 2; section++) {
   const x0 = section === 0 ? -7.946 : 1.04, n = section === 0 ? 6 : 5, count = 7, w = (n - 1) * 1.2 + 0.576, d = (count - 1) * 0.594 + 0.499, cx = x0 + (n - 1) * 0.6, cz = z0 + side * (count - 1) * 0.297;
   block(cx, cz, w, d); for (let i = 0; i < n; i++) {
    for (let j = 0; j < count; j++) { const x = x0 + i * 1.2, z = z0 + j * side * 0.594; chair(k, x, roomFloor, z, 0, "banquet", "#88314b"); }
    k.contact(x0 + i * 1.2 - 0.045, cz, 0.985, d * 1.54, 0.141);
   }
  }
  plane("U", -0.53, 0.138, side * 6.076, 19.794, 0.094, "#c09b6e");
 }
 for (const [x, z] of [[1.04, 1.58], [3.44, -5.144], [-5.546, 6.697]])
  k.box(x + 0.03, 0.648, z, 0.319, 0.027, 0.256, "#ada58d", "paint", "after", 0.118), k.box(x + 0.025, 0.666, z, 0.306, 0.019, 0.235, "#ded5be", "paint", "after", 0.119);
}
function installHall(kit, at, { gradePorch = !1 } = {}) {
 const k = kit.district("DTAR \xB7 Block T", at, 40583); envelope(k, gradePorch), portico(k, gradePorch), threshold(k), returnWall(k), stage(k), auditorium(k), ceilingDetails(k), proscenium(k);
 for (const z of [-8.43, -7.98, -5.7, 2.86, 7.983, 8.26]) vine(k, -19.636, 5.814, z, 2.3 + k.rand() * 2.98, "W"); const porchLeaves = gradePorch ? dtarLeafKit(k) : k; for (const s of sides) {
  vine(k, 9.32, 7.37, 12.23 * s, 5.996, s > 0 ? "N" : "S"); for (let i = 0; i < 4; i++) grove(k, 9.461, 0.154, s * (5.321 + i * 0.498), 0.52 + k.rand() * 0.3, "after", 0.87);
  fallen(porchLeaves, -16.63, gradePorch ? 6e-3 : 0.152, 3.2 * s, 2.37, 18); for (const x of [-11.14, 7.129]) fallen(k, x, 0.152, 3.2 * s, 2.37, 18);
 }
 k.finish();
}
export { installHall };
