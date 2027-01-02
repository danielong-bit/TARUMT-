import { roomPane, addInteriors } from "./interior-mapping.mjs";
import { arrivalKit } from "./arrival-kit.mjs";
import { materialPrng, masonryCell, swatchSample } from "../campus-materials.mjs";
import { PI, S2, mid, pixelTex, putAll } from "./pack-util.mjs";
const CHALK = 0xe4e0ce, IVORY = 0xd5d1be, ASH = 0xb6b5a8, BASE = 0x87877c, TRIM = 0xa4aa9f, SHADE = 0x4d524c, INK = 0x272f2f, RAIN = 0x6e7972;
const W = { a: 0, d: 6.4, h: 7 }, N = { a: -PI / 2, d: 7, h: 6.4 }, E = { a: PI, d: 6.4, h: 7 }, S = { a: PI / 2, d: 7, h: 6.4 };
const B_COURT = Object.freeze({ id: "block-b", displayName: "Block B \xB7 2015 facade", status: "photo-exterior", bounds: [-122.4, 23.6, -104.85, 39.16], reference: "April 2015 \xB7 exterior only" });
function finishes(T, lite) {
 const rand = materialPrng(5249986), sz = lite ? 128 : 256, tx = (name, n, fn) => pixelTex(T, n, n, (x, y) => fn((x + .5) / n, (y + .5) / n), { name: "Block B \xB7 " + name, aniso: lite ? 2 : 4 });
 const clay = tx("running bond and lime joints", sz, (u, v) => {
  const { col, row, s, t } = masonryCell(u, v, 6, 18), key = (row * 6 + col % 6) * 23.731, grit = (rand() - .5) * 16, sh = Math.sin(key) * 15 + Math.sin(4.23 * key) * 7, x = Math.min(s, 1 - s), y = Math.min(t, 1 - t), r = .004 * (rand() - .5);
  if (x < .021 + r || y < .057 + 3 * r) return [171 + grit, 218 + grit, 240 + grit];
  const q = 214 + sh + grit + (swatchSample("clay", s, t, 128) - 128) * .37 - (x < .032 || y < .088 ? 19 : 0) + 6 * Math.sin(t * PI);
  return [q, q * (.97 + .07 * Math.cos(key + 8)), q * (.88 + .09 * Math.sin(key + 7))];
 });
 const powder = tx("mottled cement", lite ? 64 : 128, (u, v) => 228 + rand() * 23 + 3 * Math.cos(u * 37.699 + Math.sin(v * 6.283) * 4) + 3 * Math.sin(v * 31.416 - u * 12.566));
 const metal = tx("rolled aluminium", lite ? 32 : 64, (u, v) => 234 + rand() * 9 + 9 * Math.cos(v * 150.796));
 const wear = Array.from({ length: 64 }, () => rand() ** 3);
 const weather = tx("rain leaching on pale render", sz, (u, v) => {
  const xx = u * 64, i = Math.floor(xx), dx = xx - i, val = wear[i] * (1 - dx) + wear[(i + 1) % 64] * dx, fall = Math.min(1, v * v * (.32 + .7 * val) + Math.exp(-41 * (1 - v)) * .58), L = 237 - 22 * v ** 5 - (50 + 24 * Math.sin(u * 86 * PI) + 13 * Math.sin(u * 374 * PI)) * fall * val + 15 * (rand() - .5) - 18 * (v < .015);
  return [L, L - 2 * fall, L - 6 * fall];
 });
 const M = (name, p = {}) => new T.MeshStandardMaterial({ name: "Block B \xB7 " + name, vertexColors: !0, roughness: .85, ...p }), both = { side: T.DoubleSide };
 const glass = M("smoked window lights", { roughness: .28, metalness: .14, emissive: 0x182328, emissiveIntensity: .12 });
 glass.customProgramCacheKey = () => "block-b-glazing-1";
 glass.onBeforeCompile = (sh) => {
  const a = "#include <opaque_fragment>";
  sh.fragmentShader = sh.fragmentShader.replace(a, `vec3 bEye=normalize(vViewPosition);vec3 bRefl=inverseTransformDirection(reflect(-bEye,normal),viewMatrix);float bD=pow(1.-clamp(dot(bEye,normal),0.,1.),2.5),bU=dot(bRefl.xz,vec2(6.21,13.37)),bL=.07+.045*sin(bU)+.025*sin(bU*6.7)+.012*cos(bU*13.),bSky=smoothstep(bL-.03,bL+.035,bRefl.y);outgoingLight+=mix(vec3(.05,.078,.051),vec3(.24,.35,.415),bSky)*(.38+.63*bD);\n` + a);
 };
 addInteriors(T,glass);
 return { wall: M("painted render", { map: powder, ...both }), glass, brick: M("orange clay", { map: clay }), metal: M("brushed grey alloy", { map: metal, metalness: .18, roughness: .57 }), fascia: M("weathered deep fascia", { map: weather, ...both }), lamp: M("working lamps", { emissive: 0xf4eccc, emissiveIntensity: 1.6 }), weather: M("after: creeper and run-off", both) };
}
function elev(k, sd) {
 const c = Math.cos(sd.a), s = Math.sin(sd.a), pt = (u, y, v) => [c * u + s * (v + sd.d), y, c * (v + sd.d) - s * u];
 return { wide: sd.h, box: (u, y, v, w, h, d, t, kd = "wall") => k.box(...pt(u, y, v), w, h, d, t, sd.a, kd), face: (m, u, y, v, w, h, t, r, sh) => k.face(m, ...pt(u, y, v), w, h, t, sd.a, r, sh), poly: (m, p, t, sh) => k.surface(m, p.map((a) => pt(...a)), t, void 0, sh), beam: (a, b, d, t) => k.beam(pt(...a), pt(...b), d, t, "box"), fan: (u, y, v, d, t) => k.part("coin", ...pt(u, y, v), d, .031, d, t, sd.a, "wall", PI / 2) };
}
const fBase = (e) => { const w = e.wide * 2;
 // Bake a short occlusion ramp into the existing brick batch, keeping
 // the original UVs, visible wall extents and collision shapes.
 const y0=.0415, band=.51, v=5.22*band/7.117;
 e.face("brick",0,y0+band/2,.014,w,band,0xd0734d,[0,0,w/1.45,v],[.54,.64,.896,.754]);
 e.face("brick",0,3.6+band/2,.014,w,7.117-band,0xd0734d,[0,v,w/1.45,5.22-v],[.754,.896,.97,.81]);
 e.box(0, .123, .04, w, .16, .071, BASE); for (const x of S2) e.box(x * (w / 2 - .112), 3.634, .049, .214, 7.11, .102, IVORY); };
