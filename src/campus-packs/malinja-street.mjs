import { malinjaRise as H } from "./malinja-profile.mjs";
import { addCornerGreen, addPots } from "./malinja-homes.mjs";
const YELLOW = 14922568, WHITE = 13947333, CHARCOAL = 3226941, STEEL = 7568763, tau = 2 * Math.PI, clamp = (t) => Math.max(0, Math.min(1, t)), band = (s) => 0.072 + 0.126 * clamp((s - 0.6) / 2.2) * clamp((9.3 - s) / 1.3);
function asphalt(k) {
 const { face, rng } = k, pt = (r, s, d = 0) => [r, (s < 5.01 ? k.apron(r, s) : H(s)) + band(s) + d + clamp((r - 3) / 3) * clamp((8 - s) / 1.8) * clamp((s - 3.25) / 1.7) * 0.068, s], layer = (a, b, l, h, c, y = 0, m = 0, g = 1) => face(c, [pt(l, a, y), pt(l, b, y), pt(h, b, y), pt(h, a, y)], m, g);
 for (let j = 0; j < 12; j++) {
  const a = -7.4 + j * 0.75, b = a + 0.75, left = (s) => -4.7 - 1.82 * clamp((s + 1.1) / 2.7), right = (s) => 10.34 - 3.82 * clamp((s + 1.6) / 3.2), row = (s, i) => left(s) + (right(s) - left(s)) * i / 16;
  for (let i = 0; i < 16; i++) { const p = (s, j2) => { const r = row(s, j2); return pt(r, s, 0.023); }; face(6908259, [p(a, i), p(b, i), p(b, i + 1), p(a, i + 1)], 0, 0.92); }
 }
 for (let i = 0; i < 14; i++) for (let j = 0; j < 12; j++) {
  const p = (a, b) => { const r = 5.55 + a * 0.9, s = -5.04 + b * 0.818 - 0.084 * (r - 5.55); return [r, k.apron(r, s) + 0.048, s]; };
  face(5725020, [p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j)], 0, 0.9);
 }
 const breaks = [1.6, 2.6, 3.4, 4.2, 5.1, 6.5, 8, 9.3, ...Array.from({ length: 102 }, (_, i) => i + 10)]; for (let i = 1; i < breaks.length; i++) {
  const a = breaks[i - 1], b = breaks[i], d = (s) => 4.72 + 1.8 * clamp((8.7 - s) / 5) ** 2, subdivisions = a < 9.3 ? 12 : 1; for (let u = 0; u < subdivisions; u++) {
   const point = (s, j) => pt(d(s) * (2 * j / subdivisions - 1), s); face(a < 8 ? 8682353 : 6316382, [point(a, u), point(b, u), point(b, u + 1), point(a, u + 1)], 0, [0.91, 0.91, 0.97, 0.97]);
  }
  for (const s of [-1, 1]) {
   const side = (dx, station, level) => pt(s * (d(station) + dx), station, level); if (a >= 8) {
    layer(a, b, s * 4.49, s * 4.71, 4344135, 8e-3), layer(a, b, s * 4.73, s * 6.565, 11512478, 0.088); const q = s * 4.725;
    if (face(9670532, [pt(q, a, 0.088), pt(q, b, 0.088), pt(q, b, -0.08), pt(q, a, -0.08)], 0), layer(a, b, s * 4.72, s * 4.92, 12433065, 0.106, 0, 0.88 + i % 3 * 0.065), i % 2 === 0 && layer(a, a + 0.021, s * 4.93, s * 6.559, 6643540, 0.094), i % 7 === 1) {
     layer(a + 0.09, a + 0.855, s * 4.438, s * 4.718, 2369575, 0.015); for (let j = 0; j < 7; j++) layer(a + 0.124 + j * 0.107, a + 0.164 + j * 0.107, s * 4.461, s * 4.705, 7502454, 0.024, 2);
    }
    i % 6 === 0 && layer(a + 0.032, a + 0.86, s * 4.123, s * 4.461, 3690065, 0.013, 3, 0.8 + rng() * 0.4); const r = s * 6.559;
    face(9010799, [pt(r, a, 0.086), pt(r, b, 0.086), pt(r, b, -1.53), pt(r, a, -1.53)], 0);
   } else a >= 4.2 && face(11051928, [side(0.015, a, 0.028), side(0.015, b, 0.028), side(1.74, b, 0.028), side(1.74, a, 0.028)], 0);
  }
 }
 for (let a = 9.4; a < 106; a += 4.75) layer(a, a + 2.08, -0.054, 0.054, WHITE, 9e-3);
 for (let i = 0; i < 6; i++) { const a = 10.75 + i * 2.65; layer(a, a + 0.32, 0.13, 4.43, YELLOW, 0.011), layer(a + 11.1, a + 11.41, -4.44, -0.13, YELLOW, 0.012); }
 for (const a of [26.34, 63.05]) for (let j = 0; j < 13; j++) {
  const lo = -4.293 + j * 0.654, hi = lo + 0.321; face(YELLOW, [pt(lo, a, 0.011), pt(lo + 0.398, a + 0.94, 0.011), pt(hi + 0.398, a + 0.94, 0.011), pt(hi, a, 0.011)], 0);
 }
 if (!k.lite) for (let i = 0; i < 18; i++) {
  const a = 4.31 + i * 0.189; layer(a, a + 0.011, -4.8, 4.8, 6315608, 4e-3);
  for (let j = 0; j < 24; j++) { const q = -4.54 + j * 0.387 + i % 2 * 0.18; layer(a, a + 0.185, q, q + 0.011, 6381144, 4e-3); }
 }
}
function tree(k, r, s, size, h = H(s)) {
 const { face, rng, rod, block } = k; rod([r, h - 0.62, s], [r - 0.19, h + size * 3.59, s + 0.03], 0.196 * size, 6444099, 1, 7, 0.115 * size), block(r, s, 0.45 * size, 0.44 * size);
 function branch(x, y, z, w, n) {
  const rim = []; let shift = rng() * tau; for (let i = 0; i < n; i++) {
   const a = shift + tau * i / n, ray = w * (0.71 + 0.41 * rng()) * (k.sprays ? 0.47 : 1); rim.push([x + Math.cos(a) * ray, y + w * (rng() - 0.5) * (k.sprays ? 0.281 : 0.49), z + Math.sin(a) * ray]);
  }
  const col = [4940335, 5665592, 3561007, 7635518, 7702856][rng() * 5 | 0]; if (k.sprays) for (let i = 0; i < (k.lite ? 3 : 4); i++) {
   const a = shift + i * 2.11, scale = w * (k.lite ? 1.11 : 1.26), point = (u, v) => [x + scale * (Math.cos(a) * u + Math.sin(a) * 0.274 * v), y + scale * 0.853 * v, z + scale * (Math.sin(a) * u + Math.cos(a) * 0.31 * v)];
   face(col, [point(-1, -1), point(1, -1), point(1, 1), point(-1, 1)], 4, [0.64, 0.66, 1.45, 1.38]);
  }
  for (let i = 0; i < n; i++) {
   const p = rim[i], q = rim[(i + 1) % n];
   face(col, [p, q, [x + 0.38 * w, y + w * (k.sprays ? 0.34 : 0.63), z + 0.21 * w]], 1, [0.71, 0.79, 1.4]), face(col, [p, [x - 0.071 * w, y - w * (k.sprays ? 0.19 : 0.46), z], q], 1, [0.79, 0.58, 0.82]);
  }
 }
 for (let i = 0; i < 6; i++) {
  const a = i * 2.4 + 0.51, t = (0.87 + rng()) * size, u = r + Math.cos(a) * t, v = s + Math.sin(a) * t, y = h + (4.14 + 0.46 * i + rng() * 0.31) * size;
  rod([r - 0.19, h + size * (2.68 + i * 0.146), s], [u, y, v], 0.116 * size, 5326137, 1, 5, 0.048 * size);
  for (let j = 0; j < (k.lite ? 3 : 5); j++) branch(u + 0.83 * size * Math.sin(a + j * 2.14), y + (0.51 * rng() - 0.24) * size, v + 0.73 * size * Math.cos(a + j * 2.14), (0.81 + rng() * 0.83) * size, k.lite ? 5 : 7);
 }
}
function lamp(k, r, s) {
 const { rod, block, box } = k, h = H(s), dir = Math.sign(r), steel = 7830648;
 block(r, s, 0.206, 0.206), rod([r, h + 0.066, s], [r, h + 6.23, s], 0.083, steel, 2, 7, 0.05), rod([r, h + 0.07, s], [r, h + 0.415, s], 0.142, CHARCOAL, 2, 6, 0.095); let last = [r, h + 6.23, s];
 for (let i = 1; i <= 7; i++) { const a = i * Math.PI / 14, q = [r - dir * 0.81 * (1 - Math.cos(a)), h + 6.23 + 0.81 * Math.sin(a), s]; rod(last, q, 0.05, steel, 2, 5), last = q; }
 rod(last, [r - 1.94 * dir, h + 6.99, s], 0.05, steel, 2, 5), box(r - 2 * dir, h + 6.979, s, 0.527, 0.127, 0.245, 6318181, 2), box(r - 2 * dir, h + 6.897, s, 0.433, 0.053, 0.184, 15657421, 2);
}
function corner(k) {
 const { box, rod, face, block, sign } = k; let h = H(9.31); const r = 6.85, s = 9.31;
 box(r, h + 1.69, s + 0.092, 0.116, 3.39, 0.125, 9409166, 2), block(r, s, 0.214, 0.24), box(r, h + 2.68, s, 1.862, 1.757, 0.083, 15327182), box(r, h + 2.68, s - 0.048, 1.78, 1.08, 0.026, 10761013), sign("TAMAN BUNGA RAYA", r, h + 3.37, s - 0.057, 1.72, 0.29, "#f4eddf", "#273839");
 for (const [n, t] of ["AWAS", "KAWASAN PERUMAHAN", "KURANGKAN LAJU"].entries()) sign(t, r, h + 3.036 - 0.34 * n, s - 0.069, n ? 1.71 : 1.08, 0.291, "#a43335"); for (const dx of [-0.5, 0, 0.5]) {
  const p = (u, v) => [r + dx + u, h + 1.985 + v, s - 0.061];
  face(14988358, [p(-0.149, 0), p(0, 0.15), p(0.149, 0), p(0, -0.15)], 2), box(r + dx, h + 1.993, s - 0.072, 0.023, 0.138, 0.01, CHARCOAL, 2);
 }
 box(6.23, h + 1.222, 11.88, 0.073, 2.56, 0.073, 6582894, 2), block(6.23, 11.88, 0.143, 0.142), box(6.23, h + 2.48, 11.88, 1.71, 0.404, 0.08, 14934218), sign("JALAN MALINJA 2", 6.23, h + 2.48, 11.827, 1.645, 0.35, "#285985");
 const nodes = [[6.32, 16.5], [6.33, 42.95], [6.32, 71.34], [6.32, 96]]; for (let j = 0; j < nodes.length; j++) {
  const [u, v] = nodes[j]; if (rod([u, H(v) - 0.228, v], [u, H(v) + 6.39, v], 0.129, 9209718, 1, 7, 0.096), block(u, v, 0.221, 0.239), j !== 0)
   for (let n = -1; n <= 1; n++) {
    const [a, b] = nodes[j - 1], p = (t) => [a + (u - a) * t + n * 0.211, H(b) + (H(v) - H(b)) * t + 6.192 - 0.74 * Math.sin(Math.PI * t), b + (v - b) * t];
    for (let i = 0; i < 12; i++) rod(p(i / 12), p((i + 1) / 12), 0.014, 3422004, 1, 3);
   }
 }
 for (const [r2, s2] of [[5.03, 14.58], [-5.06, 26.59], [5.036, 43.06], [-5.02, 62.53], [5, 82.45]]) lamp(k, r2, s2);
 for (const [r2, s2, size, h2] of [[9.81, 8.87, 1.112], [-13.68, 8.45, 1.45], [-6.342, 28.76, 1.15], [6.32, 35.49, 1.04], [-6.22, 52.84, 0.99], [6.29, 58.65, 1.25], [-6.26, 71.04, 0.98], [6.26, 85.13, 1.2], [-6.24, 95.79, 1.35], [-3.11, 117.4, 1.7], [5.88, 120.71, 1.5], [-11.3, 112.7, 1.25]]) tree(k, r2, s2, size, h2);
 for (const [p, z, sz] of [[-14.27, 9.23, 1.99], [11.25, 9.4, 1.21], [-13.55, 9.52, 1.64], [-8.62, 9.17, 1.24], [10.5, 9.2, 0.64], [-15.6, 10.2, 1.09]]) addCornerGreen(k, p, z, H(z), sz);
 for (const [u, v] of [[6.24, 21.17], [-6.236, 39.65], [6.24, 51.37], [-6.22, 64.39], [6.235, 67.6]]) {
  const y = H(v) + 0.157; box(u, y + 0.406, v, 0.483, 0.805, 0.56, 4611915), box(u, y + 0.838, v, 0.52, 0.073, 0.63, 3033142), block(u, v, 0.472, 0.59);
  for (const dz of [-0.195, 0.195]) box(u, y + 0.035, v + dz, 0.44, 0.14, 0.09, 2502187); addPots(k, u, v + 0.553, y, 0.826);
 }
}
function verge(k) {
 const { face, box } = k; for (let i = -5; i <= 5; i++) {
  const r = i * 3.14, s = 120 + 2 * Math.sin(i * 2.561), y = H(108), d = 2.31 + 0.55 * Math.cos(i * 1.247); box(r, y - 1.8, s, 3.21, 4.77, 1.3, 4740664); for (let j = 0; j < 4; j++) {
   const x = r - 1.39 + j * 0.88, h = d * (0.78 + 0.21 * Math.cos(j * 2.41 + i * 1.922)), c = [6648117, 5598528, 6979148][(j + i + 6) % 3];
   face(c, [[x - 1, y - 0.55, s - 1], [x - 0.615, y + h * 0.89, s - 1.02], [x + 0.33, y + h, s - 1.31], [x + 1.26, y + h * 0.66, s - 1.09], [x + 1, y - 0.78, s - 1.09]], 1, [0.59, 0.94, 1.1, 1.07, 0.45]), k.sprays && face(c, [[x - 1.59, y - 0.44, s - 1.88], [x + 1.66, y - 0.14, s - 1.81], [x + 1.66, y + h + 1.47, s - 1.57], [x - 1.63, y + h + 1.37, s - 1.89]], 4, [0.42, 0.58, 1.21, 1.47]);
  }
 }
}
function parked(k, r, s, tone, variant) {
 const { face, rod, block } = k, side = r > 0 ? 1 : -1, w = 0.817 + variant % 2 * 0.058, L = variant === 1 ? 2.09 : 1.9, A = variant === 2 ? 1.574 : 1.412, P = (x, y, z) => [r + x * side, H(s + z * side) + 0.082 + y, s + z * side], points = [[-L, 0.113, w * 0.8], [-L, 0.749, w * 0.84], [-L * 0.76, 0.869, w], [-L * (variant === 1 ? 0.435 : 0.66), A, w * 0.76], [0.51, A, w * 0.76], [1.116, 0.836, w], [L - 0.175, 0.72, w * 0.94], [L, 0.591, w * 0.819], [L, 0.104, w * 0.802]], windscreen = 4415594;
 for (let j = 0; j < points.length - 1; j++) {
  const [z, y, b] = points[j], [Z, Y, B] = points[j + 1]; face([2, 4].includes(j) ? windscreen : tone, [P(-b, y, z), P(b, y, z), P(B, Y, Z), P(-B, Y, Z)], 2, [0.85, 0.85, 1, 1]);
 }
 for (const dir of [-1, 1]) {
  for (let j = 1; j < points.length - 2; j++) {
   const [z, y, b] = points[j], [Z, Y, B] = points[j + 1], bottom = (t) => 0.18 + Math.max(0, Math.abs(t) - 1.5) * 0.13, h = Math.min(y, 0.805), H2 = Math.min(Y, 0.805);
   face(tone, [P(dir * b * 0.94, bottom(z), z), P(dir * B * 0.94, bottom(Z), Z), P(dir * Math.max(B, w * 0.914), H2, Z), P(dir * Math.max(b, w * 0.914), h, z)], 2, [0.43, 0.44, 0.83, 0.88]), j >= 2 && j <= 4 && face(windscreen, [P(dir * w * 0.982, 0.824, z), P(dir * w * 0.982, 0.824, Z), P(dir * B, Y, Z), P(dir * b, y, z)], 2, [0.43, 0.61, 1.49, 1.72]);
  }
  for (const dz of [-L * 0.647, L * 0.647]) {
   const c = P(dir * (w + 0.021), 0.288, dz), d = P(dir * (w - 0.153), 0.288, dz); rod(c, d, 0.304, 2304041, 2, 10);
   const at = (t, r2) => [c[0] + 7e-3 * side * dir, c[1] + Math.sin(t) * r2, c[2] + Math.cos(t) * r2]; for (let j = 0; j < 10; j++) {
    const a = j * tau / 10, b = (j + 1) * tau / 10;
    face(2237991, [at(a, 0.302), at(b, 0.302), at(b, 0.172), at(a, 0.172)], 2), face(j % 2 ? 10198942 : 6450026, [at(a, 0.172), at(b, 0.172), at(0, 0)], 2);
   }
  }
  const shoulder = dir * (w * 0.995), edge = (q, t, z) => P(q * dir, t, z), rear = points[3][0], front = points[4][0], ap = variant === 1 ? 0.088 : -0.072;
  for (const [a, b] of [[rear - 0.026, -L * 0.76 + 0.035], [ap, ap], [front + 8e-3, 1.099]]) {
   const q = a === ap ? 0.044 : 0.057;
   face(a === ap ? 1911087 : tone, [edge(w * 0.762, A + 2e-3, a - q), edge(w * 0.762, A + 2e-3, a + q), edge(w * 0.997, 0.817, b + q), edge(w * 0.997, 0.817, b - q)], 2);
  }
  for (const z of [ap, 1.064]) {
   const sideX = (t) => dir * w * (0.944 + t * 0.079); face(2700342, [P(sideX(0), 0.218, z), P(sideX(0), 0.218, z + 0.011), P(sideX(1), 0.801, z + 0.011), P(sideX(1), 0.801, z)], 2);
  }
  for (const z of [ap - 0.625, ap + 0.186])
   face(12107708, [P(shoulder, 0.699, z), P(shoulder, 0.699, z + 0.133), P(shoulder, 0.737, z + 0.133), P(shoulder, 0.737, z)], 2);
  const mirror = edge(w + 0.026, 0.864, 0.913); k.box(mirror[0], mirror[1], mirror[2], 0.163, 0.086, 0.153, 3160378, 2); for (const n of [-1, 1]) {
   const z = n * (L + 0.012), q = dir * w * 0.51; face(n > 0 ? 15722963 : 11811116, [P(q - 0.19, 0.445, z), P(q + 0.19, 0.445, z), P(q + 0.178, 0.558, z), P(q - 0.178, 0.565, z)], 2);
   const sideLamp = P(q + dir * 0.136, 0.506, z + n * 8e-3); k.box(sideLamp[0], sideLamp[1], sideLamp[2], 0.043, 0.081, 0.021, n === 1 ? 14787400 : 15587529, 2);
  }
 }
 const panel = (n, y0, y1, t, b, c, offset = 0.016) => { const z = n * (L + offset); face(c, [P(-b, y0, z), P(b, y0, z), P(t, y1, z), P(-t, y1, z)], 2); };
 panel(1, 0.2, 0.359, 0.417, 0.535, 2240048), panel(1, 0.426, 0.535, 0.233, 0.193, 2107689), panel(1, 0.47, 0.493, 0.219, 0.209, 9344402, 0.019), panel(1, 0.144, 0.19, 0.625, 0.592, 3423037), panel(-1, 0.142, 0.213, 0.641, 0.647, 3619898), panel(-1, 0.215, 0.232, 0.647, 0.652, 6253422), panel(-1, 0.615, 0.631, 0.633, 0.635, 2371118), face(3422775, [P(-w, 5e-3, -L), P(w, 5e-3, -L), P(w, 5e-3, L), P(-w, 5e-3, L)], 0, 0.61), block(r, s, w * 2 + 0.15, L * 2 + 0.024);
}
function rain(k) {
 const { face, rng } = k; for (const side of [-1, 1]) for (const station of [10.42, 13.69, 16.05, 20.39, 21.15, 27.31, 31.54, 35.46, 42.48, 44.81, 48.03, 55.32, 59.67, 71.68, 77.31]) {
  const w = 0.51 + rng() * 0.72, r = side * 4.27, p = (u, v) => [r + side * u, H(station + v) + 0.09, station + v];
  face(4084306, [p(0.197, -w), p(-0.38, -w * 0.63), p(-0.64, 0.08), p(-0.24, w * 0.76), p(0.222, w)], 3, [0.71, 0.86, 0.94, 0.83, 0.77]); for (let i = 0; i < (k.lite ? 8 : 13); i++) {
   const a = i * 2.398, x = side * (4.64 - rng() * 0.22), s = station + 0.44 * (rng() - 0.5), y = H(s) + 0.089, dx = 0.22 * Math.cos(a), dz = 0.16 * Math.sin(a), h = 0.14 + rng() * 0.41, t = 0.038 + rng() * 0.03;
   face(i % 2 ? 6321728 : 8885330, [[x - t, y, s], [x + t, y, s], [x + dx, y + h, s + dz]], 3, [0.41, 0.63, 1.22]);
  }
 }
 for (const [r, z, top] of [[-6.492, 12.49, 2.79], [-6.49, 15.91, 2.8], [-6.473, 19.28, 2.6], [6.534, 14.36, 1.77], [6.539, 18.64, 1.72], [6.53, 31.13, 1.8]])
  for (let j = 0; j < 4; j++) {
   const rise = H(z) + top - 0.15 * rng(), d = Math.sign(r), y = (i) => rise - i * 0.146, v = (i) => z + (j - 2) * 0.22 + Math.sin(j * 0.94 + i * 0.6) * 0.09;
   for (let i = 0; i < (j % 3 === 1 ? 11 : 7); i++) {
    face(5792311, [[r, y(i), v(i) - 0.016], [r, y(i + 1), v(i + 1) - 0.016], [r, y(i + 1), v(i + 1) + 0.016], [r, y(i), v(i) + 0.016]], 3);
    const a = (i % 2 ? 1 : -1) * (0.13 + 0.084 * rng()), x = r - d * 0.032, u = v(i), h = y(i);
    face((i + j) % 3 ? 6782520 : 8295251, [[x, h, u], [x - d * 0.031, h + 0.041, u + 0.69 * a], [x - d * 0.079, h - 0.14, u + a], [x - d * 0.043, h - 0.165, u + 0.15 * a]], 3, [0.95, 1.18, 0.67, 0.69]);
   }
  }
}
function addMalinjaStreet(k) {
 asphalt(k), corner(k), verge(k), rain(k);
 const park = [[-3.579, 12.73, 13553610], [-3.625, 17.84, 11488301], [-3.6, 24.1, 4542811], [3.615, 23.52, 9054243], [3.64, 31.26, 12961213], [-3.64, 34, 13749444], [-3.56, 41.71, 5333867], [3.61, 48.5, 13224897], [-3.6, 52.05, 3885134], [3.59, 57.81, 12762284], [-3.59, 61.6, 12436936], [3.6, 66.64, 5331034], [-3.59, 70, 12566712], [3.58, 74.96, 4280923], [3.6, 84.26, 14011578], [-3.61, 85.43, 6646122]];
 for (const [i, [r, s, c]] of park.entries()) parked(k, r, s, c, i % 3); return park.length;
}
export { addMalinjaStreet };
