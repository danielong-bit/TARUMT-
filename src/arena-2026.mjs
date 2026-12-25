import { gateLocal } from "./campus-packs/campus-road-plan.mjs";
import { crossingBars } from "./arena-frontage-plan.mjs";
import { sportKit } from "./sports-kit.mjs";
const { sin, cos, PI } = Math;
function crown(T, k) {
 const { root, H, B, C, material, path, panel, growth, wild, api, brick } = k, trim = 14212057, charcoal = 2700087, rack = sportKit(T, root, "Arena \xB7 east grandstand"), { beam, box, sign } = rack, shutters = (x, y, z, w, h, yaw) => {
  box(x, y, z, w, h, 0.08, 1524548, yaw); for (let i = -6; i <= 6; i++) box(x + 0.05 * sin(yaw), y + i * h / 13, z + 0.05 * cos(yaw), w, 0.022, 0.022, 4087902, yaw);
 }; B(28.45, H + 4.26, 2.05, 3.46, 8.52, 27.9, 15199211), B(28.45, H + 8.46, 2.05, 3.77, 0.38, 28.24, 12963793), B(28.44, H + 8.16, 2.05, 3.65, 0.085, 28.08, 5333868);
 for (let j = -3; j <= 3; j++) { let z = 2 + j * 3.85; box(26.69, H + 5.93, z, 0.09, 4.35, 0.264, 5334123); for (let t = 0; t < 6; t++) box(26.61, H + 4.14 + t * 0.68, z, 0.12, 0.052, 0.29, trim); }
 for (let j = -1; j <= 1; j++) box(28.4 + j * 0.73, H + 5.96, 16.024, 0.154, 4.38, 0.05, 4740185); B(24.56, H + 1.87, 17.28, 7.64, 3.74, 5, 16767679, 0, 0, 0, root, brick);
 for (let j = 0; j < 3; j++) shutters(22.18 + j * 2.41, H + 0.96, 19.808, 2.14, 1.84, 0); for (let j = 0; j < 4; j++) box(20.88 + j * 2.41, H + 1.87, 19.9, 0.186, 3.74, 0.32, 12170666);
 for (let j = 0; j < 2; j++) shutters(20.705, H + 0.96, 16 + j * 2.37, 2.12, 1.84, -PI / 2); for (const y of [2, 3.76])
  box(24.55, H + y, 19.86, 7.91, 0.165, 0.35, 11380634), box(20.64, H + y, 17.23, 0.31, 0.17, 5.2, 11907753);
 for (let i = 0; i <= 12; i++) box(20.8 + 0.625 * i, H + 4.236, 19.77, 0.033, 0.94, 0.044, 7502970); for (const y of [4.22, 4.69]) box(24.55, H + y, 19.77, 7.59, 0.033, 0.055, 6976630);
 const obstacle = (x, z, w, d, h) => { api.support && api.block(x, z, w, d, 0, { minY: H, maxY: H + h }); };
 obstacle(28.45, 2.05, 3.46, 27.9, 8.52), obstacle(24.56, 17.28, 7.64, 5, 3.74), B(20.445, H + 0.565, 0, 0.45, 1.13, 28, 16762787, 0, 0, 0, root, brick), box(20.48, H + 1.13, 0, 0.52, 0.118, 28.1, 12961471);
 for (let j = -2; j <= 2; j++) {
  let z = 5.42 * j; box(20.214, H + 0.516, z, 0.1, 0.986, 0.63, 5596516), box(20.168, H + 0.522, z, 0.044, 0.93, 0.548, 7966863), box(20.14, H + 0.51, z - 0.188, 0.048, 0.05, 0.037, trim);
  for (let i = -4; i <= 4; i++) box(20.33, H + 1.355, z + i * 0.565, 0.02, 0.426, 0.022, charcoal); box(20.33, H + 1.59, z, 0.04, 0.036, 4.68, charcoal);
 }
 sign(20.14, H + 0.66, -12.45, 2.51, 0.654, -PI / 2, "TAR UMT", "SKY FIELD     /     LEVEL 6", { bg: "#eeeae0", ink: "#214462", accent: "#bf3726" }); for (let j = -3; j <= 3; j++) {
  const z = j * 4.85;
  beam([26.5, H + 2.55, z], [22.8, H + 5.74, z], 0.096, charcoal), box(23.31, H + 5.49, z, 0.37, 0.116, 0.37, 4803920), box(23.31, H + 5.418, z, 0.249, 0.035, 0.249, 16774863, 0, 0, 0, rack.glowing);
 }
 for (let n = 0; n < 9; n++) box(20.48 + n, H + 5.965 - 0.08 * n, 0, 0.08, 0.09, 30.35, charcoal);
 box(20.36, H + 6.105, 0, 0.15, 0.26, 30.57, 9674656), B(0, H + 1.605, -23.47, 5.35, 3.21, 3.26, 15304275), obstacle(0, -23.47, 5.35, 3.26, 3.24), box(0, H + 3.225, -23.47, 5.55, 0.097, 3.45, trim), box(0, H + 3.31, -23.57, 3.66, 0.088, 2.53, 2437174);
 for (const y of [0.787, 2.38]) {
  box(0, H + y, -21.816, 3.89, 1.438, 0.06, 1323313); for (let i = -2; i <= 2; i++)
   box(i * 0.751, H + y, -21.766, 0.7, 1.36, 0.047, y > 2 ? 4818571 : 2183252), box(i * 0.751 - 0.362, H + y, -21.713, 0.044, 1.437, 0.041, 2307128);
  for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) box(s * 2.687, H + y, -23.47 + i * 0.91, 0.05, 1.34, 0.85, 2773845);
 }
 box(0, H + 1.587, -21.42, 5.54, 0.113, 1.43, 15329498); for (const a of [-1, 1]) for (const b of [-1, 1]) {
  const x = a * 23, z = b * 24.9; C(x, H + 5.97, z, 0.272, 11.94, 0.272, 8951192); for (const s of [-1, 1]) box(x + s * 0.165, H + 5.79, z + b * 0.269, 0.027, 11.4, 0.027, 4871768);
  if (!api.lite) for (let i = 1; i < 42; i++) box(x, H + 0.269 * i, z + b * 0.269, 0.35, 0.019, 0.023, 6516594); C(x, H + 11.35, z, 1.89, 0.1, 1.89, 4278345); for (let j = 0; j < 12; j++) {
   const a2 = j * PI / 6;
   box(x + sin(a2) * 0.87, H + 11.74, z + cos(a2) * 0.87, 0.031, 0.76, 0.031, charcoal), beam([x + sin(a2) * 0.87, H + 12.12, z + cos(a2) * 0.87], [x + sin(a2 + PI / 6) * 0.87, H + 12.12, z + cos(a2 + PI / 6) * 0.87], 0.035, charcoal);
  }
  const yaw = Math.atan2(-x, -z); for (let i = -2; i <= 2; i++) for (let j = 0; j < 3; j++) {
   const px = x + i * 0.51 * cos(yaw), pz = z - i * 0.51 * sin(yaw), py = H + 12.23 + j * 0.505;
   box(px, py, pz, 0.478, 0.454, 0.274, 3422778, yaw, 0, 0.37), box(px + 0.139 * sin(yaw), py - 0.054, pz + 0.139 * cos(yaw), 0.364, 0.345, 0.036, 12370870, yaw, 0, 0.37);
  }
 }
 rack.end(), root.userData.standDetail = rack.root;
 for (let j = 0; j < 34; j++) { const z = -14.8 + j * 0.879, h = 1.3 + 3.13 * (0.5 + 0.5 * sin(j * 12.74)); panel(wild, 20.216, H + 6.194 - h / 2, z, 1.72, h, -PI / 2, growth); }
}
function portico(T, k) {
 const { root, B, quad, path, H, apron, material, api, panel, growth, wild, brick } = k, glass = new T.MeshStandardMaterial({ name: "Arena / cool laminated glass", color: 5478293, transparent: !0, depthWrite: !1, side: T.DoubleSide, opacity: 0.55, roughness: 0.17, metalness: 0.29 }), f = sportKit(T, root, "Arena \xB7 entrance joinery"), { box, beam } = f, [cx, cz, a] = path(17, 28.68), pt = (u, y, v) => [cx + cos(a) * u + sin(a) * v, y, cz - sin(a) * u + cos(a) * v], obj = (u, y, v, w, h, d, c, angle = 0) => box(...pt(u, y, v), w, h, d, c, a, 0, angle), steel = 8951701, ink = 3161921;
 for (let i = -4; i <= 4; i++) {
  let u = i * 1.36;
  if (beam(pt(u, 3.46, -1.34), pt(u, 3.23, 4.3), 0.086, steel, 0.134), i % 2 === 0 && (beam(pt(u, 5.52, -0.48), pt(u, 3.246, 4.08), 0.042, steel), obj(u, 3.265, 4.095, 0.132, 0.142, 0.136, ink)), i === 4) break;
  for (let j = 0; j < 4; j++) {
   const p = (x2, z2) => pt(x2, 3.52 - 0.041 * z2, z2), v = -1.29 + j * 1.38; quad(glass, p(u + 0.024, v), p(u + 1.337, v), p(u + 1.337, v + 1.35), p(u + 0.024, v + 1.35));
  }
 }
 for (let j = 0; j < 5; j++) obj(0, 3.486 - j * 0.056, -1.3 + j * 1.38, 10.97, 0.074, 0.082, steel); obj(0, 3.216, 4.27, 11.09, 0.193, 0.15, ink), obj(0, 3.21, -1.19, 10.99, 0.37, 0.29, 12935729);
 const lens = f.finish("drop-off canopy lens", { emissive: 16763275, emissiveIntensity: 0.42 }); lens.userData.sportShadow = !0;
 for (const u of [-3.69, 0, 3.69]) box(...pt(u, 3.13, 0.85), 2.06, 0.044, 0.098, 16773074, a, 0, 0, lens);
 root.userData.updatePorticoLenses = (blend) => { lens.emissiveIntensity = 0.42 * (1 - blend); }; const paving = material("drop-off paving", 12170665, 256, 256, (g, w, h) => {
  g.fillStyle = "#b4afa1", g.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++)
   g.fillStyle = ["#c2bcab", "#c4bfaf", "#c8c0ad", "#bbb8ac"][(i + 3 * j) % 4], g.fillRect(i * 64 + 0.5, j * 64 + 0.5, 63, 63);
 }), road = material("Arena side road", 5527641, 256, 256, (g, w, h) => {
  g.fillStyle = "#515357", g.fillRect(0, 0, w, h); for (let j = 0; j < 16e3; j++)
   g.fillStyle = j % 2 ? "#616164" : "#424447", g.fillRect(j * 191 % 256, (j * 73 + (j / 256 | 0) * 11) % 256, 1, 1);
 }), paint = material("parking enamel", 15000276), kerb = material("black kerb", 2369322), edging = material("brick edge", 12412742);
 for (const m of [paint, kerb, paving, edging, glass]) m.userData.bayuTrim = !0;
 const local = (u, v) => { const [x2, , z2] = pt(u, 0, v); return [x2, z2]; }, world = (x2, z2) => [x2, z2], drive = (u, z2) => [cx + (u + sin(a) * (z2 - cz)) / cos(a), z2];
 function patch(m, u, v, w, d, depth = 0.068, frame = local) {
  const spacing = frame === drive ? 0.32 : frame === world ? 0.38 : 1.35, n = Math.ceil(w / spacing), b = Math.ceil(d / spacing);
  function q(i, j) { const [x2, z2] = frame(u + w * (i / n - 0.5), v + d * (j / b - 0.5)); return [x2, (apron?.delta(x2, z2) ?? 0) + depth, z2]; }
  function toe(A, B2) { const foot = ([x2, y, z2]) => [x2, y - 0.24, z2]; quad(m, A, B2, foot(B2), foot(A)); }
  for (let i = 0; i < n; i++) for (let j = 0; j < b; j++) {
   const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), D = q(i, j + 1);
   quad(m, A, B2, C, D, i * w / n / 2, (i + 1) * w / n / 2, j * d / b / 2, (j + 1) * d / b / 2), m === road && (i || toe(D, A), i === n - 1 && toe(B2, C), j || toe(A, B2), j === b - 1 && toe(C, D));
  }
 }
 patch(paving, -1, 1.96, 11.5, 2.94), patch(edging, -6.61, 2.47, 0.25, 1.72, 0.076), patch(road, -1, 5.31, 11.5, 3.92, 0.071);
 // The portico now has a dropped crossing instead of parking lines across the moving lane.
 for (const [u,v,end] of crossingBars) patch(paint, (u+end)/2, v, end-u, .294, .098, gateLocal);
 patch(paint, -1.15, 3.57, 10.42, 0.119, 0.09);
 patch(road, 8.265, 34.13, 7.03, 3.98, 0.083, drive);
 for (let j = 0; j < 11; j++) patch(j % 2 ? kerb : paint, 21.63 + j * 0.759, 32.26, 0.756, 0.185, 0.103, world);
 for (let j = 0; j < 4; j++) patch(paint, 23.92 + j * 0.39, 34.11, 0.18, 3.16, 0.098, world); for (let j = 0; j < 3; j++) patch(paint, 26.13 + j * 1.44, 34.13, 0.78, 0.075, 0.098, world);
 for (const [x2, z2, d] of [[25.7, 34.99, 1], [28.77, 32.7, -1]]) {
  patch(paint, x2, z2, 1.32, 0.16, 0.1, world); for (let j = 0; j < 9; j++) patch(paint, x2 + d * (0.3 + j * 0.063), z2, 0.073, 0.62 - 0.07 * j, 0.102, world);
 }
 f.end(), root.userData.entranceDetail = f.root; const screen = material("aluminium fins", 7616039, 128, 128, (g, w, h) => {
  g.fillStyle = "#44271e", g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++)
   g.fillStyle = "#853d2d", g.fillRect(i * 16, 0, 9, h), g.fillStyle = "#ad6441", g.fillRect(i * 16, 0, 2, h);
 }); for (let i = 41; i < 47; i++) {
  const edge = (j, y) => { let [x2, z2] = path(j, 29.4); return [x2, y, z2]; }; quad(screen, edge(i, 4.82), edge(i + 1, 4.82), edge(i + 1, 19.68), edge(i, 19.68), 0, 2.75, 0, 6);
 }
 const logo = material("north elevation letters", 9974566, 1536, 384, (g, w, h) => {
  g.font = "italic 900 342px Arial,sans-serif", g.textAlign = "center", g.textBaseline = "middle"; const text = "TARUMT", measure = g.measureText(text).width;
  g.translate(w / 2, h / 2), g.scale(1450 / measure, 1.08), g.fillStyle = "#cf122e", g.fillText("TAR", -measure / 2 + g.measureText("TAR").width / 2, 9), g.fillStyle = "#1570b0", g.fillText("UMT", measure / 2 - g.measureText("UMT").width / 2, 9);
 }, 0.35); for (let i = 0; i < 24; i++) {
  const edge = (j, y) => { let [x2, z2] = path(41 + j * 0.25, 29.54); return [x2, y, z2]; }; quad(logo, edge(i, 9.09), edge(i + 1, 9.09), edge(i + 1, 15.17), edge(i, 15.17), i / 24, (i + 1) / 24);
 }
 const [x, z, t] = path(47.95, 29.85), base = apron?.delta(x, z) ?? 0;
 B(x, (H + base) / 2, z, 4.87, H - base, 3.65, 16771281, t, 0, 0, root, brick), B(x, H + 0.083, z, 4.99, 0.19, 3.75, 12891558, t), api.block(x, z, 4.87, 3.65, t, { minY: base - 0.16, maxY: H + 0.18 });
 for (let i = 0; i < 10; i++) { const [x2, z2, t2] = path(41.25 + i * 0.57, 29.79); panel(wild, x2, 18.07, z2, 3.44, 4.73, t2, growth); }
}
export { crown, portico };
