import { CITC } from "./citc-coordinates.mjs";
const { floor: G, first: F, centre: U } = CITC, metal = 8292743, silver = 12633533, ink = 2435888, black = 1514528, pale = 15855583, birch = 14728332, wood = 13805938, maroon = 7880509, red = 13186618, green = 9743936, gold = 15117125, blue = 3427171, mango = 15627581, tones = [red, green, mango, blue, gold, 13195132], HALF = Math.PI / 2, PI = Math.PI;
function at(u, v, a, x, z) { return [u + x * Math.cos(a) + z * Math.sin(a), v - x * Math.sin(a) + z * Math.cos(a)]; }
function seat(b, u, y, v, angle, tone, soft = !1) {
 const loc = (x, z) => at(u, v, angle, x, z), [bx, bz] = loc(0, 0.205);
 if (b.part(!b.lite && soft ? "soft" : "box", u, y + 0.447, v, 0.423, 0.069, 0.414, tone, angle), b.box(bx, y + (b.lite ? 0.643 : 0.679), bz, 0.43, b.lite ? 0.354 : 0.283, 0.054, soft ? ink : tone, angle, "body", "room", 0.091), b.lite) {
  for (const s of [-1, 1]) { const [x, z] = loc(s * 0.164, 0); b.box(x, y + 0.232, z, 0.039, 0.427, 0.303, metal, angle); }
  return;
 }
 for (const s of [-1, 1]) {
  for (const d of [-1, 1]) {
   const [x2, z2] = loc(s * 0.172, d * 0.13), [ax, az] = loc(s * 0.211, d * 0.205);
   b.beam([x2, y + 0.43, z2], [ax, y + 0.048, az], 0.026, silver), soft && b.box(ax, y + 0.038, az, 0.046, 0.066, 0.072, ink, angle);
  }
  const [x, z] = loc(s * 0.146, 0.192); b.box(x, y + 0.52, z, 0.025, 0.19, 0.026, metal, angle);
 }
}
function screen(b, u, y, v, angle, idx, seatTone = tones[idx % tones.length]) {
 const point = (x, z) => at(u, v, angle, x, z), local = (x, h, z, w, h0, d, c) => {
  const [a, t] = point(x, z); b.box(a, y + h, t, w, h0, d, c, angle);
 }, [sx, sz] = point(0, 0.045), [cx, cz] = point(0, 0.821);
 if (b.stats.stations++, local(0, 1.098, 0, 0.504, 0.322, 0.071, ink), local(0, 0.891, 0, 0.057, 0.233, 0.061, black), local(0, 0.783, 0.038, 0.209, 0.025, 0.158, black), local(-0.036, 0.787, 0.329, 0.357, 0.026, 0.132, ink), local(0.222, 0.787, 0.317, 0.059, 0.027, 0.092, black), local(0.276, 0.376, 0, 0.175, 0.445, 0.391, ink), b.sticker(["desktop", "data", "slides", "desktop", "data"][idx % 5], sx, y + 1.098, sz, 0.465, 0.274, angle, !0), !b.lite) {
  const [holeX, holeZ] = point(0.151, -0.138); if (idx % 7 === 0 && b.part("leg", holeX, y + 0.773, holeZ, 0.081, 0.012, 0.081, 4344654, angle), idx % 5 === 0) {
   const [x0, z0] = point(0.184, -0.137), [x1, z1] = point(0.201, -0.06); b.beam([x0, y + 0.747, z0], [x1, y + 0.527, z1], 0.012, 3750715);
  }
  const [dx, dz] = point(0.17, 0.04);
  b.face(dx, y + 0.953, dz, 0.014, 7e-3, 7600072, angle, "glow", "lamp"), local(0.275, 0.518, 0.198, 0.145, 0.028, 9e-3, metal), local(0.271, 0.482, 0.198, 0.128, 9e-3, 9e-3, metal);
  for (const j of [-1, 0, 1]) { const [x, z] = point(-0.04, 0.321 + 0.029 * j); b.top(x, y + 0.801, z, 0.288 - 0.02 * j, 0.01, 5857892, "body", "room", null, angle); }
  if (idx % 4 === 1) {
   const [x, z] = point(-0.196, 0); b.box(x, y + 1.264, z, 0.039, 0.018, 0.091, red, angle);
   for (const d of [-1, 1]) { const [a, t] = point(-0.195, d * 0.054); b.box(a, y + 1.207, t, 0.022, 0.122, 0.02, red, angle), b.box(a, y + 1.146, t, 0.058, 0.072, 0.037, ink, angle); }
  }
 }
 seat(b, cx, y, cz, angle, seatTone, !0);
}
function bench(b, u, y, v, angle, n, seed, pitch = 0.929) {
 const length = pitch * n, point = (x2, z2) => at(u, v, angle, x2, z2), [x, z] = point(0, 0.113), [cx, cz] = point(0, 0.385);
 b.box(x, y + 0.733, z, length, 0.065, 0.741, birch, angle), b.box(x, y + 0.705, z, length + 0.016, 0.023, 0.758, wood, angle), b.shade(cx, y, cz, length + 0.763, 2.094, angle), b.contact(cx, cz, length, 1.39, y, y + 1.278, "computer bench and chairs", angle);
 for (let i = 0; i < n; i++) {
  const dx = (i - (n - 1) / 2) * pitch, [a, c] = point(dx, 0); screen(b, a, y, c, angle, i + seed); const [bx, bz] = point(dx + pitch * 0.43, 0.074);
  b.box(bx, y + 0.404, bz, 0.035, 0.623, 0.584, maroon, angle); const [tx, tz] = point(dx, 3e-3); if (b.box(tx, y + 0.411, tz, pitch - 0.041, 0.527, 0.051, maroon, angle), !b.lite) {
   const [jx, jz] = point(dx + pitch * 0.316, 0); b.box(jx, y + 0.129, jz, 0.208, 0.032, 0.485, pale, angle), b.box(bx, y + 0.086, bz, 0.068, 0.131, 0.61, silver, angle);
  }
 }
 for (const s of [-1, 1]) {
  const [a, c] = point(s * (length / 2 - 0.048), 0.106); b.box(a, y + 0.382, c, 0.067, 0.708, 0.557, 14802898, angle), b.box(a, y + 0.055, c, 0.068, 0.073, 0.668, 10922658, angle);
 }
}
function island(b, u, y, v, seed) {
 b.part("pod", u, y + 0.735, v, 2.321, 0.068, 2.321, birch), b.part("pod", u, y + 0.702, v, 2.343, 0.026, 2.343, wood), b.box(u, y + 0.378, v, 0.829, 0.668, 0.829, maroon);
 for (let j = 0; j < 4; j++) {
  const phi = j * HALF, [x, z] = at(u, v, phi, 0, 0.566); screen(b, x, y, z, phi, seed + j); const [x1, z1] = at(u, v, phi, -0.418, 0.657);
  b.box(x1, y + 0.437, z1, 0.046, 0.518, 0.655, maroon, phi), b.box(x1, y + 0.126, z1, 0.063, 0.243, 0.712, pale, phi), b.box(x1, y + 0.061, z1, 0.092, 0.086, 0.828, silver, phi);
 }
 b.contact(u, v, 2.25, 2.25, y, y + 1.266, "workstation pod"), b.contact(u, v, 3.26, 0.584, y, y + 0.891, "pod chairs"), b.contact(u, v, 0.584, 3.26, y, y + 0.891, "pod chairs"), b.shade(u, y, v, 3.88, 3.88, PI / 4);
}
function sofa(b, u, v, angle, n, base, back) {
 const len = 0.788 * n, point = (x, z) => at(u, v, angle, x, z), [cx, cz] = point(0, 0.299), shape = b.lite ? "box" : "soft";
 if (b.part(shape, u, G + 0.225, v, len, 0.326, 0.792, 3687234, angle), b.part(shape, u, G + 0.329, v, len, 0.117, 0.789, base, angle), b.lite) b.part(shape, cx, G + 0.513, cz, len, 0.71, 0.211, back, angle);
 else {
  b.box(cx, G + 0.345, cz, len - 0.024, 0.302, 0.18, 4277060, angle);
  for (let j = 0; j < n; j++) { const [x, z] = point(0.788 * (j - (n - 1) / 2), 0.299); b.part(shape, x, G + 0.562, z, 0.774, 0.604, 0.208, back, angle); }
 }
 for (let j = 0; j < n; j++) { const [x, z] = point(0.788 * (j - (n - 1) * 0.5), -0.086); b.part(shape, x, G + 0.412, z, 0.783, 0.118, 0.621, base, angle); }
 for (const i of [-1, 1]) for (const j of [-1, 1]) { const [x, z] = point((len * 0.5 - 0.095) * i, 0.309 * j); b.box(x, G + 0.069, z, 0.047, 0.133, 0.042, metal, angle); }
 b.contact(u, v, len, 0.802, G, G + 0.906, "lounge sofa", angle), b.shade(u, G, v, len + 0.854, 1.635, angle);
}
function table(b, u, y, v, w, d, tone = pale) {
 b.box(u, y + 0.741, v, w, 0.065, d, tone), b.box(u, y + 0.701, v, w + 5e-3, 0.029, d + 5e-3, silver); for (const s of [-1, 1]) for (const t of [-1, 1])
  b.box(u + (w * 0.5 - 0.04) * s, y + 0.348, v + (d * 0.5 - 0.056) * t, 0.034, 0.686, 0.034, metal);
 b.shade(u, y, v, w + 0.711, d + 0.953);
}
function study(b, u, y, v, n = 1, tone = pale) {
 const w = n * 0.729 + 0.43; table(b, u, y, v, w, 0.892); for (const s of [-1, 1]) for (let i = 0; i < n; i++)
  seat(b, u + (i - (n - 1) / 2) * 0.745, y, v + s * 0.674, s > 0 ? 0 : PI, s === 1 ? tone : tone === pale ? pale : blue);
 b.contact(u, v, w, 1.839, y, y + 0.877, "study table and chairs"), b.top(u - 0.187, y + 0.779, v - 0.013, 0.338, 0.232, 12076598, "body", "room", null, 0.151), b.top(u - 0.18, y + 0.783, v - 4e-3, 0.329, 0.226, 16118239, "body", "room", null, 0.151), n > 1 && (b.box(u + 0.389, y + 0.782, v + 0.059, 0.378, 0.017, 0.238, 9871260), b.box(u + 0.389, y + 0.893, v - 0.047, 0.378, 0.229, 0.015, ink, 0, "body", "room", -0.14), b.face(u + 0.389, y + 0.897, v - 0.024, 0.334, 0.178, 8497605, 0, "glow", "lamp"));
}
function lounge(b, u, v, s, idx) {
 const colors = [[gold, red, red], [green, gold, gold], [green, green, green], [red, red, gold]][idx];
 sofa(b, u + s * 0.921, v, s * HALF, 3, colors[0], colors[1]), sofa(b, u - 0.201 * s, v + 0.966, 0, 1, colors[2], colors[2]), sofa(b, u - 0.216 * s, v - 0.956, PI, 1, colors[1], colors[1]);
 const x = u - 0.139 * s; b.box(x, G + 0.424, v, 0.764, 0.047, 0.699, red); for (const i of [-1, 1]) for (const j of [-1, 1])
  b.box(x + i * 0.343, G + 0.21, v + j * 0.308, 0.051, 0.423, 0.051, red);
 b.shade(x, G, v, 1.192, 1.22), b.contact(x, v, 0.752, 0.686, G, G + 0.44, "low lounge table"), b.lite || (b.top(x - 0.068, G + 0.455, v, 0.338, 0.232, 15328464, "body", "room", null, -0.125), b.part("leg", x + 0.22, G + 0.537, v + 0.113, 0.081, 0.18, 0.081, 5926774));
}
function projector(b, u, y, v, w = 2.82) {
 b.box(u, y + 1.754, v, w + 0.082, 1.655, 0.086, ink), b.box(u, y + 1.754, v + 0.045, w, 1.576, 0.017, 12896965), b.sticker("slide", u, y + 1.754, v + 0.061, w - 0.017, 1.552, 0, !0), b.box(u, y + 2.608, v + 0.016, w + 0.16, 0.099, 0.121, 15001830), b.box(u, y + 2.587, v + 2.076, 0.057, 0.478, 0.064, metal), b.box(u, y + 2.376, v + 2.076, 0.452, 0.156, 0.303, 14277581), b.box(u + 0.094, y + 2.367, v + 1.919, 0.101, 0.092, 0.024, ink), b.face(u + 0.094, y + 2.367, v + 1.903, 0.062, 0.059, 12050175, PI, "glow", "lamp"), b.contact(u, v, w + 0.22, 0.233, y + 0.861, y + 2.651, "projection screen");
}
function writable(b, u, y, v, w) {
 b.box(u, y + 1.412, v, w, 1.122, 0.053, 7898500), b.box(u, y + 1.416, v + 0.033, w - 0.076, 1.048, 0.018, 15922154), b.box(u, y + 0.855, v + 0.058, w, 0.054, 0.127, silver);
 for (const i of [-1, 1]) {
  const x = u + i * (w / 2 - 0.126);
  if (b.box(x, y + 0.593, v, 0.042, 1.106, 0.045, metal), b.box(x, y + 0.107, v, 0.063, 0.053, 0.482, metal), !b.lite) for (const s of [-1, 1]) b.box(x, y + 0.052, v + s * 0.192, 0.052, 0.093, 0.076, ink);
 }
 if (b.contact(u, v, w, 0.487, y, y + 2.028, "mobile board"), !b.lite) {
  for (let i = 0; i < 5; i++) { const h = 0.074 + i * 0.047; b.face(u - 0.54 + i * 0.177, y + 1.306 + h * 0.5, v + 0.045, 0.114, h, 4615548); }
  b.face(u - 0.191, y + 1.282, v + 0.045, 0.96, 9e-3, 8546894), b.box(u + 0.145, y + 0.895, v + 0.082, 0.191, 0.022, 0.025, red);
 }
}
function season(b) {
 for (const flank of [-1, 1]) for (let j = 0; j < 8; j++) {
  let x = U + flank * 4.177, v = -9.58 + 2.69 * j; const n = b.lite ? 4 : 8; let a = [x, 6.396, v]; for (let i = 0; i < n; i++) {
   const p = [x + 0.091 * Math.sin(i * 1.71 + j), 6.361 - i * (0.179 + 0.017 * j), v + 0.072 * Math.cos(3.3 * j + i)]; b.beam(a, p, 0.017, 5333050, "leaf", "aged"), a = p; for (const s of [-1, 1]) {
    const [q, y, t] = p; b.quad(
     [ [q, y, t], [q + 0.065 * flank, y - 0.043, t + s * 0.124], [q - 0.091 * flank, y - 0.196, t + s * 0.162], [q - 0.076 * flank, y - 0.101, t + s * 0.052] ], (i + j) % 2 ? 6718268 : 9215058,
     "leaf", "aged", void 0, [0.64, 1, 0.72, 0.9]
    );
   }
  }
 }
 for (let j = 0; j < (b.lite ? 12 : 25); j++) {
  const s = j % 2 ? 1 : -1;
  b.top( U + s * (3.21 + 0.689 * Math.cos(j * 2.51)), G + 0.012, -7.26 + 11.25 * Math.sin(0.24 * j), 0.095, 0.206, j % 3 ? 10648393 : 8290628, "leaf", "aged", null, j * 1.12 );
 }
}
function furnishCitc(b) {
 for (const s of [-1, 1])
  lounge(b, U + s * 2.893, 7.515, s, s > 0 ? 1 : 0), lounge(b, U + s * 2.896, -8.398, s, s > 0 ? 3 : 2), study(b, U + s * 2.905, G, 2.616, 2, s > 0 ? mango : blue), study(b, U + s * 2.822, G, -2.468, 2, s > 0 ? pale : mango), study(b, U + s * 2.802, G, -16.716, 2, pale);
 writable(b, U - 2.802, G, -18.95, 1.971), projector(b, U + 2.802, G, -19.203, 2.293); for (const [i, v] of [7, 1.47, -4.03, -9.62].entries())
  island(b, -9.168, G, v, 4 * i);
 for (const v of [7.293, -0.536, -8.493])
  bench(b, -13.69, G, v, HALF, 6, Math.round(v + 20));
 bench(b, 11.563, G, 6.357, -HALF, 9, 3), bench(b, 14.433, G, -7.59, -HALF, 9, 4), island(b, 10.245, G, -3.836, 3), island(b, 10.245, G, -9.555, 7);
 for (let j = 0; j < 3; j++) for (const s of [-1, 1])
  bench(b, U + s * 2.241, F, -13.398 - j * 1.756, 0, 3, j * 6 + (s > 0 ? 3 : 0), 0.966);
 projector(b, U, F, -19.627, 2.953), writable(b, U + 2.709, F, -19.252, 1.946); for (const [i, v] of [6.423, 0.725, -4.965].entries())
  island(b, -9.975, F, v, 8 + 4 * i);
 projector(b, -9.934, F, -11.473, 2.715), writable(b, -12.524, F, -11.257, 1.907); for (const v of [6.128, -0.247, -6.393]) bench(b, 11.504, F, v, -HALF, 5, 3 + Math.round(v + 9));
 for (let j = 0; j < 3; j++) bench(b, 13.042, F, -2.495 - 3.02 * j, PI, 2, 4 + j); writable(b, 9.576, F, -11.356, 2.438), season(b);
}
export { furnishCitc };
