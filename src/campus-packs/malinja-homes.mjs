import { malinjaRise } from "./malinja-profile.mjs";
import { S2, mid } from "./pack-util.mjs";
const cream = 14801866, porcel = 15196112, zinc = 9540756, glass = 3426375;
const plaster = [14801605, 14737620, 12832438, 14072999, 14275517, 14081251, 14863285, 13947582];
const tile = [8799030, 7359811, 6510419, 11490116, 7231057, 7819330, 9131331];
const shade = [4158574, 10242624, 7699584, 11774094, 4547186, 8556680, 8544346, 10728880];
const HOME_PITCH = 6.07, HOME_START = 10.45, HOME_COUNT = 15, HOME_STEPS = [1.65, 1.36, .95, .52, .2];
const terracePad = (side, i) => .19 + malinjaRise(HOME_START + (i + 1) * HOME_PITCH) + (side < 0 ? HOME_STEPS[i] ?? 0 : 0);
function flowerpot(k, r, s, h, sc = 1) {
 const { rod, face, rng } = k, w = .157 * sc; rod([r, h, s], [r, h + .289 * sc, s], w * .7, 10706240, 1, 6, w);
 for (let j = 0; j < (k.lite ? 5 : 9); j++) {
  const a = j * 2.399, rs = (.44 + rng() * .35) * sc, ln = (.2 + rng() * .15) * sc, c = Math.cos(a), d = Math.sin(a), dx = c * ln, dz = d * ln;
  face([6517049, 7506250, 4942134][j % 3], [[r, h + .191 * sc, s], [r + dx * .52 - d * .082, h + rs, s + dz * .52 + c * .082], [r + dx, h + rs - .08, s + dz], [r + dx * .52 + d * .08, h + rs, s + dz * .52 - c * .08]], 1, [.45, .97, 1.24, .94]);
 }
}
function retaining(k, s, pad, start) {
 const { box, face, rng } = k, wall = -6.58, bs = malinjaRise(s - HOME_PITCH / 2), a = s - HOME_PITCH / 2;
 box(wall - .16, (pad + bs - .11) * .5, s, .31, pad - bs + .11, HOME_PITCH - .005, 7630693);
 const tr = Math.max(2, Math.round((pad - bs) / .234)), dp = (pad - bs) / tr;
 for (let j = 0; j < tr; j++) for (let n = 0, cnt = 14 + j % 2, h = bs + dp * j; n < cnt; n++) {
  const z = a + n * HOME_PITCH / cnt + .007, w = HOME_PITCH / cnt - .016, q = wall + .009 + rng() * .018;
  face([12168082, 12496532, 10458239, 14075821, 11381653, 13088926][Math.floor(rng() * 6)], [[q, h + .03, z], [q, h + .01, z + w * .72], [q, h + .08, z + w], [q, h + dp - .045, z + w * .96], [q, h + dp - .011, z + w * .25], [q, h + dp * .78, z + .015]], 1, .87 + rng() * .16);
 }
 box(wall - .16, pad + .032, s, .39, .095, HOME_PITCH - .006, 11642518);
 for (const y of [.22, .55, .82]) box(wall - .12, pad + y, s, .055, .055, HOME_PITCH - .002, 4354430, 2);
 for (let i = 0; i < 4; i++) box(wall - .1, pad + .42, a + .15 + i * 1.53, .065, .866, .065, 5603206, 2);
 if (start) {
  box(-10.21, pad * .5, a - .015, 7.23, pad, .19, 8616297);
  for (let j = 0; j < 7; j++) for (let i = 0; i < 14; i++) {
   const r = -6.64 - i * .51 - j % 2 * .12, h = j * (pad - .02) / 7;
   face([11509894, 14010284, 10985347, 13419443][(i + j * 3) % 4], [[r, h + .01, a - .115], [r - .462, h + .02, a - .115], [r - .498, h + .155, a - .117], [r - .21, h + .25, a - .117], [r - .02, h + .21, a - .115]], 1, .77 + rng() * .28);
  }
 }
 if (!k.lite) for (let i = 0; i < 4; i++) flowerpot(k, wall - .54, s - 2.2 + i * 1.34, pad + .01, .67 + rng() * .41);
}
function home(k, sd, i) {
 const s = HOME_START + (i + .5) * HOME_PITCH, h = terracePad(sd, i), wd = HOME_PITCH, key = i * 7 + (sd > 0 ? 2 : 0);
 const hi = sd > 0 ? [2, 3, 7, 8, 12].includes(i) : [6, 8, 10, 11].includes(i), fr = 11.7 + (i && i % 3 === 2 ? .23 : 0), bk = 20.7, x = mid(fr, bk), tp = hi ? 6.43 : 3.44;
 const rf = tile[(i + +(sd > 0) * 2) % 7], cl = plaster[key % 8], sf = shade[(5 * key + 3) % 8], rsd = sd < 0 && i < 5, dt = i < 11 && !k.lite;
 const b = (r, y, z, w, t, d, c, m = 1, g = 1) => k.box(sd * r, h + y, s + z, w, t, d, c, m, g), p = (r, y, z) => [sd * r, h + y, s + z], pl = (c, cs, g = 1, m = 1) => k.face(c, cs.map((q) => p(...q)), m, g);
 k.block(sd * 13.87, s, 14.74, wd + .002);
 b(rsd ? 14.105 : 13.97, (-h - 1.25) / 2, 0, rsd ? 14.67 : 14.94, h + 1.25, wd - .006, 10063744);
 b(9.175, .018, 0, 5.3, .057, wd - .008, 11906721); b(x, tp * .5, 0, bk - fr, tp, wd - .012, cl); b(x, tp - .09, 0, bk - fr + .37, .24, wd - .012, cream);
 for (const [r, y] of [[fr - .61, tp - .05], [bk + .43, tp - .02]]) {
  const z = wd * .5 - .003, pk = tp + 1.28; pl(rf, [[r, y, -z], [x, pk, -z], [x, pk, z], [r, y, z]], r < x ? 1 : .81);
  for (const a of [-z, z]) pl(cl, [[r, y, a], [x, pk, a], [x, y, a]], .93);
  b(r, y - .056, 0, .125, .164, wd - .014, 6704708);
  if (dt) for (let j = 1; j <= 9; j++) { const v = j / 10, w = r + (x - r) * v, y0 = y + (pk - y) * v; pl(rf, [[w, y0 + .016, -z], [w + .086 * Math.sign(x - r), y0 + .041, -z], [w + .086 * Math.sign(x - r), y0 + .041, z], [w, y0 + .016, z]], j % 3 ? .83 : .72); }
 }
 b(x, tp + 1.29, 0, .185, .123, wd - .01, rf); b(fr - .64, tp - .21, 0, .135, .147, wd - .031, 5593176);
 b(fr - .11, tp * .46, -2.85, .108, tp * .91, .108, zinc, 2); b(fr - .33, tp - .334, -2.85, .56, .084, .096, zinc, 2);
 b(fr - .024, 1.25, -1.42, .064, 2.36, 1.13, i % 2 ? 6049856 : 5258802); b(fr - .067, 1.44, 1.07, .086, 1.36, 2.77, glass, 2);
 b(fr - .156, .743, 1.07, .235, .114, 3, cream); b(fr - .15, 2.71, .02, .131, .217, wd - .34, 6446933);
 for (let j = 0, nb = dt ? 12 : 4; j < nb; j++) b(fr - .121, 1.434, -.29 + j * 2.72 / (nb - 1), .035, 1.367, .034, dt ? 10266019 : 7701118, 2);
 if (hi) {
  for (const j of S2) { const z = j * 1.36; b(fr - .061, 4.685, z, .155, 1.55, 2.12, glass, 2); b(fr - .18, 3.856, z, .355, .127, 2.35, cream); for (const q of [-.95, 0, .95]) b(fr - .16, 4.68, z + q, .069, 1.55, .079, porcel, 2); b(fr - .144, 5.26, z, .081, .062, 2.11, cream); }
  if (i % 3 !== 1) { b(fr - .331, 5.46, 2.14, .56, .525, .79, 11842217); b(fr - .622, 5.46, 2.14, .03, .399, .55, 6911092, 2); if (dt) for (let j = -2; j < 3; j++) b(fr - .649, 5.46 + j * .072, 2.14, .043, .026, .532, 11712947, 2); }
 }
 const tip = i % 5 === 4 ? 8.17 : 6.82, lo = 2.49 + i % 3 * .058, hiR = 3.045 + i % 2 * .045, cv = i % 4 ? sf : rf;
 pl(cv, [[fr + .02, hiR, -2.987], [tip, lo, -2.987], [tip, lo, 2.987], [fr + .02, hiR, 2.987]]); b(tip, lo - .081, 0, .112, .178, 5.976, cv);
 for (const z of [-2.79, 2.79]) b(tip + .13, lo * .495, z, .117, lo, .119, 7042415, 2), b(9.26, .597, z, 5.17, 1.16, .123, i % 3 ? cl : 10381137), k.rod(p(tip + .095, lo - .13, z), p(fr, hiR - .12, z), .064, 7370606, 2, 4);
 if (dt) for (let j = 0; j <= 14; j++) { const z = -2.91 + j * .416; pl(cv, [[fr, hiR + .025, z], [tip, lo + .025, z], [tip, lo + .025, z + .046], [fr, hiR + .025, z + .046]], .75); }
 if (rsd) retaining(k, s, h, i === 0);
 else {
  const gr = i % 4 === 1 ? 7831414 : i % 3 ? 4016714 : 5984585;
  for (const z of [-2.78, 2.78]) b(6.69, .805, z, .272, 1.664, .285, cl), b(6.69, 1.685, z, .314, .084, .332, cream);
  for (const y of [.18, 1.29, 1.466]) b(6.69, y, 0, .074, .066, 5.43, gr, 2);
  i % 3 === 2 && b(6.68, .425, 0, .091, .544, 5.24, gr, 2);
  for (let j = 0, bs = dt ? 26 : 13; j <= bs; j++) { const z = -2.58 + j * 5.16 / bs; pl(gr, [[6.637, .151, z], [6.637, 1.508, z], [6.637, 1.508, z + .044], [6.637, .151, z + .044]], 1, 2); }
  b(6.64, .81, 0, .105, 1.423, .088, gr, 2); dt && i % 2 && flowerpot(k, sd * 7.16, s - 2.13, h + .045, 1.18);
 }
 if (!i || i === HOME_COUNT - 1) {
  const sg = i ? 1 : -1, z = sg * (wd * .5 + .005); b(15.77, 1.704, z, .831, 3.37, .16, 10176825);
  for (const r of [13.63, 18.43]) { b(r, 1.642, z, 2.49, 1.302, .097, glass, 2); b(r, 2.489, z + sg * .222, 2.85, .145, .61, rf); for (let j = -4; j <= 4; j++) b(r + j * .263, 1.642, z + sg * .062, .031, 1.36, .041, zinc, 2); }
  b(13.655, .24, z + sg * .22, 14.07, .504, .154, sd > 0 ? 5333314 : 9929578);
  for (let j = 0; j <= 12; j++) b(6.97 + j * 1.085, .977, z + sg * .225, .048, 1.59, .051, zinc, 2);
  for (let j = 0; j < 6; j++) b(13.655, .535 + j * .218, z + sg * .225, 14.07, .022, .029, zinc, 2);
 }
}
const addTerraces = (k) => { for (const sd of S2) for (let i = 0; i < HOME_COUNT; i++) home(k, sd, i); return HOME_COUNT * 2; };
function addCornerGreen(k, r, s, h, sz = 1) {
 for (let j = 0; j < 10; j++) {
  const a = j * 2.398, c = Math.cos(a), d = Math.sin(a), ln = (.36 + k.rng() * .76) * sz, up = (.72 + k.rng() * .72) * sz;
  const p = (w, y, t) => [r + c * w - d * t, h + y, s + d * w + c * t], md = p(ln * .7, up, 0), ed = p(ln, up * .71, 0), st = p(0, 0, 0);
  k.rod(st, md, .014 * sz, 6058808, 1, 3);
  for (const sd of S2) { const q = p(ln * .64, up * .95, sd * sz * .152); k.face(5928505, [st, p(ln * .35, up * .66, sd * sz * .1368), q, md], 1, [.6, .85, 1.1, .88]); k.face(j % 3 ? 7904325 : 5401906, [md, q, ed], 1, [.94, 1.07, 1.2]); }
 }
}
export { HOME_COUNT, HOME_PITCH, HOME_START, HOME_STEPS, addCornerGreen, flowerpot as addPots, addTerraces, terracePad };
