import { sportKit, stipple } from "./sports-kit.mjs";
import { UA, uaRoofFootprints } from "./sports-plan.mjs";
function installUaSports(T, api, { map } = {}) {
 const [cx, cz] = map ? map(947, 285) : [UA.x, UA.z]; if (Math.abs(cx - UA.x) > 1e-3 || Math.abs(cz - UA.z) > 1e-3) throw Error("UA map scale changed");
 const K = sportKit(T, api.scene, "Sports Complex \xB7 Block UA"), { box, beam, quad, sign, root, end } = K, half = Math.PI / 2, west = -half, light = 14933708, framing = 14207406, white = 15986141, dark = 5002061, chestnut = 8539448, shadow = 4669236, paint = 2516055, pale = 8493454, oxide = 10045749, window = 4351088, copper = 11297602;
 root.userData.gradeAnchor = [cx, cz]; const footprints = [], [mainRoof,returnRoof] = uaRoofFootprints();
 function block(x, z, w, d, minY = -0.19, maxY = 11.37, why = "shell") { api.block(x, z, w, d, 0, { minY, maxY, gradeAnchor: [cx, cz] }), footprints.push({ x, z, w, d, why }); }
 const material = K.map("mineral plaster", (g, w, h) => stipple(g, w, h, "#fffdf3", 0.12), 128, 128), plaster = (x, y, z, w, h, d, c = light) => box(x, y, z, w, h, d, c, 0, 0, 0, material), rail = (x, y, z, w, h, d, c = paint) => box(x, y, z, w, h, d, c, 0, 0, 0, K.dark), glow = (x, y, z, w, h, d) => box(x, y, z, w, h, d, 16773578, 0, 0, 0, K.glowing), deck = K.map("concourse stone", (g, w, h) => {
  stipple(g, w, h, "#cbc3ab", 0.19), g.fillStyle = "#817f76"; for (let i = 0; i < 4; i++)
   g.fillRect(i * w / 4, 0, 1.35, h), g.fillRect(0, i * h / 4, w, 1.35);
 }, 256, 256), slab = (x0, x1, z0, z1, y, mat, colour, u, v) => {
  quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], colour, mat, [0, 0, u, 0, u, v, 0, v]);
 };
 slab(51.35, 58.16, -122.01, -110.18, 0.064, deck, 16777215, 2.76, 4.86), slab(57.96, 62.21, -121.997, -108.13, 0.074, deck, 16777215, 1.76, 5.76), slab(57.96, 80.75, -108.15, -102.86, 0.068, deck, 14868438, 9.2, 2.68);
 for (const side of [-1, 1]) {
  const z = -116.15 + side * 3.91; rail(54.63, 0.067, z, 6.18, 0.018, 0.09, 9141864); for (let x = 51.64; x < 57.94; x += 1.05) rail(x, 0.073, z, 0.692, 9e-3, 0.065, 10328452);
 }
 block(77.445, -117.9, 31.07, 19.4, -0.3, 11.5, "court floor behind rail"), block(59.98, -124.7, 4, 5.8, -0.3, 11.3, "counter back rooms"), block(86.915, -105.9, 12.13, 4.6, -0.3, 7.23, "south-east return"), plaster(mainRoof.x, 11.054, mainRoof.z, mainRoof.w, 0.31, mainRoof.d, 12499624), plaster(75.48, 10.704, -117.9, 35.24, 0.437, 19.79, 15064518), plaster(59.94, 1.93, -124.7, 3.92, 3.87, 5.79, 14338475), plaster(59.967, 3.954, -116.18, 4.19, 0.255, 16.15), plaster(86.915, 3.26, -105.9, 12.13, 6.52, 4.6, 14207414), plaster(returnRoof.x, 6.66, returnRoof.z, returnRoof.w, 0.29, returnRoof.d, 13222312);
 for (const sz of [-1, 1]) {
  const z = -117.9 + sz * 9.594; plaster(77.48, 2.01, z, 30.96, 4.02, 0.205, 12957596), plaster(75.48, 6.9, z, 35, 5.88, 0.203, 14010283), plaster(75.48, 10.19, z, 35, 0.82, 0.218);
  for (const y of [3.998, 6.878, 9.615]) plaster(75.42, y, z + sz * 0.145, 35.32, 0.233, 0.276); for (let j = 0; j < 8; j++) {
   const x = 60.18 + 4.368 * j; rail(x, 6.819, z + sz * 0.115, 4.006, 5.445, 0.048, shadow);
   for (let n = 0; n < 13; n++) rail(x, 4.367 + n * 0.41, z + sz * 0.202, 3.997, 0.232, 0.139, n % 2 ? chestnut : 9525056); if (j > 0) {
    rail(x, 2.3, z + sz * 0.119, 3.31, 1.26, 0.048, window); for (let n = 0; n < 5; n++) rail(x - 1.59 + 0.795 * n, 2.3, z + sz * 0.168, 0.046, 1.33, 0.058, framing);
    plaster(x, 1.61, z + sz * 0.145, 3.57, 0.114, 0.224);
   }
  }
  for (let j = 0; j <= 8; j++) { const x = 58.1 + 4.344 * j, cut = j === 0 && sz === 1 ? 3.984 : 0; plaster(x, (10.47 + cut) / 2, z + sz * 0.107, 0.31, 10.47 - cut, 0.353, 15260866); }
 }
 plaster(92.84, 5.236, -117.9, 0.277, 10.472, 19.18, 13551274); for (let i = 0; i < 5; i++) {
  const x = 82.293 + i * 2.31;
  rail(x, 2.265, -103.551, 1.886, 1.54, 0.063, window), rail(x, 2.265, -103.507, 0.043, 1.54, 0.034, 13225916), plaster(x, 1.422, -103.485, 2.123, 0.133, 0.208), plaster(x, 4.924, -103.496, 1.94, 1.333, 0.15, 7956309);
  for (let k = 0; k < 5; k++) rail(x, 4.403 + k * 0.24, -103.382, 1.941, 0.103, 0.091, copper);
 }
 for (const y of [0.386, 3.632, 6.2]) plaster(86.915, y, -103.553, 12.14, 0.186, 0.19, 14799544); plaster(58.169, 7.183, -117.9, 0.343, 6.484, 19.325, 8807492); for (let j = 0; j < 5; j++) {
  const z = -125.58 + j * 3.84; rail(57.952, 7.206, z, 0.131, 5.387, 3.596, shadow); for (let k = 0; k < 15; k++)
   box(57.846, 4.618 + 0.354 * k, z, 0.267, 0.167, 3.592, k % 3 === 0 ? copper : chestnut, 0, -0.261, 0, K.dark);
  rail(57.689, 7.237, z, 0.056, 5.46, 0.082, 13616042);
 }
 for (let i = 0; i <= 5; i++) { const z = -127.498 + i * 3.835; plaster(57.752, 7.371, z, 0.55, 6.17, 0.301, 15326400), plaster(57.726, 10.572, z, 0.607, 0.276, 0.484, 14075820); }
 for (const y of [4.235, 7.374, 10.198]) plaster(57.71, y, -117.9, 0.585, 0.308, 19.582, 15327177);
 plaster(57.426, 9.157, -117.9, 0.181, 0.943, 19.688, 16115922), sign(57.318, 9.164, -117.9, 18.91, 0.858, west, "TUNKU ABDUL RAHMAN UNIVERSITY OF MANAGEMENT AND TECHNOLOGY", "", { bare: !0, back: !1, bg: "#f4e9d2", ink: "#a03224" });
 for (let i = 0; i < 3; i++) {
  const z = -126.386 + i * 1.691; rail(57.936, 2.14, z, 0.114, 1.69, 1.353, 3756363); for (let j = 0; j < 5; j++) rail(57.844, 1.586 + j * 0.274, z, 0.22, 0.163, 1.356, 8886914);
 }
 const axis = -116.15; for (const side of [-1, 1]) {
  const z = axis + side * 3.625; for (const x of [54.81, 58.114])
   plaster(x, 1.793, z, 0.32, 3.581, 0.335), plaster(x, 0.219, z, 0.449, 0.437, 0.449, 7891801), plaster(x, 3.396, z, 0.446, 0.175, 0.431, framing), block(x, z, 0.45, 0.45, -0.16, 3.78, "portal posts"), beam([x, 2.778, z], [x, 3.395, z - side * 0.879], 0.105, framing);
  const zp = axis + side * 4.117; rail(58.074, 1.422, zp, 0.104, 2.582, 1.95, 2378819), rail(57.98, 1.348, zp, 0.117, 2.35, 1.83, 3436897);
  for (let i = 0; i < 11; i++) rail(57.898, 1.361, zp - 0.83 + i * 0.166, 0.072, 2.366, 0.044, 7313793); for (const y of [0.224, 1.17, 2.458]) rail(57.887, y, zp, 0.127, 0.063, 1.9, paint);
  block(58.017, zp, 0.243, 1.98, -0.1, 3.06, "open gate pockets"); const dx = 56.067; box(dx, 3.719, axis + side * 2.112, 5.358, 0.123, 4.337, oxide, 0, 0, side * 0.206);
  for (let i = 0; i <= 12; i++) box(53.47 + i * 0.432, 3.793, axis + side * 2.112, 0.063, 0.059, 4.348, i % 3 === 0 ? 11625028 : 10573629, 0, 0, side * 0.206, K.dark);
  rail(dx, 3.226, axis + side * 4.24, 5.36, 0.183, 0.126, 7813425), beam([53.35, 3.238, axis + side * 4.27], [53.35, 4.139, axis], 0.142, 15985620);
 }
 rail(56.04, 4.214, axis, 5.448, 0.138, 0.13, 8404277), plaster(53.532, 3.196, axis, 0.211, 0.231, 8.52); for (const x of [54.85, 58.04]) plaster(x, 3.37, axis, 0.213, 0.19, 7.62, 14868424);
 for (const z of [axis - 1.961, axis + 1.961]) glow(56.206, 3.27, z, 1.79, 0.043, 0.125);
 for (let j = 0; j < 14; j++) { const z = axis + (j + 0.5 - 7) * 0.579, h = 0.813 - Math.abs(z - axis) * 0.193; rail(53.578, 3.3 + h / 2, z, 0.117, h, 0.579, 8274996); }
 sign(53.285, 3.174, axis, 5.85, 0.554, west, "SPORTS COMPLEX    \xB7    UA", "", { bare: !0, bg: "#295948" }), plaster(60.02, 0.522, -121.475, 3.651, 1.033, 0.84, 13088663), box(60.02, 1.063, -121.51, 3.806, 0.116, 0.983, 8610884);
 for (let j = 0; j < 16; j++) rail(58.362 + j * 0.219, 0.533, -121.035, 0.114, 0.884, 0.037, j % 2 ? 9729360 : 8741693); rail(60.014, 1.956, -121.742, 3.549, 1.633, 0.124, 4019542);
 for (let i = 0; i < 4; i++) rail(58.248 + i * 1.17, 1.951, -121.629, 0.054, 1.592, 0.081, 9476754); for (const y of [1.24, 2.68]) rail(59.981, y, -121.617, 3.595, 0.068, 0.085, pale);
 sign(60.006, 2.996, -121.645, 3.493, 0.467, 0, "SPORTS COUNTER", "", { bare: !0, bg: "#204d43" }), sign(60.024, 0.62, -120.997, 1.825, 0.351, 0, "BADMINTON   \xB7   TENNIS", "", { bare: !0, bg: "#25483d" });
 for (let k = 0; k < 3; k++) { const x = 58.782 + k * 0.324; box(x, 1.182, -121.353, 0.275, 0.129, 0.404, 3626828), box(x, 1.256, -121.362, 0.24, 0.023, 0.353, 14406062); }
 block(60.018, -121.436, 3.866, 1.039, -0.05, 2.932, "sports counter"), box(58.74, 0.527, -109.594, 0.466, 0.093, 2.445, 10778186);
 for (const z of [-110.498, -108.71]) plaster(58.74, 0.28, z, 0.371, 0.453, 0.199); for (let i = 0; i < 3; i++) rail(58.536, 0.671 + i * 0.122, -109.594, 0.085, 0.085, 2.457, 9592118);
 block(58.698, -109.594, 0.624, 2.464, -0.05, 1.041, "waiting bench"); for (const z of [-111.835, -108.514])
  plaster(61.911, 1.967, z, 0.262, 3.807, 0.324, 14932416), block(61.911, z, 0.266, 0.324, -0.1, 3.915, "south arcade column");
 sign(60.127, 2.808, -109.048, 2.431, 0.423, Math.PI, "POOL  /  CLUB HOUSE  \u2191", "", { bare: !0, bg: "#265968" });
 for (const x of [59.176, 61.089]) rail(x, 3.418, -109.047, 0.035, 0.797, 0.041, 4940118); for (const z of [-118.721, -114.551, -110.312])
  rail(59.998, 3.76, z, 1.579, 0.089, 0.217, 7043178), glow(59.998, 3.707, z, 1.462, 0.04, 0.135);
 for (const z of [-121.71, -117.911, -114.111, -110.311, -108.35])
  rail(61.957, 0.704, z, 0.069, 1.291, 0.07, paint);
 for (const y of [0.199, 0.71, 1.194]) rail(61.948, y, -115.02, 0.071, 0.075, 13.359, 4484192);
 rail(61.918, 1.259, -115.02, 0.094, 0.078, 13.359, 9792843), plaster(61.976, 0.18, -115.02, 0.156, 0.264, 13.359); const courtMesh = drawCourts(K, api.lite); drawCourtRoof(K, courtMesh, api.lite);
 const leaves = K.finish("sheltered palm foliage", { side: T.DoubleSide }); for (const [x, z] of [[55.93, -122.03], [55.9, -109.77], [64.17, -107.15], [78.85, -107.07]]) {
  plaster(x, 0.256, z, 1.284, 0.512, 1.201, 11709075), box(x, 0.522, z, 1.112, 0.052, 1.066, 5261625); for (const s of [-1, 1])
   plaster(x + s * 0.587, 0.585, z, 0.114, 0.137, 1.238, 13484716), plaster(x, 0.585, z + s * 0.546, 1.274, 0.137, 0.104, 13484716);
  block(x, z, 1.29, 1.24, -0.1, 0.955, "planter"); const tall = x < 57;
  if (tall) { box(x, 1.842, z, 0.142, 2.644, 0.142, 7758406); for (let k = 0; k < 8; k++) rail(x, 1.59 + k * 0.19, z, 0.16, 0.034, 0.16, 9075038); }
  const fronds = (n, r, h, yTop) => {
   for (let k = 0; k < n; k++) {
    const a = k * 2.4, dx = Math.cos(a), dz = Math.sin(a), l = r * (0.75 + 0.22 * Math.sin(k * 1.32)), b = 0.13 + k * 7 % 5 * 0.013, edge = (i, dir) => {
     const t = i / 4, width = b * (Math.sin(Math.PI * t) * 0.79 + 0.13);
     return [x + dx * l * t + dz * width * dir, yTop + h * Math.sin(t * Math.PI * 0.86) - t * r * 0.13 + Math.cos(k * 0.64) * 0.114 * t, z + dz * l * t - dx * width * dir];
    }; for (let j = 0; j < 4; j++) quad(edge(j, -1), edge(j, 1), edge(j + 1, 1), edge(j + 1, -1), [5074743, 7378509, 3891513, 8559948, 6852169][(j + k) % 5], leaves);
   }
  }; fronds(api.lite ? 8 : 15, 0.841, 0.69, 0.66), tall && fronds(api.lite ? 7 : 11, 1.79, 0.521, 3.135);
 }
 const info = {
  id: "block-ua", basis: "west photo / map-aligned schematic veranda", cover: [57.98, -127.6, 92.98, -103.6], hallCount: 9, roofTennisCount: 3, blockedCourt: !0, approach: [47.3, -115.6],
  counter: [60.02, -120.13], viewing: [60.97, -117.9], poolExit: [60.18, -102.93], footprints
 }; return root.userData.ua = info, end(), info;
}
function drawCourts(K, lite = !1) {
 const { box, beam, quad, sign } = K, varnish = K.map("varnished hall floor", (g, w, h) => {
  let state = 3752; const r = () => (state = Math.imul(state, 1664525) + 1013904223 >>> 0) / 4294967296; g.fillStyle = "#9f713e", g.fillRect(0, 0, w, h);
  for (let i = 0; i < 80; i++) for (let j = -1; j < 10; j++)
   g.fillStyle = "hsl(" + (29 + r() * 7) + ",46%," + (51 + r() * 11) + "%)", g.fillRect((j + i % 2 * 0.5) * w / 10, i * h / 80, w / 10 - 0.8, h / 80 - 0.66);
  g.scale(w / 30, h / 18.72), g.lineWidth = 0.033; for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) {
   g.save(), g.translate(5 + k * 10, 3.12 + j * 6.24), g.strokeStyle = "#f4f3dc"; for (const d of [4.02, 3.423]) g.strokeRect(-4.405, -d / 2, 8.81, d); for (const v of [-1, 1])
    g.beginPath(), g.moveTo(v * 3.94, -2.01), g.lineTo(v * 3.94, 2.01), g.moveTo(v * 1.302, -2.01), g.lineTo(v * 1.302, 2.01), g.moveTo(v * 1.302, 0), g.lineTo(v * 4.405, 0), g.stroke();
   g.restore();
  }
 }, lite ? 768 : 1280, lite ? 480 : 800, { roughness: 0.58, emissive: 2561545, emissiveIntensity: 0.58 });
 quad([62.4, 0.085, -108.54], [92.4, 0.085, -108.54], [92.4, 0.085, -127.26], [62.4, 0.085, -127.26], varnish.map ? 16777215 : 11895634, varnish); const mesh = K.map("badminton net", (g, w, h) => {
  g.fillStyle = "#424944"; for (let i = 0; i < 32; i++)
   g.fillRect(i * 4, 0, 0.91, 128), g.fillRect(0, i * 4, 128, 0.91);
 }, 128, 128, { alphaTest: 0.26 }); for (let row = -1; row <= 1; row++) for (let col = -1; col <= 1; col++) {
  const x = 77.4 + 10 * col, z = -117.9 + row * 6.24; for (const s of [-1, 1])
   box(x, 0.621, z + s * 2.042, 0.049, 1.086, 0.049, 4220500), box(x, 0.14, z + s * 2.107, 0.196, 0.108, 0.236, 1857357);
  box(x, 1.121, z, 0.037, 0.039, 4.091, 16051674), quad([x, 0.538, z - 2.04], [x, 0.538, z + 2.04], [x, 1.112, z + 2.04], [x, 1.112, z - 2.04], 16777215, mesh, [0, 0, 5, 0, 5, 1, 0, 1]);
 }
 for (const s of [-1, 1]) {
  const z = -117.9 + s * 9.424; for (const y of [0.4, 2.316, 3.925]) box(77.4, y, z, 30.645, 0.17, 0.124, 6646107);
  for (let i = 0; i < 7; i++) { const x = 64.2 + i * 4.38; box(x, 4.944, z, 0.213, 9.892, 0.359, 12893863), box(x, 1.074, z - s * 0.108, 0.442, 2.035, 0.282, 3235665); }
 }
 for (let i = 0; i < 7; i++) {
  const x = 63.44 + i * 4.634; if (box(x, 9.833, -117.86, 0.24, 0.42, 19.214, 12303013), box(x, 8.56, -117.86, 0.117, 0.13, 18.989, 9277571), !lite) for (let j = 0; j < 9; j++) {
   const z = -127.31 + j * 2.096; beam([x, j % 2 ? 8.571 : 9.826, z], [x, j % 2 ? 9.826 : 8.571, z + 2.093], 0.096, 11383456);
  }
  for (const z of [-124.15, -117.91, -111.67])
   box(x, 8.31, z, 0.37, 0.188, 2.409, 6516326), box(x, 8.193, z, 0.329, 0.051, 2.378, 16773839, 0, 0, 0, K.glowing);
 }
 for (let j = -1; j <= 1; j++) {
  const z = -117.9 + j * 6.24; box(92.536, 2.997, z, 0.283, 5.85, 6.221, 3564370); for (let k = 0; k < 11; k++) box(92.362, 2.996, z - 2.73 + k * 0.545, 0.107, 5.801, 0.181, 3696212);
  sign(92.161, 4.286, z, 1.498, 1.349, -Math.PI / 2, String(j + 5), "", { number: !0, bare: !0, bg: "#f4ebce", ink: "#265649" });
 }
 return mesh;
}
function drawCourtRoof(K, mesh, lite) {
 const { box, quad, floor } = K, z = -117.9, y = 11.233, w = 11.54, d = 19.01, paint = K.map("roof tennis", (g, W, H) => {
  g.scale(W / w, H / d), g.fillStyle = "#72b3a8", g.fillRect(0, 0, w, d), g.translate(w / 2, d / 2), g.fillStyle = "#4399b2", g.fillRect(-3.48, -7.52, 6.96, 15.04), g.strokeStyle = "#e3efdd", g.lineWidth = 0.061, g.strokeRect(-3.48, -7.52, 6.96, 15.04), g.strokeRect(-2.61, -4.02, 5.22, 8.04), g.beginPath();
  for (const x of [-2.61, 2.61])
   g.moveTo(x, -7.52), g.lineTo(x, 7.52);
  g.moveTo(0, -4.02), g.lineTo(0, 4.02), g.stroke();
 }, lite ? 160 : 256, lite ? 264 : 424); for (let j = -1; j <= 1; j++) {
  const cx = 75.48 + j * w; floor(cx, z, w, d, y, paint.map ? 16777215 : 5677983, 0, paint); for (const s of [-1, 1]) box(cx + s * 3.976, y + 0.353, z, 0.057, 0.706, 0.057, 2385744);
  box(cx, y + 0.631, z, 7.964, 0.035, 0.038, 16315102), quad([cx - 3.97, y + 0.038, z], [cx + 3.97, y + 0.038, z], [cx + 3.97, y + 0.622, z], [cx - 3.97, y + 0.622, z], 11587255, mesh, [0, 0, 7, 0, 7, 1, 0, 1]);
 }
 for (const s of [-1, 1]) {
  const divider = 75.48 + s * w * 0.5; for (let i = -2; i <= 2; i++) box(divider, 12.391, z + i * 4.734, 0.058, 2.352, 0.058, 4287324); box(divider, 13.54, z, 0.042, 0.046, 18.976, 4549984);
  for (const y2 of [11.48, 12.667, 13.809])
   box(75.48, y2, -117.9 + s * 9.546, 34.697, 0.049, 0.049, 6847346, 0, 0, 0, K.dark), box(75.48 + s * 17.35, y2, -117.9, 0.049, 0.049, 19.092, 6847346, 0, 0, 0, K.dark);
  for (let j = 0; j < 12; j++) box(58.13 + j * 3.155, 12.484, -117.9 + s * 9.546, 0.068, 2.685, 0.068, 6716528);
  for (let j = 1; j < 7; j++) box(75.48 + s * 17.35, 12.484, -127.44 + j * 2.727, 0.069, 2.685, 0.069, 6716528);
 }
}
export { installUaSports };
