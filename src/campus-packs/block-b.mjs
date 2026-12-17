import { arrivalKit } from "./arrival-kit.mjs";
import { materialPrng, masonryCell, swatchSample } from "../campus-materials.mjs";
const PI = Math.PI, CHALK = 14999758, IVORY = 14012862, ASH = 11974056, BASE = 8882044, TRIM = 10791583, SHADE = 5067340, INK = 2567983, RAIN = 7240050, W = { a: 0, d: 6.4, h: 7 }, N = { a: -PI / 2, d: 7, h: 6.4 }, E = { a: PI, d: 6.4, h: 7 }, S = { a: PI / 2, d: 7, h: 6.4 }, B_COURT = Object.freeze({
 id: "block-b", displayName: "Block B \xB7 2015 facade", status: "photo-exterior", bounds: [-122.4, 23.6, -104.85, 39.16], reference: "April 2015 \xB7 exterior only"
});
function finishes(T, lite) {
 const rand = materialPrng(5249986), size = lite ? 128 : 256;
 function tile(name, n, pixel) {
  const data = new Uint8Array(n * n * 4); for (let y = 0, k = 0; y < n; y++) for (let x = 0; x < n; x++) {
   const v = pixel((x + 0.5) / n, (y + 0.5) / n); for (let i = 0; i < 3; i++) data[k++] = Math.round(Math.min(255, Math.max(0, Array.isArray(v) ? v[i] : v))); data[k++] = 255;
  }
  const t = new T.DataTexture(data, n, n, T.RGBAFormat);
  return t.name = "Block B \xB7 " + name, t.wrapS = t.wrapT = T.RepeatWrapping, t.generateMipmaps = !0, t.minFilter = T.LinearMipmapLinearFilter, t.magFilter = T.LinearFilter, t.anisotropy = lite ? 2 : 4, t.needsUpdate = !0, t;
 }
 const clay = tile("running bond and lime joints", size, (u, v) => {
  const { col, row, s, t } = masonryCell(u, v, 6, 18), key = (row * 6 + col % 6) * 23.731, grit = (rand() - 0.5) * 16, shade = Math.sin(key) * 15 + Math.sin(4.23 * key) * 7, x = Math.min(s, 1 - s), y = Math.min(t, 1 - t), rough = 4e-3 * (rand() - 0.5);
  if (x < 0.021 + rough || y < 0.057 + 3 * rough) return [171 + grit, 218 + grit, 240 + grit];
  const chip = x < 0.032 || y < 0.088 ? 19 : 0, patina = swatchSample("clay", s, t, 128) - 128, q = 214 + shade + grit + patina * 0.37 - chip + 6 * Math.sin(t * PI);
  return [q, q * (0.97 + 0.07 * Math.cos(key + 8)), q * (0.88 + 0.09 * Math.sin(key + 7))];
 }), powder = tile("mottled cement", lite ? 64 : 128, (u, v) => 228 + rand() * 23 + 3 * Math.cos(u * 37.699 + Math.sin(v * 6.283) * 4) + 3 * Math.sin(v * 31.416 - u * 12.566)), metal = tile("rolled aluminium", lite ? 32 : 64, (u, v) => 234 + rand() * 9 + 9 * Math.cos(v * 150.796)), wear = Array.from({ length: 64 }, () => rand() ** 3), weather = tile("rain leaching on pale render", size, (u, v) => {
  const xx = u * 64, i = Math.floor(xx), dx = xx - i, value = wear[i] * (1 - dx) + wear[(i + 1) % 64] * dx, fall = Math.min(1, v * v * (0.32 + 0.7 * value) + Math.exp(-41 * (1 - v)) * 0.58), weathering = (50 + 24 * Math.sin(u * 86 * PI) + 13 * Math.sin(u * 374 * PI)) * fall * value, L = 237 - 22 * v ** 5 - weathering + 15 * (rand() - 0.5) - 18 * (v < 0.015);
  return [L, L - 2 * fall, L - 6 * fall];
 }), M = (name, p = {}) => new T.MeshStandardMaterial({ name: "Block B \xB7 " + name, vertexColors: !0, roughness: 0.85, ...p }), glass = M("smoked window lights", { roughness: 0.28, metalness: 0.14, emissive: 1581864, emissiveIntensity: 0.12 });
 glass.customProgramCacheKey = () => "block-b-glazing-1", glass.onBeforeCompile = (shader) => {
  const anchor = "#include <opaque_fragment>"; shader.fragmentShader = shader.fragmentShader.replace(anchor, [
   "vec3 bEye=normalize(vViewPosition);", "vec3 bRefl=inverseTransformDirection(reflect(-bEye,normal),viewMatrix);", "float bD=pow(1.0-clamp(dot(bEye,normal),0.0,1.0),2.5);",
   "float bU=dot(bRefl.xz,vec2(6.21,13.37));", "float bL=0.07+0.045*sin(bU)+0.025*sin(bU*6.7)+0.012*cos(bU*13.0);", "float bSky=smoothstep(bL-.030,bL+.035,bRefl.y);",
   "outgoingLight+=mix(vec3(.050,.078,.051),vec3(.24,.35,.415),bSky)*(.38+.63*bD);", anchor
    ].join(`
`));
 }; const both = { side: T.DoubleSide }; return {
  wall: M("painted render", { map: powder, ...both }), glass, brick: M("orange clay", { map: clay }), metal: M("brushed grey alloy", { map: metal, metalness: 0.18, roughness: 0.57 }),
  fascia: M("weathered deep fascia", { map: weather, ...both }), lamp: M("working lamps", { emissive: 16051404, emissiveIntensity: 1.6 }), weather: M("after: creeper and run-off", both)
 };
}
function elevation(k, side) {
 const c = Math.cos(side.a), s = Math.sin(side.a), pt = (u, y, v) => [c * u + s * (v + side.d), y, c * (v + side.d) - s * u]; return {
  wide: side.h, box: (u, y, v, w, h, d, t, kind = "wall") => k.box(...pt(u, y, v), w, h, d, t, side.a, kind),
  face: (material, u, y, v, w, h, t, rect, shades) => k.face(material, ...pt(u, y, v), w, h, t, side.a, rect, shades),
  poly: (material, p, t, shades) => k.surface(material, p.map((a) => pt(...a)), t, void 0, shades), beam: (a, b, d, t) => k.beam(pt(...a), pt(...b), d, t, "box"),
  fan: (u, y, v, d, t) => k.part("coin", ...pt(u, y, v), d, 0.031, d, t, side.a, "wall", PI / 2)
 };
}
function facadeBase(e) {
 const w = e.wide * 2; e.face("brick", 0, 3.6, 0.014, w, 7.117, 13661005, [0, 0, w / 1.45, 5.22], [0.75, 0.89, 0.97, 0.81]), e.box(0, 0.123, 0.04, w, 0.16, 0.071, BASE);
 for (const x of [-1, 1]) e.box(x * (w / 2 - 0.112), 3.634, 0.049, 0.214, 7.11, 0.102, IVORY);
}
function bay(k, e, x, y, w, h, index, n, vent = !1) {
 const { box, face } = e; box(x, y, 0.046, w + 0.048, h + 0.054, 0.045, INK); const pane = w / n; for (let i = 0; i < n; i++) {
  const u = x + (i - (n - 1) / 2) * pane;
  face("glass", u, y, 0.083, pane - 0.016, h - 0.035, (index + i) % 4 ? 4279889 : 4543831), i < n - 1 && box(u + pane / 2, y, 0.104, 0.028, h, 0.036, 10198671, "metal"), !k.lite && i % 3 === 0 && box(u + pane / 2 - 0.045, y - 0.075, 0.114, 0.019, 0.128, 0.017, SHADE);
 }
 for (const s of [-1, 1])
  box(x + w * s / 2, y, 0.096, 0.048, h + 0.074, 0.077, ASH), box(x, y + h * s / 2, 0.096, w + 0.09, 0.055, 0.092, 12499881);
 box(x, y - h / 2 - 0.105, 0.135, w + 0.164, 0.092, 0.249, 11578782), vent && box(x, y + h * 0.328, 0.105, w, 0.022, 0.043, TRIM);
}
function air(k, e, x, y, w = 0.84, h = 0.631) {
 e.box(x, y, 0.253, w, h, 0.422, 14013117), e.box(x, y - h * 0.5 - 0.04, 0.231, w + 0.076, 0.061, 0.447, 6579805), e.fan(x - w * 0.113, y, 0.477, h * 0.821, 3159603), e.box(x + w * 0.318, y + 0.147, 0.476, 0.14, 0.045, 0.041, 8162185), k.inLayer("close", () => {
  if (!k.lite) for (let i = -4; i <= 4; i++)
   e.box(x - w * 0.113 + i * h * 0.078, y, 0.496, 0.012, h * Math.sqrt(0.62 - i * i * 0.023), 0.014, 9869450), e.box(x - w * 0.113, y + i * h * 0.078, 0.503, h * Math.sqrt(0.62 - i * i * 0.023), 0.011, 0.015, 8356730);
  for (const s of [-1, 1]) e.beam([x + s * w * 0.34, y - h * 0.5 - 0.06, 0.407], [x + s * w * 0.34, y - h * 0.5 - 0.212, 0.09], 0.033, RAIN);
  e.beam([x + w * 0.5, y, 0.179], [x + w * 0.55, y - 0.149, 0.128], 0.04, TRIM);
 });
}
function northFace(k) {
 const e = elevation(k, N); facadeBase(e); for (const y of [1.875, 5.812]) {
  for (let j = 0; j < 3; j++) bay(k, e, -1.657 + j * 3.045, y, 2.931, 1.945, j, 5); for (const [x, w, h] of [[-3.652, 0.792, 1.865], [-4.685, 0.81, 0.447], [-5.591, 0.81, 0.447]]) {
   e.box(x, y + (h < 1 ? 0.532 : 0), 0.074, w, h, 0.108, 2436910);
   for (let j = 0; j < Math.ceil(h / 0.127); j++) e.box(x, y + (h < 1 ? 0.532 : 0) + h * 0.5 - 0.042 - j * 0.127, 0.162, w, 0.038, 0.154, 9672588);
  }
 }
 for (const y of [3.22, 4.41]) e.box(0.987, y, 0.096, 10.341, 0.093, 0.211, IVORY); for (const x of [-3.156, 5.989]) e.box(x, 3.72, 0.078, 0.091, 6.84, 0.111, ASH);
 for (const x of [-2.634, -1.956, -1.04, 1.04, 2.281, 3.58, 4.818]) air(k, e, x, 3.759, x === -2.634 ? 0.597 : 0.811, 0.657);
}
function sideFaces(k) {
 for (const side of [S, E]) {
  const e = elevation(k, side); facadeBase(e); for (const y of [1.884, 5.817]) for (let i = -1; i <= 1; i++) bay(k, e, i * 3.78, y, 3.39, 1.88, i + 4, 5);
  e.box(0, 3.434, 0.074, side.h * 2, 0.174, 0.144, IVORY);
 }
}
function entryCases(k, e, x, y) {
 e.box(x, y, 0.09, 1.893, 0.944, 0.09, 3159861), k.inLayer("close", () => {
  for (let i = -1; i <= 1; i++) {
   const a = x + i * 0.556; e.face("wall", a, y, 0.142, 0.473, 0.621, 14933703), e.face("wall", a, y + 0.184, 0.147, 0.423, 0.127, [4613242, 11366973, 7502921][i + 1]);
   for (let j = 0; j < 4; j++) e.face("wall", a, y + 0.045 - j * 0.07, 0.151, j === 3 ? 0.211 : 0.388, 0.022, 7106920);
  }
  for (const s of [-1, 1])
   e.box(x + s * (1.893 * 0.5 - 0.014), y, 0.14, 0.039, 0.944, 0.029, 11580073, "metal"), e.box(x, y + s * (0.944 * 0.5 - 0.013), 0.14, 1.893, 0.039, 0.029, 11580073, "metal");
 });
}
function doorway(k, e, u = 0.28) {
 const { box, face } = e, w = 3.135, head = 2.63; box(u, 1.34, 0.069, w + 0.268, 2.61, 0.086, 7566703), box(u, 1.327, 0.117, w, 2.55, 0.013, INK); for (const part of [-1, 1]) {
  for (const [offset, width, colour] of [[0.424, 0.826, 3360844], [1.18, 0.613, 4149583]]) {
   const x2 = u + part * offset;
   face("glass", x2, 1.139, 0.132, width, 2.018, colour, [0, 0, 1, 1], [0.56, 0.59, 1.068, 1.12]), face("glass", x2, 2.397, 0.132, width, 0.319, 3162947), box(x2, 1.026, 0.135, width, 0.043, 0.015, 7173484), box(x2, 0.166, 0.133, width, 0.136, 0.024, 5791321);
  }
  box(u + part * 0.861, 1.348, 0.143, 0.059, 2.516, 0.05, 8357762), box(u + part * 1.528, 1.348, 0.134, 0.074, 2.602, 0.063, 10132881); const x = u + part * 0.12;
  box(x, 1.165, 0.202, 0.033, 0.537, 0.043, 12830392); for (const y of [0.929, 1.401]) box(x, y, 0.17, 0.038, 0.034, 0.078, TRIM);
  for (const y of [0.261, 1.72]) box(u + part * 0.813, y, 0.177, 0.061, 0.117, 0.038, 6843750);
 }
 box(u, 1.336, 0.141, 0.047, 2.52, 0.056, 9213068); for (const h of [0.092, 2.192, head - 0.028]) box(u, h, 0.142, w + 0.025, 0.064, 0.068, 8949639);
 box(u, 0.077, 0.157, w + 0.096, 0.043, 0.273, 10263184); const p = u - 1.969; box(p, 1.905, 0.121, 0.447, 0.526, 0.123, 6891550), face("wall", p, 1.905, 0.187, 0.421, 0.501, 11353901);
 for (const [x, y, w2, h] of [[-0.094, 0, 0.039, 0.308], [0, 0.132, 0.169, 0.036], [-0.017, 0, 0.144, 0.035], [0, -0.132, 0.169, 0.036], [0.083, 0.066, 0.037, 0.104], [0.089, -0.068, 0.037, 0.103]])
  face("wall", p + x, 1.905 + y, 0.193, w2, h, 16774105);
 if (box(u, 2.63, 0.181, 3.53, 0.276, 0.129, 3359552), box(u, 2.825, 0.473, 3.613, 0.091, 0.893, 5988957), box(u, 2.814, 0.899, 3.642, 0.106, 0.048, IVORY), k.a.sign) {
  const [x, z] = k.world(4.343, 6.516); k.a.sign("BLOCK B", x, 2.323, z, 1.483, 0.362, { background: "#e0dfd2", color: "#33494e", yaw: -PI / 2 });
 }
}
function westFace(k) {
 const e = elevation(k, W);
 facadeBase(e), e.face("wall", 0, 1.881, 0.025, 13.98, 1.957, 14802378, [0, 0, 7, 1], [0.94, 0.91, 0.78, 0.77]), e.box(0, 0.901, 0.066, 13.92, 0.068, 0.109, 13223345), e.box(0, 2.939, 0.078, 14, 0.17, 0.134, 12368040);
 for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 3.322; bay(k, e, x, 5.842, 3.126, 1.911, i + 5, 5, i === 3), i < 3 && e.box(x + 1.661, 5.853, 0.076, 0.224, 2.106, 0.099, 14737102); }
 for (const x of [-6.716, -4.634, -1.473, 2.041, 6.68])
  e.box(x, 1.509, 0.084, 0.205, 2.841, 0.151, 13881534), e.box(x, 0.207, 0.108, 0.227, 0.204, 0.165, BASE);
 bay(k, e, -5.64, 1.883, 1.663, 1.486, 1, 3), entryCases(k, e, -3.426, 1.992), e.face("wall", 4.355, 1.862, 0.054, 4.243, 1.79, 14737362, [0, 0, 2, 1], [1, 0.96, 0.92, 0.91]), e.box(4.359, 2.736, 0.069, 4.215, 0.032, 0.067, 13224377), e.box(4.359, 1.004, 0.069, 4.215, 0.032, 0.067, 12171174), k.inLayer("close", () => {
  for (let i = 0; i < 4; i++) {
   const x = 2.838 + i * 1.009; e.face("wall", x, 1.578, 0.069, 0.827, 0.524, 13620426), e.face("wall", x, 1.683, 0.075, 0.655, 0.151, [8298086, 12621935, 8876652, 6915229][i]);
   for (let j = 0; j < 2; j++) e.face("wall", x, 1.483 - j * 0.061, 0.075, 0.552 - 0.131 * j, 0.021, 6977396);
  }
 }), doorway(k, e); for (const x of [-3.92, 1.92, 4.51]) air(k, e, x, 3.8, 0.958, 0.708); e.box(-0.04, 4.391, 0.082, 13.416, 0.106, 0.159, IVORY);
 for (const x of [-6.644, -2.61, 2.719, 6.664]) { e.box(x, 5.226, 0.089, 0.084, 3.878, 0.109, 12107180); for (const y of [3.596, 5.899]) e.box(x, y, 0.147, 0.122, 0.044, 0.049, RAIN); }
 e.box(-0.08, 3.53, 0.085, 13.25, 0.087, 0.112, 13090219);
}
function cloth(k) {
 const angle = Math.atan2(-31.62, 0.34); for (let j = 0; j < 3; j++) {
  const x = -122.4 + Math.sin(angle) * j * 4.1 + Math.cos(angle) * 1.67, z = 25.5 + Math.cos(angle) * j * 4.1 - Math.sin(angle) * 1.67, [u, v] = k.ground(x, z);
  k.box(u, 1.476, v, 0.249, 2.864, 0.249, j === 0 ? IVORY : 14407357), k.box(u, 0.192, v, 0.253, 0.271, 0.253, BASE), k.box(u, 2.801, v + 0.368, 0.061, 0.035, 0.819, SHADE);
  const color = [10044211, 3108996, 12420907][j]; k.inLayer("now", () => {
   for (let f = 0; f < 4; f++) {
    const p = (i, h) => [u + 0.024 + 0.027 * Math.sin(i * 1.7 + h * 0.73), 2.795 - 0.91 * h, v + 0.156 + i * 0.122 + 0.023 * h]; for (let r = 0; r < 3; r++) {
     const start = [0, 0.138, 0.168][r], end = [0.138, 0.168, 1][r];
     k.surface("wall", [p(f, start), p(f + 1, start), p(f + 1, end), p(f, end)], r === 1 ? CHALK : color, [0, 0, 1, 1], [0.81, 0.88, 1, 0.91]);
    }
   }
  });
 }
}
function westCanopy(k) {
 const x = 0.4209999999999998, len = 6.962 - -6.12;
 k.box(x, 3.069, 7.998, len, 0.197, 3.203, 7498083), k.box(x, 2.936, 7.995, len, 0.092, 3.072, 13026228), k.box(-5.157, 3.074, 10.083, 1.926, 0.192, 0.969, 7365982), k.box(-5.157, 2.938, 10.011, 1.923, 0.101, 0.973, 12170917), k.box(x + 0.96, 3.061, 9.594, len - 1.921, 0.292, 0.1, IVORY), k.box(x + 0.96, 2.908, 9.557, len - 1.925, 0.049, 0.069, 6974046), k.box(-4.177, 3.057, 10.056, 0.088, 0.263, 1.054, IVORY), k.box(6.962, 3.062, 7.999, 0.092, 0.278, 3.27, IVORY), k.box(x, 3.197, 8.002, len, 0.067, 3.18, 8092017);
 for (const u of [-5.815, -4.552, -1.475, 2.043, 4.76, 6.672])
  k.box(u, 2.846, 8.004, 0.094, 0.092, 3.072, 11971994), k.beam([u, 2.369, 6.537], [u, 2.818, 7.61], 0.064, 12301988, "box"), k.box(u, 2.786, 6.59, 0.154, 0.358, 0.143, 14142905);
 k.inLayer("close", () => {
  const n = k.lite ? 13 : 26; for (let i = 1; i < n; i++) { const x2 = -6.12 + 13.082 * i / n; k.box(x2, 3.242, 8.003, 0.035, 0.036, 3.191, 8947579, 0, "metal"); }
  for (const v of [7.503, 8.696]) k.box(x, 2.884, v, len, 0.034, 0.046, 9539201, 0, "metal");
 }); for (const u of [-3.04, 0.255, 3.508, 5.75])
  k.box(u, 2.836, 8.074, 1.164, 0.095, 0.151, 9145987), k.inLayer("now", () => k.box(u, 2.781, 8.074, 1.085, 0.041, 0.118, 16117461, 0, "lamp")), k.inLayer("after", () => k.box(u, 2.782, 8.074, 1.085, 0.041, 0.118, 6643023));
 const end = 8.565; k.box((6.962 + end) / 2, 3.106, 7.927, end - 6.962, 0.175, 2.747, 7761249), k.box((6.962 + end) / 2, 2.997, 7.927, end - 6.962, 0.075, 2.632, 11908264);
 for (const v of [6.572, 9.299]) k.box((6.962 + end) / 2, 3.078, v, end - 6.962, 0.244, 0.084, IVORY);
 k.box((6.962 + end) / 2, 2.961, 8.97, end - 6.962, 0.057, 0.055, RAIN), k.box((6.962 + end) / 2, 2.951, 6.895, end - 6.962, 0.061, 0.072, IVORY), k.box(end - 0.045, 3.049, 7.927, 0.088, 0.233, 2.762, 7368035), k.box(end - 0.079, 3.166, 7.927, 0.144, 0.039, 2.77, 12105901);
 const shades = [13618621, 12762537, 12435121, 14078913]; k.tiles(x, 8.022, len, 3.282, 23, 6, shades, 8750459, 0.067), k.tiles(-5.162, 10.1, 1.91, 0.86, 3, 2, shades, 8750459, 0.067), cloth(k);
}
function foldedRoofs(k) {
 k.box(0, 7.201, 0, 16.618, 0.165, 15.24, 13288628); const U = 8.314, V = 7.625, P = 7.819, Q = 7.13; for (const s of [-1, 1]) {
  k.surface("fascia", [[-U, 7.184, V * s], [U, 7.184, V * s], [P, 8.733, Q * s], [-P, 8.733, Q * s]], 14276296, [0, 0, 3, 1], [0.84, 0.92, 1, 0.98]), k.surface("fascia", [[U * s, 7.184, -V], [U * s, 7.184, V], [P * s, 8.733, Q], [P * s, 8.733, -Q]], 14145482, [0, 0, 3, 1], [0.83, 0.91, 1, 0.99]), k.box(0, 7.139, V * s, 2 * U, 0.077, 0.074, 11776671), k.box(U * s, 7.141, 0, 0.075, 0.077, 2 * V, 11776671), k.box(0, 8.746, Q * s, 2 * P, 0.042, 0.062, 7829356), k.box(P * s, 8.746, 0, 0.061, 0.042, 2 * Q, 7829356);
  for (let i = 0; i < 6; i++) k.box((i - 2.5) * 2.735, 7.105, s * 7.033, 0.043, 0.047, 1.211, 10263439);
 }
 k.box(0, 7.313, 0, 15.49, 0.127, 14.26, 12301734); for (const s of [-1, 1])
  k.box(s * 7.724, 7.342, 0, 0.092, 0.245, 14.315, IVORY), k.box(0, 7.341, s * 7.115, 15.495, 0.239, 0.096, CHALK), k.box(0, 7.193, s * 7.068, 15.468, 0.051, 0.077, 7367009), k.box(s * 7.698, 7.193, 0, 0.073, 0.051, 14.19, 7367009);
 for (const i of [-1, 1]) {
  const mid = 3.86 * i, edge = 3.859, U2 = 7.091, R = 3.573, y = 7.456, high = 8.738, a = [mid - edge, y, U2], b = [mid + edge, y, U2], c = [mid + edge, y, -U2], d = [mid - edge, y, -U2], left = [mid, high, U2 - R], right = [mid, high, -U2 + R];
  k.surface("wall", [a, left, right, d], 9391673, [0, 0, 3, 7], [0.87, 1.04, 1, 0.82]), k.surface("wall", [left, b, c, right], 10247238, [0, 0, 3, 7], [0.99, 0.84, 0.89, 1.09]), k.surface("wall", [a, b, left], 10048061, [0, 0, 4, 3], [0.83, 0.94, 1.02]), k.surface("wall", [d, right, c], 9129531, [0, 0, 4, 3], [0.88, 1.03, 0.93]);
  for (const [p, q] of [[left, right], [a, left], [b, left], [d, right], [c, right]]) k.beam(p, q, 0.138, 11233353, "box"); k.inLayer("close", () => {
   const count = k.lite ? 7 : 13; for (let t = 1; t < count; t += 3) {
    const k0 = t / count, Y = y + (high - y) * k0 + (0.025 - 6e-3 * k0), Z = U2 - R * k0, X = edge * (1 - k0); for (const s of [-1, 1])
     k.box(mid + s * X, Y, 0, 0.039, 0.043, Z * 2, 8275510), k.box(mid, Y, s * Z, X * 2, 0.043, 0.039, 8736828);
   }
  });
 }
 k.box(1e-3, 7.471, 0, 0.117, 0.062, 14.347, 8414809);
}
function retreat(k) {
 const west = elevation(k, W), north = elevation(k, N); k.inLayer("after", () => {
  for (const [e, x, y, z, len] of [
   [west, -5.69, 3.13, 3.21, 0.93], [west, 4.62, 3.12, 3.21, 0.84], [west, 5.11, 3.11, 3.215, 0.54], [west, -2.56, 7.15, 1.242, 1.64], [west, 3.82, 7.15, 1.24, 1.5], [north, -5.56, 7.15, 1.294, 1.74],
   [north, -5.19, 7.15, 1.297, 1.17]
  ]) {
   const n = k.lite ? 5 : 11; let last = [x, y, z]; for (let j = 1; j <= n; j++) {
    const U = x + Math.sin(j * 0.82 + x) * 0.091, V = y - len * j / n, D = z + 0.023 * Math.cos(0.35 * j), next = [U, V, D]; e.beam(last, next, 0.016, 6512184); for (const s of [-1, 1]) {
     const w = s * (0.057 + 0.069 * k.rng()), h = 0.045 + 0.098 * k.rng(); e.poly(
      "weather", [[U, V, D], [U + w * 0.82, V + 0.01, D + 0.035], [U + w, V - h, D + 0.093], [U + w * 0.16, V - h * 0.73, D + 0.057]], k.rng() < 0.5 ? 5204262 : 8884540, [0.62, 1.06, 1.2, 0.91]
     );
    }
    last = next;
   }
  }
  for (const [e, x] of [[west, -4.68], [west, -1.46], [west, 6.606], [north, -5.902], [north, 6.072]])
   for (let i = 0; i < 5; i++) {
    const q = x - 0.15 + 0.067 * i, H = 0.08 + 0.379 * k.rng();
    e.poly("weather", [[q, 0.253, 0.122], [q + 0.066, 0.254, 0.122], [q + 0.047, 0.25 + H, 0.123], [q + 0.014, 0.29 + H, 0.121]], i % 2 ? 7168828 : 6641730);
   }
 });
}
function installBlockB(T, a, { map = (x, y) => [(x - 725) * 0.34, (y - 625) * 0.34], lite = a.lite ?? !1 } = {}) {
 const anchor = map(396, 718), k = arrivalKit(T, { ...a, lite }, finishes(T, lite), "block-b", anchor, -PI / 2, 1537717);
 westFace(k), northFace(k), sideFaces(k), westCanopy(k), foldedRoofs(k), retreat(k); const site = k.finish(); return { zones: [B_COURT], site };
}
export { B_COURT, installBlockB };