function bay(k, e, x, y, w, h, idx, n, vent = !1) {
 const { box, face } = e, p = w / n; box(x, y, .046, w + .048, h + .054, .045, INK);
 for (let i = 0; i < n; i++) { const u = x + (i - (n - 1) / 2) * p; face("glass", u, y, .083, p - .016, h - .035, (idx + i) % 4 ? 0x414e51 : 0x455557, roomPane(i,n,w,h,idx)); i < n - 1 && box(u + p / 2, y, .104, .028, h, .036, 0x9b9e8f, "metal"); !k.lite && i % 3 === 0 && box(u + p / 2 - .045, y - .075, .114, .019, .128, .017, SHADE); }
 for (const s of S2) box(x + w * s / 2, y, .096, .048, h + .074, .077, ASH), box(x, y + h * s / 2, .096, w + .09, .055, .092, 0xbebba9);
 box(x, y - h / 2 - .105, .135, w + .164, .092, .249, 0xb0ad9e); vent && box(x, y + h * .328, .105, w, .022, .043, TRIM);
}
function air(k, e, x, y, w = .84, h = .631) {
 e.box(x, y, .253, w, h, .422, 0xd5d2bd); e.box(x, y - h * .5 - .04, .231, w + .076, .061, .447, 0x64665d); e.fan(x - w * .113, y, .477, h * .821, 0x303633); e.box(x + w * .318, y + .147, .476, .14, .045, .041, 0x7c8b89);
 k.inLayer("close", () => {
  if (!k.lite) for (let i = -4; i <= 4; i++) { const r = h * Math.sqrt(.62 - i * i * .023); e.box(x - w * .113 + i * h * .078, y, .496, .012, r, .014, 0x96988a); e.box(x - w * .113, y + i * h * .078, .503, r, .011, .015, 0x7f837a); }
  for (const s of S2) e.beam([x + s * w * .34, y - h * .5 - .06, .407], [x + s * w * .34, y - h * .5 - .212, .09], .033, RAIN);
  e.beam([x + w * .5, y, .179], [x + w * .55, y - .149, .128], .04, TRIM);
 });
}
function westFace(k) {
 const e = elev(k, W), { box, face } = e, u = .28, w = 3.135, p = u - 1.969;
 fBase(e); face("wall", 0, 1.881, .025, 13.98, 1.957, 0xe1ddca, [0, 0, 7, 1], [.94, .91, .78, .77]); face("wall", 4.355, 1.862, .054, 4.243, 1.79, 0xe0dfd2, [0, 0, 2, 1], [1, .96, .92, .91]);
 putAll(box, [[0, .901, .066, 13.92, .068, .109, 0xc9c5b1], [0, 2.939, .078, 14, .17, .134, 0xbcb8a8], [4.359, 2.736, .069, 4.215, .032, .067, 0xc9c9b9], [4.359, 1.004, .069, 4.215, .032, .067, 0xb9b7a6], [-.04, 4.391, .082, 13.416, .106, .159, IVORY], [-.08, 3.53, .085, 13.25, .087, .112, 0xc7bdab], [-3.426, 1.992, .09, 1.893, .944, .09, 0x303735], [u, 1.34, .069, w + .268, 2.61, .086, 0x73756f], [u, 1.327, .117, w, 2.55, .013, INK], [u, 1.336, .141, .047, 2.52, .056, 0x8c948c], [u, .077, .157, w + .096, .043, .273, 0x9c9a90], [p, 1.905, .121, .447, .526, .123, 0x69281e], [u, 2.63, .181, 3.53, .276, .129, 0x334340], [u, 2.825, .473, 3.613, .091, .893, 0x5b625d], [u, 2.814, .899, 3.642, .106, .048, IVORY]]);
 for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 3.322; bay(k, e, x, 5.842, 3.126, 1.911, i + 5, 5, i === 3); i < 3 && box(x + 1.661, 5.853, .076, .224, 2.106, .099, 0xe0dece); }
 for (const x of [-6.716, -4.634, -1.473, 2.041, 6.68]) box(x, 1.509, .084, .205, 2.841, .151, 0xd3d0be), box(x, .207, .108, .227, .204, .165, BASE);
 bay(k, e, -5.64, 1.883, 1.663, 1.486, 1, 3);
 k.inLayer("close", () => {
  for (let i = -1; i <= 1; i++) { const a = -3.426 + i * .556; face("wall", a, 1.992, .142, .473, .621, 0xe3dec7); face("wall", a, 2.176, .147, .423, .127, [0x46647a, 0xad723d, 0x727c49][i + 1]); for (let j = 0; j < 4; j++) face("wall", a, 2.037 - j * .07, .151, j === 3 ? .211 : .388, .022, 0x6c7168); }
  for (const s of S2) box(-3.426 + s * .9325, 1.992, .14, .039, .944, .029, 0xb0b2a9, "metal"), box(-3.426, 1.992 + s * .459, .14, 1.893, .039, .029, 0xb0b2a9, "metal");
  for (let i = 0; i < 4; i++) { const x = 2.838 + i * 1.009; face("wall", x, 1.578, .069, .827, .524, 0xcfd4ca); face("wall", x, 1.683, .075, .655, .151, [0x7e9e66, 0xc0986f, 0x87726c, 0x69849d][i]); for (let j = 0; j < 2; j++) face("wall", x, 1.483 - j * .061, .075, .552 - .131 * j, .021, 0x6a7774); }
 });
 for (const pt of S2) {
  for (const [o, wd, c] of [[.424, .826, 0x33484c], [1.18, .613, 0x3f514f]]) { const x2 = u + pt * o; face("glass", x2, 1.139, .132, wd, 2.018, c, [0, 0, 1, 1], [.56, .59, 1.068, 1.12]); face("glass", x2, 2.397, .132, wd, .319, 0x304343); box(x2, 1.026, .135, wd, .043, .015, 0x6d756c); box(x2, .166, .133, wd, .136, .024, 0x585e59); }
  box(u + pt * .861, 1.348, .143, .059, 2.516, .05, 0x7f8782); box(u + pt * 1.528, 1.348, .134, .074, 2.602, .063, 0x9a9d91); box(u + pt * .12, 1.165, .202, .033, .537, .043, 0xc3c6b8);
  for (const y of [.929, 1.401]) box(u + pt * .12, y, .17, .038, .034, .078, TRIM);
  for (const y of [.261, 1.72]) box(u + pt * .813, y, .177, .061, .117, .038, 0x686d66);
 }
 for (const h of [.092, 2.192, 2.602]) box(u, h, .142, w + .025, .064, .068, 0x888f87);
 face("wall", p, 1.905, .187, .421, .501, 0xad3f2d);
 for (const [x, y, w2, h] of [[-.094, 0, .039, .308], [0, .132, .169, .036], [-.017, 0, .144, .035], [0, -.132, .169, .036], [.083, .066, .037, .104], [.089, -.068, .037, .103]]) face("wall", p + x, 1.905 + y, .193, w2, h, 0xfff3d9);
 if (k.a.sign) { const [x, z] = k.world(4.343, 6.516); k.a.sign("BLOCK B", x, 2.323, z, 1.483, .362, { background: "#e0dfd2", color: "#33494e", yaw: -PI / 2 }); }
 for (const x of [-3.92, 1.92, 4.51]) air(k, e, x, 3.8, .958, .708);
 for (const x of [-6.644, -2.61, 2.719, 6.664]) { box(x, 5.226, .089, .084, 3.878, .109, 0xb8bdac); for (const y of [3.596, 5.899]) box(x, y, .147, .122, .044, .049, RAIN); }
}
function northAndSides(k) {
 const e = elev(k, N); fBase(e);
 for (const y of [1.875, 5.812]) {
  for (let j = 0; j < 3; j++) bay(k, e, -1.657 + j * 3.045, y, 2.931, 1.945, j, 5);
  for (const [x, w, h] of [[-3.652, .792, 1.865], [-4.685, .81, .447], [-5.591, .81, .447]]) {
   const yc = y + (h < 1 ? .532 : 0); e.box(x, yc, .074, w, h, .108, 0x252f2e);
   for (let j = 0; j < Math.ceil(h / .127); j++) e.box(x, yc + h * .5 - .042 - j * .127, .162, w, .038, .154, 0x93978c);
  }
 }
 for (const y of [3.22, 4.41]) e.box(.987, y, .096, 10.341, .093, .211, IVORY);
 for (const x of [-3.156, 5.989]) e.box(x, 3.72, .078, .091, 6.84, .111, ASH);
 for (const x of [-2.634, -1.956, -1.04, 1.04, 2.281, 3.58, 4.818]) air(k, e, x, 3.759, x === -2.634 ? .597 : .811, .657);
 for (const sd of [S, E]) { const s = elev(k, sd); fBase(s); for (const y of [1.884, 5.817]) for (let i = -1; i <= 1; i++) bay(k, s, i * 3.78, y, 3.39, 1.88, i + 4, 5); s.box(0, 3.434, .074, sd.h * 2, .174, .144, IVORY); }
}
function canopyAndRoof(k) {
 const x = .421, len = 13.082, end = 8.565, em = mid(6.962, end), ew = end - 6.962, sh = [0xcfcdbd, 0xc2bda9, 0xbdbeb1, 0xd6d3c1], ang = Math.atan2(-31.62, .34);
 putAll(k.box, [[x, 3.069, 7.998, len, .197, 3.203, 0x726963], [x, 2.936, 7.995, len, .092, 3.072, 0xc6c3b4], [-5.157, 3.074, 10.083, 1.926, .192, .969, 0x70655e], [-5.157, 2.938, 10.011, 1.923, .101, .973, 0xb9b6a5], [x + .96, 3.061, 9.594, len - 1.921, .292, .1, IVORY], [x + .96, 2.908, 9.557, len - 1.925, .049, .069, 0x6a6a5e], [-4.177, 3.057, 10.056, .088, .263, 1.054, IVORY], [6.962, 3.062, 7.999, .092, .278, 3.27, IVORY], [x, 3.197, 8.002, len, .067, 3.18, 0x7b7971], [em, 3.106, 7.927, ew, .175, 2.747, 0x766d61], [em, 2.997, 7.927, ew, .075, 2.632, 0xb5b4a8], [em, 2.961, 8.97, ew, .057, .055, RAIN], [em, 2.951, 6.895, ew, .061, .072, IVORY], [end - .045, 3.049, 7.927, .088, .233, 2.762, 0x706d63], [end - .079, 3.166, 7.927, .144, .039, 2.77, 0xb8b8ad], [0, 7.201, 0, 16.618, .165, 15.24, 0xcac4b4], [0, 7.313, 0, 15.49, .127, 14.26, 0xbbb5a6], [.001, 7.471, 0, .117, .062, 14.347, 0x806659]]);
 for (const u of [-5.815, -4.552, -1.475, 2.043, 4.76, 6.672]) k.box(u, 2.846, 8.004, .094, .092, 3.072, 0xb6ad9a), k.beam([u, 2.369, 6.537], [u, 2.818, 7.61], .064, 0xbbb6a4, "box"), k.box(u, 2.786, 6.59, .154, .358, .143, 0xd7cdb9);
 k.inLayer("close", () => { const n = k.lite ? 13 : 26; for (let i = 1; i < n; i++) k.box(-6.12 + 13.082 * i / n, 3.242, 8.003, .035, .036, 3.191, 0x88877b, 0, "metal"); for (const v of [7.503, 8.696]) k.box(x, 2.884, v, len, .034, .046, 0x918e81, 0, "metal"); });
 for (const u of [-3.04, .255, 3.508, 5.75]) k.box(u, 2.836, 8.074, 1.164, .095, .151, 0x8b8e83), k.inLayer("now", () => k.box(u, 2.781, 8.074, 1.085, .041, .118, 0xf5eed5, 0, "lamp")), k.inLayer("after", () => k.box(u, 2.782, 8.074, 1.085, .041, .118, 0x655d4f));
 for (const v of [6.572, 9.299]) k.box(em, 3.078, v, ew, .244, .084, IVORY);
 k.tiles(x, 8.022, len, 3.282, 23, 6, sh, 0x85857b, .067); k.tiles(-5.162, 10.1, 1.91, .86, 3, 2, sh, 0x85857b, .067);
 for (let j = 0; j < 3; j++) {
  const [u, v] = k.ground(-122.4 + Math.sin(ang) * j * 4.1 + Math.cos(ang) * 1.67, 25.5 + Math.cos(ang) * j * 4.1 - Math.sin(ang) * 1.67), col = [0x994333, 0x2f7084, 0xbd872b][j];
  k.box(u, 1.476, v, .249, 2.864, .249, j ? 0xdbd6bd : IVORY); k.box(u, .192, v, .253, .271, .253, BASE); k.box(u, 2.801, v + .368, .061, .035, .819, SHADE);
  k.inLayer("now", () => { for (let f = 0; f < 4; f++) { const p = (i, h) => [u + .024 + .027 * Math.sin(i * 1.7 + h * .73), 2.795 - .91 * h, v + .156 + i * .122 + .023 * h]; for (let r = 0; r < 3; r++) { const a = [0, .138, .168][r], b = [.138, .168, 1][r]; k.surface("wall", [p(f, a), p(f + 1, a), p(f + 1, b), p(f, b)], r === 1 ? CHALK : col, [0, 0, 1, 1], [.81, .88, 1, .91]); } } });
 }
 const U = 8.314, V = 7.625, P = 7.819, Q = 7.13;
 for (const s of S2) {
  k.surface("fascia", [[-U, 7.184, V * s], [U, 7.184, V * s], [P, 8.733, Q * s], [-P, 8.733, Q * s]], 0xd9d6c8, [0, 0, 3, 1], [.84, .92, 1, .98]);
  k.surface("fascia", [[U * s, 7.184, -V], [U * s, 7.184, V], [P * s, 8.733, Q], [P * s, 8.733, -Q]], 0xd7d7ca, [0, 0, 3, 1], [.83, .91, 1, .99]);
  putAll(k.box, [[0, 7.139, V * s, 2 * U, .077, .074, 0xb3b29f], [U * s, 7.141, 0, .075, .077, 2 * V, 0xb3b29f], [0, 8.746, Q * s, 2 * P, .042, .062, 0x77776c], [P * s, 8.746, 0, .061, .042, 2 * Q, 0x77776c], [s * 7.724, 7.342, 0, .092, .245, 14.315, IVORY], [0, 7.341, s * 7.115, 15.495, .239, .096, CHALK], [0, 7.193, s * 7.068, 15.468, .051, .077, 0x706961], [s * 7.698, 7.193, 0, .073, .051, 14.19, 0x706961]]);
  for (let i = 0; i < 6; i++) k.box((i - 2.5) * 2.735, 7.105, s * 7.033, .043, .047, 1.211, 0x9c9b8f);
  const m = 3.86 * s, ed = 3.859, U2 = 7.091, R = 3.573, y = 7.456, hi = 8.738, a = [m - ed, y, U2], b = [m + ed, y, U2], c = [m + ed, y, -U2], d = [m - ed, y, -U2], lf = [m, hi, U2 - R], rt = [m, hi, -U2 + R];
  k.surface("wall", [a, lf, rt, d], 0x8f4e39, [0, 0, 3, 7], [.87, 1.04, 1, .82]); k.surface("wall", [lf, b, c, rt], 0x9c5c46, [0, 0, 3, 7], [.99, .84, .89, 1.09]);
  k.surface("wall", [a, b, lf], 0x99523d, [0, 0, 4, 3], [.83, .94, 1.02]); k.surface("wall", [d, rt, c], 0x8b4e3b, [0, 0, 4, 3], [.88, 1.03, .93]);
  for (const [p, q] of [[lf, rt], [a, lf], [b, lf], [d, rt], [c, rt]]) k.beam(p, q, .138, 0xab6849, "box");
  k.inLayer("close", () => { const cnt = k.lite ? 7 : 13; for (let t = 1; t < cnt; t += 3) { const k0 = t / cnt, Y = y + (hi - y) * k0 + (.025 - .006 * k0), Z = U2 - R * k0, X = ed * (1 - k0); for (const s2 of S2) k.box(m + s2 * X, Y, 0, .039, .043, Z * 2, 0x7e4636), k.box(m, Y, s2 * Z, X * 2, .043, .039, 0x85503c); } });
 }
}
function retreat(k) {
 const west = elev(k, W), north = elev(k, N);
 k.inLayer("after", () => {
  for (const [e, x, y, z, len] of [[west, -5.69, 3.13, 3.21, .93], [west, 4.62, 3.12, 3.21, .84], [west, 5.11, 3.11, 3.215, .54], [west, -2.56, 7.15, 1.242, 1.64], [west, 3.82, 7.15, 1.24, 1.5], [north, -5.56, 7.15, 1.294, 1.74], [north, -5.19, 7.15, 1.297, 1.17]]) {
   const n = k.lite ? 5 : 11; let last = [x, y, z];
   for (let j = 1; j <= n; j++) { const U = x + Math.sin(j * .82 + x) * .091, V = y - len * j / n, D = z + .023 * Math.cos(.35 * j), next = [U, V, D]; e.beam(last, next, .016, 0x635e38); for (const s of S2) { const w = s * (.057 + .069 * k.rng()), h = .045 + .098 * k.rng(); e.poly("weather", [[U, V, D], [U + w * .82, V + .01, D + .035], [U + w, V - h, D + .093], [U + w * .16, V - h * .73, D + .057]], k.rng() < .5 ? 0x4f6926 : 0x87913c, [.62, 1.06, 1.2, .91]); } last = next; }
  }
  for (const [e, x] of [[west, -4.68], [west, -1.46], [west, 6.606], [north, -5.902], [north, 6.072]])
   for (let i = 0; i < 5; i++) { const q = x - .15 + .067 * i, H = .08 + .379 * k.rng(); e.poly("weather", [[q, .253, .122], [q + .066, .254, .122], [q + .047, .25 + H, .123], [q + .014, .29 + H, .121]], i % 2 ? 0x6d633c : 0x655842); }
 });
}
function installBlockB(T, a, { map = (x, y) => [(x - 725) * .34, (y - 625) * .34], lite = a.lite ?? !1 } = {}) {
 const k = arrivalKit(T, { ...a, lite }, finishes(T, lite), "block-b", map(396, 718), -PI / 2, 1537717);
 westFace(k); northAndSides(k); canopyAndRoof(k); retreat(k); return { zones: [B_COURT], site: k.finish() };
}
export { B_COURT, installBlockB };
