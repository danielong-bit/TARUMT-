import { CITC, citcSteps } from "./citc-coordinates.mjs";
import { SKY, roofAt } from "./citc-optics.mjs";
const { floor: G, first: F, centre: U, east: E, west: W, inner: I, glazing: R } = CITC, plaster = 16052455, cool = 14804963, white = 16250863, silver = 10792105, trim = 6649722, ink = 2898496, orange = 16211498, low = 10002330, mid = (a, b) => (a + b) / 2;
function openCitcEnvelope(k) {
 const { box, solid } = k, core = 11383212, depth = 38.762, width = 30.702, B = -20.422, A = 18.34, entry = CITC.entry;
 for (const s of [-1, 1]) solid(s * 15.215, 4.348, -1.041, 0.272, 8.696, depth, core, "Cyber Centre flank"); solid(0, 4.348, B + 0.134, width, 8.696, 0.268, core, "Cyber Centre rear");
 // The glazed waiting bay and the two parked sliding leaves look into the foyer.
 for (const [l, r] of [[-15.35,-4.30],[-1.32,entry-3.0],[entry+3.0,15.35]])
  solid(mid(l, r), 4.348, A - 0.135, r - l, 8.696, 0.27, core, "Cyber Centre front return");
 box(entry, 5.99, A - .13, 6, 5.412, .26, core);
 box(-2.81,5.95,A-.13,2.98,5.492,.26,core);
 box(-2.81,.164,A-.13,2.98,.328,.26,core);
 k.block(-2.81,A-.13,2.98,.26,"CITC waiting window"); const { lo, hi, b, f } = SKY; for (const [l, r] of [[-15.4365, lo], [hi, 15.4665]])
  box(mid(l, r), 8.716, -0.981, r - l, 0.306, 38.885, 13882573);
 for (const [v, w] of [[-20.4235, b], [f, 18.4615]])
  box(mid(lo, hi), 8.716, mid(v, w), hi - lo, 0.306, w - v, 13882573);
 const n = k.lite ? 8 : 12, roof = roofAt, xAt = (i) => lo + (hi - lo) * i / n; for (let i = 0; i < n; i++) {
  const x = xAt(i), X = xAt(i + 1), y = roof(i / n), Y = roof((i + 1) / n);
  box(mid(x, X), mid(y, Y), mid(b, f), Math.hypot(X - x, Y - y) + 0.018, 0.078, f - b + 0.08, 13360860, 0, "skylight", 0, Math.atan2(Y - y, X - x)), i % 2 === 0 && box(x, y - 0.164, mid(b, f), 0.077, 0.119, f - b, 9016211);
 }
 for (let j = 0; j <= 11; j++) {
  const v = b + (f - b) * j / 11; k.beam([lo, 8.73, v], [hi, 8.73, v], 0.073, 8687505, "box"); for (let i = 0; i < n; i++) {
   const x = xAt(i), X = xAt(i + 1), y = roof(i / n) - 0.072, Y = roof((i + 1) / n) - 0.072;
   k.beam([x, y, v], [X, Y, v], 0.083, 11582136, "box"), i > 0 && i % 2 === 0 && k.beam([x, 8.762, v], [X, Y, v], 0.05, silver, "box");
  }
 }
 for (const v of [b, f]) for (let i = 0; i < n; i++) {
  const x = xAt(i), X = xAt(i + 1), y = roof(i / n), Y = roof((i + 1) / n); box(mid(x, X), (8.815 + Math.min(y, Y)) * 0.5, v, X - x + 0.01, Math.min(y, Y) - 8.815, 0.09, 11451838, 0, "skylight");
 }
}
function openCitcEntry(k) {
 const { box, block } = k, A = CITC.entry, v = 18.481; for (const s of [-1, 1]) {
  const u = A + s * 2.239;
  for(const d of [-1,1])box(u+d*.3775,1.694,v,.716,3.08,.035,0xc2dfe4,0,"skylight");
  for(const dx of [-.755,0,.755])box(u+dx,1.694,v,.039,3.18,.088,silver,0,"metal");
  for(const y of [.13,3.258])box(u,y,v,1.51,.046,.092,silver,0,"metal");
  block(u, v + 0.083, 1.51, 0.395, "CITC parked glazed leaves"), box(A + s * 1.486, 1.64, v, 0.049, 3.21, 0.19, silver, 0, "metal");
 }
 box(A, 3.225, v, 3.04, 0.102, 0.177, silver, 0, "metal"), box(A, 0.093, v, 2.92, 0.018, 0.383, trim, 0, "metal");
}
function glazed(b, axis, base, lo, hi, y, head, opts = {}) {
 const { sill = 0, bar = !1, tint = 12312022, frame = trim, spacing = 1.31, why = "glazing" } = opts, side = axis === "v", yaw = side ? Math.PI / 2 : 0, p = (t) => side ? [base, t] : [t, base], [u, v] = p(mid(lo, hi)), len = hi - lo, clear = head - y - sill, ribbon = (h, thick, depth, c) => {
  b.box(u, h, v, side ? depth : len, thick, side ? len : depth, c);
 };
 b.contact(u, v, side ? 0.1 : len, side ? len : 0.1, y, head, why), sill > 0 && ribbon(y + sill / 2, sill, 0.14, plaster), ribbon(y + sill + 0.044, 0.088, 0.097, frame), ribbon(head - 0.038, 0.076, 0.09, frame), b.face(u, y + sill + clear / 2, v, len, clear, tint, yaw, "glass", "room", void 0, [0.74, 0.89, 1, 1]);
 const n = Math.ceil(len / spacing);
 for (let j = 0; j <= n; j++) { const [a, c] = p(lo + len * j / n); b.box(a, y + sill + clear / 2, c, side ? 0.102 : 0.045, clear, side ? 0.045 : 0.102, j === 0 || j === n ? silver : frame); }
 if (b.lite || (ribbon(y + sill + 0.086, 0.022, 0.107, 5660512), ribbon(head - 0.077, 0.023, 0.104, 5660512)), bar) for (const h of [1.12, 1.178, 1.236]) ribbon(y + h, 0.029, 0.023, orange);
}
function lintel(b, axis, base, lo, hi, y, top, col = plaster) {
 const side = axis === "v", len = hi - lo; b.box( side ? base : mid(lo, hi), mid(y, top), side ? mid(lo, hi) : base, side ? 0.17 : len, top - y, side ? len : 0.17, col );
}
function sign(b, key, u, y, v, w, yaw = 0) {
 b.box(u, y, v, w + 0.015, w * 0.143 + 0.011, 0.044, ink, yaw), b.sticker(key, u + 0.024 * Math.sin(yaw), y, v + 0.024 * Math.cos(yaw), w, w * 0.141, yaw);
}
function vents(b, u, y, v, depth, axis = "u") {
 const side = axis === "v"; if (b.box(u, y, v, side ? 0.028 : depth, 0.174, side ? depth : 0.028, trim), !b.lite) for (let j = -1; j <= 1; j++)
  b.box(u, y + j * 0.046, v, side ? 0.039 : depth, 0.016, side ? depth : 0.039, silver);
}
function downlights(b, u, y, v, count, du, dv) {
 for (let i = 0; i < count; i++) {
  const x = u + du * i, z = v + dv * i; if (b.box(x, y, z, 0.77, 0.055, 0.499, silver), b.box(x, y - 0.03, z, 0.706, 0.031, 0.436, 11846334), b.quad([
   [x - 0.355, y - 0.055, z - 0.216], [x + 0.355, y - 0.055, z - 0.216], [x + 0.355, y - 0.055, z + 0.216], [x - 0.355, y - 0.055, z + 0.216]
  ], 16578801, "glow", "lamp"), !b.lite) for (const d of [-0.077, 0.077]) b.box(x, y - 0.056, z + d, 0.725, 0.016, 0.014, 13028550);
 }
}
function galleryDeck(b) {
 const deck = (id, l, r, back, front2, priority = 15) => {
  const u = mid(l, r), v = mid(back, front2), w = r - l, d = front2 - back;
  b.box(u, F - 0.149, v, w, 0.289, d, plaster), b.top(u, F, v, w, d, 14803677, "tile"), b.support({ id: "citc-" + id, u, v, w, d, y: F, priority }), b.contact(u, v, w, d, F - 0.294, id === "south-landing" ? F - 0.212 : F - 5e-3, "first-floor slab");
 };
 deck("east-gallery", -15.15, 15.15, E, 14.17, 18), deck("west-gallery", -15.15, 15.15, -20.18, W), deck("south-gallery", -15.15, U - I, W, E), deck("north-gallery", U + I, 15.15, W, E), deck("south-landing", -15.15, -8.87, 14.17, 16.67), deck("east-landing", -1.27, 15.15, 14.17, 16.67), deck("entry-mezzanine", -15.15, 15.15, 16.67, 18.16);
 for (const s of [-1, 1]) {
  const u = U + s * (I + 0.075);
  b.wall(u, mid(W, E), 0.161, E - W, F - 0.55, F + 1.01, white, "first-floor parapet"), b.box(u, F + 1.035, mid(W, E), 0.19, 0.053, E - W, 13160650), b.box(u, F - 0.367, mid(W, E), 0.186, 0.032, E - W, silver);
  for (let j = 0; j < 11; j++)
   vents(b, u - s * 0.09, F - 0.213, W + 0.82 + j * 2.2, 0.275, "v");
  b.box(u + s * 0.08, 6.63, mid(W, E), 0.32, 0.584, E - W, plaster), b.box(u + s * 1.2, 6.422, mid(W, E), 2.18, 0.147, E - W, white); const x = U + s * (R - 0.111);
  b.box(x, 7.675, mid(W, E), 0.09, 1.618, E - W, 6519162); for (let j = 0; j < 19; j++)
   b.box(x - s * 0.082, 7.653, W + 0.42 + 1.274 * j, 0.068, 1.72, 0.077, 13030094);
  b.box(x - s * 0.097, 7.08, mid(W, E), 0.077, 0.134, E - W, silver); for (let j = 0; j < 16; j++)
   b.box(u, 7.338, W + 0.74 + j * 1.489, 0.048, 0.923, 0.047, silver);
  b.box(u, 7.806, mid(W, E), 0.05, 0.055, E - W, silver), downlights(b, U + s * 5.35, 6.327, W + 1.72, 7, 0, 3.38), downlights(b, U + s * 5.41, F - 0.329, W + 1.54, 8, 0, 2.98);
 }
 b.wall(U, E + 0.075, 2 * I + 0.08, 0.16, F - 0.49, F + 1.018, white, "east gallery overlook"), b.box(U, F + 1.044, E + 0.075, 2 * I + 0.15, 0.06, 0.2, 12831173), b.box(U, 6.571, E + 0.049, 2 * I + 0.115, 0.554, 0.26, white), b.box(U, 7.701, E + 0.125, 2 * I + 0.17, 1.677, 0.144, 5400171);
 for (let i = -3; i <= 3; i++) b.box(U + i * 1.19, 7.715, E + 0.029, 0.065, 1.674, 0.099, 10596781); b.box(U, 6.963, E + 4e-3, 8.52, 0.111, 0.084, silver); const front = W + 0.055;
 for (const s of [-1, 1])
  b.wall(U + s * 3.835, front, 0.843, 0.246, F - 0.389, 8.572, orange, "orange end return"), b.box(U + s * 3.355, 5.954, front + 0.024, 0.085, 4.336, 0.148, silver);
 b.wall(U, front, 6.84, 0.244, F - 0.391, F + 0.37, orange, "training-room sill"), b.box(U, 8.355, front, 6.83, 0.455, 0.25, orange), glazed(b, "u", front, U - 3.326, U + 3.326, F + 0.36, 6.2, { frame: silver, spacing: 1.7, why: "training room glass" }), b.box(U, 6.401, front - 0.024, 6.671, 0.439, 0.18, 7572364), b.box(U, 7.338, front - 0.041, 6.634, 1.643, 0.143, 4281435);
 for (let j = -2; j <= 2; j++) b.box(U + j * 1.651, 7.325, front + 0.064, 0.056, 1.637, 0.079, silver);
 for (const h of [3.91, 6.154, 6.581, 7.287, 8.112]) b.box(U, h, front + 0.073, 6.73, 0.059, 0.088, 13227216); for (const u of [U - 2.53, U - 0.87, U + 0.87, U + 2.53])
  b.box(u, 5.988, front - 0.347, 1.19, 0.039, 0.242, 14016989), b.box(u, 5.96, front - 0.343, 1.08, 0.021, 0.177, 14674917, 0, "glow", "lamp");
 b.box(U, F - 0.431, front, 8.54, 0.213, 0.31, white), b.wall(U, front, 0.354, 0.455, G, F - 0.31, white, "atrium pier"), b.box(U, G + 0.105, front, 0.398, 0.21, 0.492, low), b.shade(U, G, front, 1.25, 1.35);
 for (const [l, r, back, f] of [[-15.25, U - I, W, E], [U + I, 15.25, W, E], [-15.25, 15.25, E, 18.2], [-15.25, 15.25, -20.22, W]])
  b.box(mid(l, r), 6.63, mid(back, f), r - l, 0.493, f - back, cool);
 for (const x of [U - 2.78, U, U + 2.78]) downlights(b, x, 6.34, 13.373, 1, 0, 0);
}
function staircase(b) {
 const { stair: s } = CITC, steps = citcSteps(), dz = s.width * 0.5; for (let i = 0; i < steps.length; i++) {
  const st = steps[i], { u, v, w, d, y } = st;
  b.box(u, (y + G) / 2, v, w, y - G, d, 15131352), b.box(u + w / 2 - 0.026, y - 0.022, v, 0.054, 0.039, d + 0.02, 6375224), b.box(u, y - 8e-3, v, w - 0.06, 0.014, d - 0.021, 14802646), b.support({ ...st, priority: 45 + i }), y - G > 0.536 && b.contact(u, v, w, d, -0.05, y - 0.514, "stair undercroft");
 }
 const ranges = [[-1.27, -4.32, G, F / 2 + G / 2], [-4.32, -5.82, (G + F) / 2, (G + F) / 2], [-5.82, -8.87, (G + F) / 2, F]]; for (const sign2 of [-1, 1]) {
  const v = s.v + sign2 * (dz + 0.036); b.contact(-5.07, v, 7.63, 0.095, G, F + 1.05, "stair glass and edge rail"); for (const [l, r, bottom, top] of ranges) {
   const frames = bottom === top ? 2 : 4; for (let i = 0; i < frames; i++) {
    const p = i / frames, q = (i + 1) / frames, x1 = l + (r - l) * p - 5e-3, x2 = l + (r - l) * q + 5e-3, y1 = bottom + (top - bottom) * p, y2 = bottom + (top - bottom) * q; if (b.quad(
     [[x2, y2 + 0.055, v], [x1, y1 + 0.055, v], [x1, y1 + 1.018, v], [x2, y2 + 1.018, v]], 7714213, "glass", "room", void 0, [0.52, 0.61, 1, 0.97]
    ), b.box(x1, y1 + 0.528, v, 0.037, 1.066, 0.047, 8163727), !b.lite) for (const q2 of [0.184, 0.864]) b.box(x1, y1 + q2, v, 0.102, 0.053, 0.079, trim);
   }
   b.beam([l, bottom + 1.051, v], [r, top + 1.051, v], 0.066, 7373183, "body", "room", 0.072), b.beam([l, bottom + 0.056, v], [r, top + 0.056, v], 0.062, 9669502, "body", "room", 0.066);
  }
  for (let i = 0; i <= 9; i++) { const u = -8.87 + i * 7.6 / 9; b.box(u, F + 0.525, v, 0.052, 1.061, 0.055, silver); }
  for (const h of [0.433, 0.73, 1.058]) b.box(-5.07, F + h, v, 7.65, 0.05, 0.061, trim);
 }
 b.contact(-1.265, s.v, 0.115, 2.53, F - 0.22, F + 1.09, "upper landing end guard"); for (const h of [0.44, 0.758, 1.058]) b.box(-1.27, F + h, s.v, 0.072, 0.049, 2.53, trim);
 b.box(-1.26, F + 0.542, s.v, 0.059, 1.09, 0.059, silver), b.contact(-8.923, s.v, 0.094, 2.449, -0.25, F - 0.26, "upper stair return"), b.box(-8.921, mid(F, G), s.v, 0.095, F - G, 2.36, cool), b.wall(-11.46, 15.5, 0.17, 5.35, F, 6.391, orange, "stair end wall"), b.sticker("upper", -11.37, F + 1.65, s.v, 1.96, 0.49, Math.PI / 2), b.box(-11.346, F + 0.132, s.v, 0.088, 0.263, 5.05, low), downlights(b, -10.05, 6.34, s.v, 4, 2.96, 0), b.wall(-13.22, 15.51, 3.49, 5.3, F, 6.39, plaster, "upper landing return"), b.wall(-12.04, 15.292, 6.35, 5.672, G, F - 0.3, plaster, "lobby return");
}
function foyer(b) {
 const segments = [[-15.1, -0.97], [5.636, 15.1]]; for (const [l, r] of segments)
  b.wall(mid(l, r), 12.26, r - l, 0.186, G, F - 0.27, plaster, "lobby backing"), b.box(mid(l, r), G + 0.066, 12.26 + 0.105, r - l, 0.127, 0.026, low);
 glazed(b, "u", 12.26, -0.97, 0.31, G, 2.872, { bar: !0, frame: trim }), glazed(b, "u", 12.26, 3.385, 5.639, G, 2.872, { bar: !0, frame: trim }), lintel(b, "u", 12.26, -0.97, 5.638, 2.865, F - 0.27);
 for (const x of [-0.902, 0.31, 3.385, 5.557]) b.box(x, 1.483, 12.26, 0.058, 2.83, 0.138, silver); for (let j = 0; j < 3; j++) vents(b, -0.49 + 2.858 * j, 3.092, 12.26 + 0.092, 1.515);
 sign(b, "hall", 2.029, 3.092, 12.26 + 0.141, 1.699), b.box(2.91, 2.864, 17.966, 1.184, 0.358, 0.067, ink, Math.PI), b.sticker("exit", 2.91, 2.864, 17.929, 1.157, 0.337, Math.PI), b.sticker("entry", 2.91, 2.864, 18.003, 1.157, 0.337), b.sticker("stairs", -2.851, 2.248, 12.26 + 0.105, 2.594, 0.365), b.box(-2.87, 1.701, 12.26 + 0.111, 1.396, 0.063, 0.052, orange);
 for (const d of [-1, 1]) b.box(-3.457, 1.7 + d * 0.115, 12.26 + 0.113, 0.32, 0.06, 0.057, orange, 0, "body", "room", 0, d * 0.784);
 b.box(7.49, 1.727, 12.26 + 0.123, 2.773, 0.988, 0.073, silver), b.sticker("note", 7.49, 1.727, 12.26 + 0.164, 2.678, 0.882), b.wall(9.124, 15.172, 0.208, 5.835, G, F - 0.291, cool, "lobby east return"), b.wall(12.146, 15.174, 5.895, 5.835, G, F - 0.295, cool, "lobby back wall"), b.wall(-0.055, 17.527, 0.113, 1.14, G, F - 0.3, plaster, "stair wall"), b.box(1.827, G + 4e-3, 16.442, 2.893, 0.01, 1.124, 7370356);
 for (const x of [1.641, 5.793]) downlights(b, x, F - 0.325, 13.41, 2, 0, 3.334);
 b.box(8.402, 0.623, 15.452, 0.895, 1.045, 2.87, 7438982), b.contact(8.411, 15.452, 1.068, 2.907, G, 1.195, "information counter"), b.box(8.35, 1.131, 15.452, 1.021, 0.091, 2.97, 14007970), b.box(7.948, 0.844, 15.452, 0.061, 0.097, 2.837, orange), b.sticker("service", 8.997, 1.8, 15.452, 2.134, 0.3, -Math.PI * 0.5), b.shade(8.323, G, 15.452, 1.83, 3.619);
}
function roomGlazing(b) {
 for (const s of [-1, 1]) {
  const x = U + s * R, face = -s * Math.PI / 2; for (const [floor, head, cap] of [[G, 2.83, F - 0.296], [F, 6.096, 6.401]]) {
   const lower = floor === G, cuts = lower ? [[-14.25, -9.224], [-7.423, 6.38], [8.34, E]] : s < 0 ? [[-11.78, -8.8], [-7.07, 6.38], [8.34, E]] : [[-19.8, -11.78], [-11.78, 6.38], [8.34, E]];
   for (const [l, r] of cuts)
    glazed(b, "v", x, l, r, floor, head, { sill: lower ? 0.015 : 0.44, frame: silver, spacing: 1.655, why: "open lab glass" });
   for (const [l, r] of [[lower ? -14.25 : -19.82, E]]) lintel(b, "v", x, l, r, head, cap, plaster); for (const z of [7.36, ...lower ? [-8.32] : s < 0 ? [-7.935] : []])
    sign(b, lower ? "open" : "training", x - s * 0.106, head + 0.137, z, 1.655, face);
   for (const z of [-10.426, -4.168, 2.176, 10.6])
    b.wall(x, z, 0.308, 0.366, floor, cap, white, "lab upright"), b.box(x, floor + 0.087, z, 0.351, 0.171, 0.409, silver);
  }
  const out = s < 0 ? -14.112 : 14.927;
  b.wall((out + x) / 2, -14.248, Math.abs(out - x), 0.161, G, F - 0.297, cool, "open lab return"), b.wall(mid(x, out), -11.78, Math.abs(out - x), 0.182, F, 6.378, plaster, "teaching wall"), b.wall(mid(x, out), E, Math.abs(out - x), 0.18, F, 6.378, plaster, "east teaching wall"), b.wall(x, -15.89, 0.17, 8, F, 6.352, plaster, "far gallery wall");
  for (const z of [-13.2, -16.62, -19.34])
   b.box(x - s * 0.101, F + 1.648, z, 0.056, 1.94, 0.159, 11386298);
  s > 0 && (b.box(x - 0.054, 1.565, 4.702, 0.022, 2.132, 1.393, silver), b.sticker("lettering", x - 0.069, 1.565, 4.702, 1.36, 2.1, face)), downlights(b, U + s * 8.633, F - 0.33, 10.975, 8, 0, -3.253), downlights(b, U + s * 8.824, 6.337, 10.87, 7, 0, -3.276);
 }
 b.wall(-14.677, -3.474, 0.842, 33.19, G, 6.39, cool, "south lining return"); for (const y of [G, F]) {
  const cap = y === G ? F - 0.299 : 6.385;
  b.wall(-14.185, -0.88, 0.17, 26.94, y, cap, cool, "south room return"), b.wall(12.103, 6.125, 0.15, 12.176, y, cap, cool, "north room return"), b.wall(13.536, 0.114, 2.943, 0.157, y, cap, cool, "room return"), b.wall(14.966, -7.069, 0.129, 14.349, y, cap, cool, "outer room return");
  for (const [x, a, c, s] of [[-14.06, -13.546, 10.19, 1], [14.839, -13.596, -0.393, -1], [11.986, 0.71, 10.206, -1]]) {
   const len = c - a, v = mid(a, c), pitch = b.lite ? 0.283 : 0.173; b.face(x, y + 1.68, v, len, 1.89, 13491931, s * Math.PI / 2, "glow", "room", void 0, [0.54, 0.55, 0.96, 1.01]);
   for (let j = 0; j < Math.floor(len / pitch); j++) { const z = a + j * pitch + 0.5 * pitch; b.box(x + s * 0.046, y + 1.676, z, 0.022, 1.917, pitch * 0.75, 14477544, 0.25 * s); }
   b.box(x + s * 0.059, y + 0.715, v, 0.146, 0.092, len + 0.16, white), b.box(x + s * 0.047, y + 2.641, v, 0.096, 0.055, len + 0.09, silver);
  }
 }
}
function rearRooms(b) {
 const l = U - 5.616, r = U + 5.616, v = -14.21, back = -19.433; for (const x of [l, U, r]) b.wall(x, mid(v, back), 0.179, v - back, G, F - 0.302, plaster, "group study side");
 b.wall(U, back, r - l, 0.144, G, F - 0.302, white, "study rear wall"); for (const s of [-1, 1]) {
  const x = U + s * 2.802;
  glazed(b, "u", v, x - 2.76, x - 1.124, G, 2.719, { sill: 0.698, frame: silver, why: "study window" }), glazed(b, "u", v, x + 0.63, x + 2.763, G, 2.719, { sill: 0.698, frame: silver, why: "study window" }), lintel(b, "u", v, x - 2.78, x + 2.78, 2.704, F - 0.292), sign(b, "discuss", x - 0.245, 2.894, v + 0.107, 1.652), downlights(b, x, F - 0.327, -15.675, 2, 0, -2.163);
  const a = s < 0 ? -14.11 : r, c = s < 0 ? l : 14.96; b.wall(mid(a, c), mid(v, back), c - a, v - back, G, F - 0.3, plaster, "study wing return");
 }
 b.wall(0, -19.814, 30.29, 0.737, G, F - 0.28, 14278621, "rear perimeter lining"); const left = U - I, right = U + I; for (const s of [-1, 1]) {
  const x = U + s * I;
  b.wall(x, -14.208, 0.145, 4.889, F, 6.385, plaster, "training partition"), b.wall(x, -19.281, 0.145, 1.726, F, 6.385, plaster, "training partition"), lintel(b, "v", x, -18.422, -16.652, 6.04, 6.378), sign(b, "training", x + s * 0.112, 6.183, -17.54, 1.506, s * Math.PI / 2), downlights(b, U + s * 2.108, 6.334, -12.961, 3, 0, -2.64), downlights(b, U + s * 5.251, 6.334, -13.056, 3, 0, -2.95), b.box(x, F + 1.274, -16.646, 0.16, 2.548, 0.058, silver), b.box(x, F + 1.274, -18.407, 0.16, 2.548, 0.058, silver);
 }
 b.wall(U, -19.884, right - left, 0.162, F, 6.385, white, "upper rear lining"); for (const [l2, r2] of [[-15.15, U - R], [U + R, 15.15]])
  b.contact(mid(l2, r2), -15.966, r2 - l2, 8.283, F, 6.281, "upper return");
}
function constructCitc(b) {
 b.support({ id: "citc-ground", u: 0, v: -0.885, w: 30.53, d: 39.36, y: G, priority: 12 }), b.top(0, G, -1.03, 30.27, 38.87, 14737369, "tile"), b.top(2.91, G + 1e-3, 18.45, 3.09, 0.84, 14342867, "tile"), b.top(U, G + 2e-3, -1.01, 9.465, 26.12, white, "tile", "room", [0.91, 1, 0.97, 0.92]);
 for (const s of [-1, 1]) {
  const x = U + s * 5.622; b.top(x, G + 3e-3, -1.008, 1.779, 26.463, 11251372, "tile"); for (let j = 0; j < 84; j++)
   b.top(x, G + 5e-3, -14.081 + j * 0.315, 1.777, j % 4 === 2 ? 0.16 : 0.123, 13224902, "body");
 }
 galleryDeck(b), staircase(b), foyer(b), roomGlazing(b), rearRooms(b);
}
export { constructCitc, openCitcEntry, openCitcEnvelope };
