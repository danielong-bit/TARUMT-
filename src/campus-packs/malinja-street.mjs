import { malinjaRise as H } from "./malinja-profile.mjs";
import { addCornerGreen, addPots } from "./malinja-homes.mjs";
import { PI, TAU, S2, clamp01 } from "./pack-util.mjs";
const YEL = 14922568, WH = 13947333, CH = 3226941, band = (s) => .072 + .126 * clamp01((s - .6) / 2.2) * clamp01((9.3 - s) / 1.3);
function asphalt(k) {
 const { face, rng } = k;
 const pt = (r, s, d = 0) => [r, (s < 5.01 ? k.apron(r, s) : H(s)) + band(s) + d + clamp01((r - 3) / 3) * clamp01((8 - s) / 1.8) * clamp01((s - 3.25) / 1.7) * .068, s];
 const ly = (a, b, l, h, c, y = 0, m = 0, g = 1) => face(c, [pt(l, a, y), pt(l, b, y), pt(h, b, y), pt(h, a, y)], m, g);
 for (let j = 0; j < 12; j++) {
  const a = -7.4 + j * .75, b = a + .75, row = (s, i) => { const l = -4.7 - 1.82 * clamp01((s + 1.1) / 2.7), r = 10.34 - 3.82 * clamp01((s + 1.6) / 3.2); return l + (r - l) * i / 16; };
  for (let i = 0; i < 16; i++) face(6908259, [pt(row(a, i), a, .023), pt(row(b, i), b, .023), pt(row(b, i + 1), b, .023), pt(row(a, i + 1), a, .023)], 0, .92);
 }
 for (let i = 0; i < 14; i++) for (let j = 0; j < 12; j++) { const p = (a, b) => { const r = 5.55 + a * .9, s = -5.04 + b * .818 - .084 * (r - 5.55); return [r, k.apron(r, s) + .048, s]; }; face(5725020, [p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j)], 0, .9); }
 const br = [1.6, 2.6, 3.4, 4.2, 5.1, 6.5, 8, 9.3, ...Array.from({ length: 102 }, (_, i) => i + 10)];
 for (let i = 1; i < br.length; i++) {
  const a = br[i - 1], b = br[i], d = (s) => 4.72 + 1.8 * clamp01((8.7 - s) / 5) ** 2, sb = a < 9.3 ? 12 : 1;
  for (let u = 0; u < sb; u++) { const P = (s, j) => pt(d(s) * (2 * j / sb - 1), s); face(a < 8 ? 8682353 : 6316382, [P(a, u), P(b, u), P(b, u + 1), P(a, u + 1)], 0, [.91, .91, .97, .97]); }
  for (const s of S2) {
   const sd = (dx, st, lv) => pt(s * (d(st) + dx), st, lv);
   if (a >= 8) {
    ly(a, b, s * 4.49, s * 4.71, 4344135, .008); ly(a, b, s * 4.73, s * 6.565, 11512478, .088);
    const q = s * 4.725, r = s * 6.559;
    face(9670532, [pt(q, a, .088), pt(q, b, .088), pt(q, b, -.08), pt(q, a, -.08)], 0);
    ly(a, b, s * 4.72, s * 4.92, 12433065, .106, 0, .88 + i % 3 * .065);
    i % 2 || ly(a, a + .021, s * 4.93, s * 6.559, 6643540, .094);
    if (i % 7 === 1) { ly(a + .09, a + .855, s * 4.438, s * 4.718, 2369575, .015); for (let j = 0; j < 7; j++) ly(a + .124 + j * .107, a + .164 + j * .107, s * 4.461, s * 4.705, 7502454, .024, 2); }
    i % 6 || ly(a + .032, a + .86, s * 4.123, s * 4.461, 3690065, .013, 3, .8 + rng() * .4);
    face(9010799, [pt(r, a, .086), pt(r, b, .086), pt(r, b, -1.53), pt(r, a, -1.53)], 0);
   } else a >= 4.2 && face(11051928, [sd(.015, a, .028), sd(.015, b, .028), sd(1.74, b, .028), sd(1.74, a, .028)], 0);
  }
 }
 for (let a = 9.4; a < 106; a += 4.75) ly(a, a + 2.08, -.054, .054, WH, .009);
 for (let i = 0; i < 6; i++) { const a = 10.75 + i * 2.65; ly(a, a + .32, .13, 4.43, YEL, .011); ly(a + 11.1, a + 11.41, -4.44, -.13, YEL, .012); }
 for (const a of [26.34, 63.05]) for (let j = 0; j < 13; j++) { const l = -4.293 + j * .654; face(YEL, [pt(l, a, .011), pt(l + .398, a + .94, .011), pt(l + .719, a + .94, .011), pt(l + .321, a, .011)], 0); }
 if (!k.lite) for (let i = 0; i < 18; i++) { const a = 4.31 + i * .189; ly(a, a + .011, -4.8, 4.8, 6315608, .004); for (let j = 0; j < 24; j++) { const q = -4.54 + j * .387 + i % 2 * .18; ly(a, a + .185, q, q + .011, 6381144, .004); } }
}
function tree(k, r, s, sz, h = H(s)) {
 const { face, rng, rod, block } = k; rod([r, h - .62, s], [r - .19, h + sz * 3.59, s + .03], .196 * sz, 6444099, 1, 7, .115 * sz); block(r, s, .45 * sz, .44 * sz);
 const br = (x, y, z, w, n) => {
  const rim = [], sh = rng() * TAU, col = [4940335, 5665592, 3561007, 7635518, 7702856][rng() * 5 | 0];
  for (let i = 0; i < n; i++) { const a = sh + TAU * i / n, ry = w * (.71 + .41 * rng()) * (k.sprays ? .47 : 1); rim.push([x + Math.cos(a) * ry, y + w * (rng() - .5) * (k.sprays ? .281 : .49), z + Math.sin(a) * ry]); }
  if (k.sprays) for (let i = 0; i < (k.lite ? 3 : 4); i++) { const a = sh + i * 2.11, sc = w * (k.lite ? 1.11 : 1.26), pt = (u, v) => [x + sc * (Math.cos(a) * u + Math.sin(a) * .274 * v), y + sc * .853 * v, z + sc * (Math.sin(a) * u + Math.cos(a) * .31 * v)]; face(col, [pt(-1, -1), pt(1, -1), pt(1, 1), pt(-1, 1)], 4, [.64, .66, 1.45, 1.38]); }
  for (let i = 0; i < n; i++) { const p = rim[i], q = rim[(i + 1) % n]; face(col, [p, q, [x + .38 * w, y + w * (k.sprays ? .34 : .63), z + .21 * w]], 1, [.71, .79, 1.4]); face(col, [p, [x - .071 * w, y - w * (k.sprays ? .19 : .46), z], q], 1, [.79, .58, .82]); }
 };
 for (let i = 0; i < 6; i++) {
  const a = i * 2.4 + .51, t = (.87 + rng()) * sz, u = r + Math.cos(a) * t, v = s + Math.sin(a) * t, y = h + (4.14 + .46 * i + rng() * .31) * sz;
  rod([r - .19, h + sz * (2.68 + i * .146), s], [u, y, v], .116 * sz, 5326137, 1, 5, .048 * sz);
  for (let j = 0; j < (k.lite ? 3 : 5); j++) br(u + .83 * sz * Math.sin(a + j * 2.14), y + (.51 * rng() - .24) * sz, v + .73 * sz * Math.cos(a + j * 2.14), (.81 + rng() * .83) * sz, k.lite ? 5 : 7);
 }
}
function lamp(k, r, s) {
 const { rod, block, box } = k, h = H(s), dr = Math.sign(r), st = 7830648;
 block(r, s, .206, .206); rod([r, h + .066, s], [r, h + 6.23, s], .083, st, 2, 7, .05); rod([r, h + .07, s], [r, h + .415, s], .142, CH, 2, 6, .095);
 let ls = [r, h + 6.23, s]; for (let i = 1; i <= 7; i++) { const a = i * PI / 14, q = [r - dr * .81 * (1 - Math.cos(a)), h + 6.23 + .81 * Math.sin(a), s]; rod(ls, q, .05, st, 2, 5); ls = q; }
 rod(ls, [r - 1.94 * dr, h + 6.99, s], .05, st, 2, 5); box(r - 2 * dr, h + 6.979, s, .527, .127, .245, 6318181, 2); box(r - 2 * dr, h + 6.897, s, .433, .053, .184, 15657421, 2);
}
function parked(k, r, s, tn, vr) {
 const { face, rod, block, box } = k, sd = r > 0 ? 1 : -1, w = .817 + vr % 2 * .058, L = vr === 1 ? 2.09 : 1.9, A = vr === 2 ? 1.574 : 1.412;
 const P = (x, y, z) => [r + x * sd, H(s + z * sd) + .082 + y, s + z * sd], ws = 4415594;
 const pts = [[-L, .113, w * .8], [-L, .749, w * .84], [-L * .76, .869, w], [-L * (vr === 1 ? .435 : .66), A, w * .76], [.51, A, w * .76], [1.116, .836, w], [L - .175, .72, w * .94], [L, .591, w * .819], [L, .104, w * .802]];
 for (let j = 0; j < pts.length - 1; j++) { const [z, y, b] = pts[j], [Z, Y, B] = pts[j + 1]; face([2, 4].includes(j) ? ws : tn, [P(-b, y, z), P(b, y, z), P(B, Y, Z), P(-B, Y, Z)], 2, [.85, .85, 1, 1]); }
 for (const dr of S2) {
  for (let j = 1; j < pts.length - 2; j++) {
   const [z, y, b] = pts[j], [Z, Y, B] = pts[j + 1], bt = (t) => .18 + Math.max(0, Math.abs(t) - 1.5) * .13;
   face(tn, [P(dr * b * .94, bt(z), z), P(dr * B * .94, bt(Z), Z), P(dr * Math.max(B, w * .914), Math.min(Y, .805), Z), P(dr * Math.max(b, w * .914), Math.min(y, .805), z)], 2, [.43, .44, .83, .88]);
   j >= 2 && j <= 4 && face(ws, [P(dr * w * .982, .824, z), P(dr * w * .982, .824, Z), P(dr * B, Y, Z), P(dr * b, y, z)], 2, [.43, .61, 1.49, 1.72]);
  }
  for (const dz of [-L * .647, L * .647]) {
   const c = P(dr * (w + .021), .288, dz), d = P(dr * (w - .153), .288, dz), at = (t, r2) => [c[0] + .007 * sd * dr, c[1] + Math.sin(t) * r2, c[2] + Math.cos(t) * r2];
   rod(c, d, .304, 2304041, 2, 10);
   for (let j = 0; j < 10; j++) { const a = j * TAU / 10, b = (j + 1) * TAU / 10; face(2237991, [at(a, .302), at(b, .302), at(b, .172), at(a, .172)], 2); face(j % 2 ? 10198942 : 6450026, [at(a, .172), at(b, .172), at(0, 0)], 2); }
  }
  const sh = dr * w * .995, eg = (q, t, z) => P(q * dr, t, z), ap = vr === 1 ? .088 : -.072;
  for (const [a, b] of [[pts[3][0] - .026, -L * .76 + .035], [ap, ap], [pts[4][0] + .008, 1.099]]) { const q = a === ap ? .044 : .057; face(a === ap ? 1911087 : tn, [eg(w * .762, A + .002, a - q), eg(w * .762, A + .002, a + q), eg(w * .997, .817, b + q), eg(w * .997, .817, b - q)], 2); }
  for (const z of [ap, 1.064]) { const sx = (t) => dr * w * (.944 + t * .079); face(2700342, [P(sx(0), .218, z), P(sx(0), .218, z + .011), P(sx(1), .801, z + .011), P(sx(1), .801, z)], 2); }
  for (const z of [ap - .625, ap + .186]) face(12107708, [P(sh, .699, z), P(sh, .699, z + .133), P(sh, .737, z + .133), P(sh, .737, z)], 2);
  const mr = eg(w + .026, .864, .913); box(mr[0], mr[1], mr[2], .163, .086, .153, 3160378, 2);
  for (const n of S2) { const z = n * (L + .012), q = dr * w * .51, sl = P(q + dr * .136, .506, z + n * .008); face(n > 0 ? 15722963 : 11811116, [P(q - .19, .445, z), P(q + .19, .445, z), P(q + .178, .558, z), P(q - .178, .565, z)], 2); box(sl[0], sl[1], sl[2], .043, .081, .021, n > 0 ? 14787400 : 15587529, 2); }
 }
 const pn = (n, y0, y1, t, b, c, o = .016) => { const z = n * (L + o); face(c, [P(-b, y0, z), P(b, y0, z), P(t, y1, z), P(-t, y1, z)], 2); };
 pn(1, .2, .359, .417, .535, 2240048); pn(1, .426, .535, .233, .193, 2107689); pn(1, .47, .493, .219, .209, 9344402, .019);
 pn(1, .144, .19, .625, .592, 3423037); pn(-1, .142, .213, .641, .647, 3619898); pn(-1, .215, .232, .647, .652, 6253422); pn(-1, .615, .631, .633, .635, 2371118);
 face(3422775, [P(-w, .005, -L), P(w, .005, -L), P(w, .005, L), P(-w, .005, L)], 0, .61); block(r, s, w * 2 + .15, L * 2 + .024);
}
export function addMalinjaStreet(k) {
 const { box, rod, face, block, sign, rng } = k, h = H(9.31), r = 6.85, s = 9.31;
 asphalt(k);
 box(r, h + 1.69, s + .092, .116, 3.39, .125, 9409166, 2); block(r, s, .214, .24);
 box(r, h + 2.68, s, 1.862, 1.757, .083, 15327182); box(r, h + 2.68, s - .048, 1.78, 1.08, .026, 10761013);
 sign("TAMAN BUNGA RAYA", r, h + 3.37, s - .057, 1.72, .29, "#f4eddf", "#273839");
 for (const [n, t] of ["AWAS", "KAWASAN PERUMAHAN", "KURANGKAN LAJU"].entries()) sign(t, r, h + 3.036 - .34 * n, s - .069, n ? 1.71 : 1.08, .291, "#a43335");
 for (const dx of [-.5, 0, .5]) { const p = (u, v) => [r + dx + u, h + 1.985 + v, s - .061]; face(14988358, [p(-.149, 0), p(0, .15), p(.149, 0), p(0, -.15)], 2); box(r + dx, h + 1.993, s - .072, .023, .138, .01, CH, 2); }
 box(6.23, h + 1.222, 11.88, .073, 2.56, .073, 6582894, 2); block(6.23, 11.88, .143, .142); box(6.23, h + 2.48, 11.88, 1.71, .404, .08, 14934218);
 sign("JALAN MALINJA 2", 6.23, h + 2.48, 11.827, 1.645, .35, "#285985");
 const nd = [[6.32, 16.5], [6.33, 42.95], [6.32, 71.34], [6.32, 96]];
 for (let j = 0; j < nd.length; j++) {
  const [u, v] = nd[j]; rod([u, H(v) - .228, v], [u, H(v) + 6.39, v], .129, 9209718, 1, 7, .096); block(u, v, .221, .239);
  if (j) for (let n = -1; n <= 1; n++) { const [a, b] = nd[j - 1], p = (t) => [a + (u - a) * t + n * .211, H(b) + (H(v) - H(b)) * t + 6.192 - .74 * Math.sin(PI * t), b + (v - b) * t]; for (let i = 0; i < 12; i++) rod(p(i / 12), p((i + 1) / 12), .014, 3422004, 1, 3); }
 }
 for (const [r2, s2] of [[5.03, 14.58], [-5.06, 26.59], [5.036, 43.06], [-5.02, 62.53], [5, 82.45]]) lamp(k, r2, s2);
 for (const [r2, s2, sz, h2] of [[9.81, 8.87, 1.112], [-13.68, 8.45, 1.45], [-6.342, 28.76, 1.15], [6.32, 35.49, 1.04], [-6.22, 52.84, .99], [6.29, 58.65, 1.25], [-6.26, 71.04, .98], [6.26, 85.13, 1.2], [-6.24, 95.79, 1.35], [-3.11, 117.4, 1.7], [5.88, 120.71, 1.5], [-11.3, 112.7, 1.25]]) tree(k, r2, s2, sz, h2);
 for (const [p, z, sz] of [[-14.27, 9.23, 1.99], [11.25, 9.4, 1.21], [-13.55, 9.52, 1.64], [-8.62, 9.17, 1.24], [10.5, 9.2, .64], [-15.6, 10.2, 1.09]]) addCornerGreen(k, p, z, H(z), sz);
 for (const [u, v] of [[6.24, 21.17], [-6.236, 39.65], [6.24, 51.37], [-6.22, 64.39], [6.235, 67.6]]) {
  const y = H(v) + .157; box(u, y + .406, v, .483, .805, .56, 4611915); box(u, y + .838, v, .52, .073, .63, 3033142); block(u, v, .472, .59);
  for (const dz of [-.195, .195]) box(u, y + .035, v + dz, .44, .14, .09, 2502187); addPots(k, u, v + .553, y, .826);
 }
 for (let i = -5; i <= 5; i++) {
  const r2 = i * 3.14, s2 = 120 + 2 * Math.sin(i * 2.561), y = H(108), d = 2.31 + .55 * Math.cos(i * 1.247); box(r2, y - 1.8, s2, 3.21, 4.77, 1.3, 4740664);
  for (let j = 0; j < 4; j++) { const x = r2 - 1.39 + j * .88, hh = d * (.78 + .21 * Math.cos(j * 2.41 + i * 1.922)), c = [6648117, 5598528, 6979148][(j + i + 6) % 3]; face(c, [[x - 1, y - .55, s2 - 1], [x - .615, y + hh * .89, s2 - 1.02], [x + .33, y + hh, s2 - 1.31], [x + 1.26, y + hh * .66, s2 - 1.09], [x + 1, y - .78, s2 - 1.09]], 1, [.59, .94, 1.1, 1.07, .45]); k.sprays && face(c, [[x - 1.59, y - .44, s2 - 1.88], [x + 1.66, y - .14, s2 - 1.81], [x + 1.66, y + hh + 1.47, s2 - 1.57], [x - 1.63, y + hh + 1.37, s2 - 1.89]], 4, [.42, .58, 1.21, 1.47]); }
 }
 for (const sd of S2) for (const st of [10.42, 13.69, 16.05, 20.39, 21.15, 27.31, 31.54, 35.46, 42.48, 44.81, 48.03, 55.32, 59.67, 71.68, 77.31]) {
  const w = .51 + rng() * .72, r2 = sd * 4.27, p = (u, v) => [r2 + sd * u, H(st + v) + .09, st + v];
  face(4084306, [p(.197, -w), p(-.38, -w * .63), p(-.64, .08), p(-.24, w * .76), p(.222, w)], 3, [.71, .86, .94, .83, .77]);
  for (let i = 0; i < (k.lite ? 8 : 13); i++) { const a = i * 2.398, x = sd * (4.64 - rng() * .22), s2 = st + .44 * (rng() - .5), y = H(s2) + .089, dx = .22 * Math.cos(a), dz = .16 * Math.sin(a), hh = .14 + rng() * .41, t = .038 + rng() * .03; face(i % 2 ? 6321728 : 8885330, [[x - t, y, s2], [x + t, y, s2], [x + dx, y + hh, s2 + dz]], 3, [.41, .63, 1.22]); }
 }
 for (const [r2, z, tp] of [[-6.492, 12.49, 2.79], [-6.49, 15.91, 2.8], [-6.473, 19.28, 2.6], [6.534, 14.36, 1.77], [6.539, 18.64, 1.72], [6.53, 31.13, 1.8]]) for (let j = 0; j < 4; j++) {
  const rs = H(z) + tp - .15 * rng(), d = Math.sign(r2), y = (i) => rs - i * .146, v = (i) => z + (j - 2) * .22 + Math.sin(j * .94 + i * .6) * .09;
  for (let i = 0; i < (j % 3 === 1 ? 11 : 7); i++) { face(5792311, [[r2, y(i), v(i) - .016], [r2, y(i + 1), v(i + 1) - .016], [r2, y(i + 1), v(i + 1) + .016], [r2, y(i), v(i) + .016]], 3); const a = (i % 2 ? 1 : -1) * (.13 + .084 * rng()), x = r2 - d * .032, u = v(i), hh = y(i); face((i + j) % 3 ? 6782520 : 8295251, [[x, hh, u], [x - d * .031, hh + .041, u + .69 * a], [x - d * .079, hh - .14, u + a], [x - d * .043, hh - .165, u + .15 * a]], 3, [.95, 1.18, .67, .69]); }
 }
 const pk = [[-3.579, 12.73, 13553610], [-3.625, 17.84, 11488301], [-3.6, 24.1, 4542811], [3.615, 23.52, 9054243], [3.64, 31.26, 12961213], [-3.64, 34, 13749444], [-3.56, 41.71, 5333867], [3.61, 48.5, 13224897], [-3.6, 52.05, 3885134], [3.59, 57.81, 12762284], [-3.59, 61.6, 12436936], [3.6, 66.64, 5331034], [-3.59, 70, 12566712], [3.58, 74.96, 4280923], [3.6, 84.26, 14011578], [-3.61, 85.43, 6646122]];
 return pk.forEach(([r2, s2, c], i) => parked(k, r2, s2, c, i % 3)), pk.length;
}
