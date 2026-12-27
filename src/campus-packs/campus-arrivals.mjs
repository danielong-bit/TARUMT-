import { citcInset } from "../citc-setback.mjs";
import { arrivalFinishes, arrivalKit, labelRect } from "./arrival-kit.mjs";
import { buildCITC } from "./arrival-citc.mjs";
import { PI, S2, mid, geoCache, putAll } from "./pack-util.mjs";
const ARRIVAL_ZONES = [
 { id: "arrival-block-a", displayName: "Block A \xB7 Tan Sri Khaw Kai Boh", status: "photo-exterior", bounds: [-134.1, 39.9, -100.6, 56.99] },
 { id: "arrival-ttss", displayName: "Bangunan Tun Tan Siew Sin", status: "photo-exterior", bounds: [-163.1, 63.8, -136.5, 91.08] },
 { id: "arrival-citc", displayName: "Cyber Centre \xB7 Fort Margherita Cafe (FM Cafe)", status: "photo-exterior", bounds: [-145.1, 106.5, -87.3, 139.78] }
], ARRIVAL_ANCHORS = [
 { point: [380, 756], angle: 0, w: 32, d: 12 }, { point: [282, 849], angle: .955, w: 22, d: 19 }, { point: [362, 986], angle: PI * .5, w: 44, d: 34 }
], fallbackMap = (u, v) => [(u - 725) * .34, (v - 625) * .34];
function buildKKB(k) {
 const { box, solid, block, face, surface, part, pillar, beam, doors, label, tiles, hedge, pot, vine, inLayer, lite } = k, U = -9.95, gb = .15, W = 0xe1dfd0;
 const acs = (u, y, v, n, st, s = 1) => {
  for (let i = 0; i < n; i++) {
   if ((i + 2) % 6 === 0) continue; const x = u + i * st;
   box(x, y, v, .595, .382, .323, i % 4 === 1 ? 0x9a9f9d : 0xd0cec0); box(x, y - .21, v, .632, .039, .355, 0x5e6463); box(x + .177, y + .032, v + .165 * s, .084, .032, .009, 0x49738a);
   if (!(lite && i % 2)) { part("pole", x - .09, y, v + .17 * s, .257, .01, .257, 0x4b5655, 0, "wall", PI / 2); if (!lite) { for (let j = -2; j <= 2; j++) box(x - .09, y + j * .041, v + .18 * s, .245, .011, .01, 0xc2c2b6); beam([x + .25, y - .15, v], [x + .38, y - .28, v - .12 * s], .028, 0x828078); } }
  }
 };
 solid(0, 1.68, -1.2, 31.42, 3.36, 6.25, 0x8d8478, "Block A back");
 for (const [l, r2] of [[-15.71, -13.78], [-6.12, 15.71]]) {
  const x = mid(l, r2), w = r2 - l, cnt = Math.max(1, Math.floor(w / 1.38));
  solid(x, 1.68, 2.64, w, 3.36, 1.44, 0xe1ddce, "Block A flank"); box(x, .42, 3.388, w, .69, .065, 0x816d5b); face("brick", x, .42, 3.432, w, .664, 0xc69473, 0, [0, 0, w / .99, .66]);
  for (let j = 0; j < cnt; j++) {
   const z = l + w * (j + .5) / cnt; box(z, 2.27, 3.415, w / cnt - .083, .52, .095, 0x485454);
   for (let i = -1; i <= 1; i++) box(z, 2.27 + i * .123, 3.475, w / cnt - .082, .038, .044, 0xb5afa0);
   inLayer("close", () => { const n = lite ? 4 : 10; for (let a = 1; a < n; a++) box(z + w / cnt * (a / n - .5), 2.27, 3.473, .026, .528, .036, 0xb6b5a9); });
   j % 3 === 2 && box(z + .38, 1.77, 3.476, .081, 2.99, .081, 0xbdbbaa);
  }
 }
 box(0, 6.32, -.38, 31.46, 6.02, 7.96, W);
 for (const sg of S2) {
  const fr = sg === 1, v = fr ? 3.626 : -4.386, yaw = fr ? 0 : PI;
  box(0, 4.04, v, 31.49, 1.41, .14, 0x9b6251); face("brick", 0, 4.015, v + .078 * sg, 31.48, 1.32, 0xc47e5d, yaw, [0, 0, 27, 1.4]);
  for (const y of [3.37, 4.25, 4.68, 6.17]) box(0, y, v + sg * .104, 31.52, .088, .196, W);
  for (let i = 0; i < 16; i++) {
   const x = -14.66 + i * 1.95;
   for (const [y, h] of [[5.405, 1.31], [7.84, 1.51]]) {
    box(x, y, v + .098 * sg, 1.815, h, .107, (i * 3 + Math.round(y)) % 5 < 2 ? 0x71817c : 0x394e52, 0, "glass");
    for (let j = lite && !fr ? 0 : -1; j <= (lite && !fr ? 0 : 1); j++) box(x + j * .458, y, v + .17 * sg, .032, h, .048, 0x78807b);
    box(x, y - h * .5, v + sg * .182, 1.928, .051, .178, 0xcad0c7);
   }
   i % 4 === 0 && (!lite || fr) && box(x - .923, 4.63, v + .129 * sg, .079, 2.55, .094, W);
  }
  for (const y of [6.66, 9.006]) box(0, y, v + .295 * sg, 31.54, y > 7 ? .75 : .945, .655, 0x979a9b);
  for (let i = 0; i <= 16; i++) box(-15.63 + i * 1.95, 7.69, v + .455 * sg, .087, 2.54, .85, 0xb9b9af);
  if (fr) {
   box(0, 3.34, v + .356, 31.5, .216, .803, 0x8e8981);
   inLayer("close", () => { acs(-5.1, 7.39, v + .39, 12, 1.825); acs(-4.03, 3.696, v + .423, 10, 1.99); acs(-14.83, 7.39, v + .39, 2, 1.39); for (let j = -6; j <= 4; j++) box(.48 + j * 2.19, 5.31, v + .184, .112, 1.073, .021, 0xb3b29f); for (let i = 0; i <= 4; i++) box(0, 3.071 + i * .049, v + .28, 31.53, .023, .618, 0x777778, 0, "wall", -.12); });
  }
 }
 for (const sd of S2) {
  const v = sd < 0 ? -4.68 : 4.39, x = sd * 15.758;
  surface("brick", [[-15.93, 9.375, v], [15.93, 9.375, v], [12.87, 11.055, gb], [-12.87, 11.055, gb]], 0x796054, [0, 0, 14, 1.59]);
  surface("paired", [[sd * 15.93, 9.375, -4.68], [sd * 15.93, 9.375, 4.39], [sd * 12.87, 11.055, gb]], 0x68564b); box(0, 9.348, v, 31.91, .097, .087, 0x67564b);
  for (const s of S2) beam([s * 15.95, 9.42, v], [s * 12.87, 11.09, gb], .098, 0x795c4e);
  inLayer("close", () => { for (let j = 1; j <= 11; j++) { const t = j / 12; box(0, 9.401 + t * 1.68, v + (gb - v) * t, (15.875 - 3.02 * t) * 2, .045, .071, 0x846f60); } });
  face("brick", x, 4.62, -.28, 8.01, 9.24, 0xb8795b, sd * PI / 2, [0, 0, 7.8, 10]);
  for (const h of [3.41, 6.58, 9.28]) box(x, h, -.28, .18, .206, 8.25, 0xb5afa0);
  for (const h of [2.19, 5.63, 7.97]) { box(x + sd * .069, h, -.38, .093, 1.11, 4.98, 0x374a50, 0, "glass"); for (let j = -3; j <= 3; j++) box(x + sd * .14, h, -.38 + j * .74, .065, 1.14, .042, 0x929a96); box(x + sd * .11, h + .65, -.38, .285, .095, 5.24, 0xb7b4a7); }
 }
 label("kkbRoof", -.89, 9.711, 4.236, 15.02, .665); for (let i = 0; i < 10; i++) box(-8.03 + i * 1.595, 9.441, 4.165, .035, .26, .049, 0x788889);
 putAll(box, [[0, 11.066, gb, 25.8, .13, .135, 0x625148], [U, 8.351, 3.708, 1.979, 9.52, 2.18, 0xb77558], [U, 13.149, 3.71, 2.052, .146, 2.22, 0x81433b], [U, 3.765, 4.13, 8, 1.037, 3.36, 0xaba89f], [U, 4.291, 4.136, 8.082, .039, 3.399, 0xc6c4be], [U, .133, 2.395, 4.023, .039, .42, 0x655d52], [U, 3.242, 4.398, 7.95, .111, 2.78, 0x747268]]);
 face("brick", U, 8.351, 4.809, 1.98, 9.524, 0xc28061, 0, [0, 0, 1.7, 9.5]);
 for (const s of S2) face("brick", U + s * 1.002, 8.77, 3.708, 2.178, 8.68, 0xb36d51, s * PI * .5, [0, 0, 1.74, 8.77]), box(U + 2.12 * s, .115, 2.447, .08, .022, .58, 0x857c70), pillar(U + s * 3.295, 4.79, .42, .5, 3.24, 0xa46a51, "portico brick pier"), face("brick", U + s * 3.295, 1.68, 5.049, .42, 3.03, 0xc47e5d, 0, [0, 0, .36, 3.3]), pot(U + s * 2.65, 3.21, .806);
 putAll(label, [["crest", U, 12.09, 4.846, 1.06, 1.23], ["tower", U, 9.068, 4.846, .95, 4.21], ["age", U, 6.39, 4.847, 1.45, .35], ["kkb", U, 3.96, 5.834, 7.12, .348], ["kkbZh", U, 3.535, 5.834, 3.637, .322]]);
 tiles(U, 3.813, 7.71, 3.765, 12, 6, [0xb6a789, 0xb8a98b, 0xae9b81], 0x766755, .093); doors(U, 2.015, 5.88, 2.69, 8, 0x35454b, 0x8a8e87); block(U, 2.066, 5.9, .26, "KKB closed entrance");
 for (let i = -1; i <= 1; i++) beam([U + 2.55 * i, 4.186, 5.54], [U + 2.55 * i, 7.74, 5.54], .036, W, "pole", "metal"), part("bud", U + 2.55 * i, 7.755, 5.54, .079, .079, .079, 0xd4b873);
 for (const p of [-2.55, -1.33, 0, 1.3, 2.54]) box(U + p, 3.16, 4.417, .024, .027, 2.68, 0x4e5350);
 // wave canopy
 const st = lite ? 16 : 24, pos = (i, x = 0, dy = 0) => { const t = i / st, ar = Math.max(0, (t - .142) / .858); return [U + x, 3.048 + .161 * t + 1.463 * Math.sin(PI * ar) ** 1.36 + dy, 5.07 + 6.91 * t]; };
 for (let j = 0; j < st; j++) {
  for (const s of S2) { const a = 1.22 * s; surface("skylight", [pos(j, a), pos(j), pos(j + 1), pos(j + 1, a)], 0xdabe81); beam(pos(j, a), pos(j + 1, a), .073, 0xe2e2d6, "box"); beam(pos(j, a, -.13), pos(j + 1, a, -.13), .036, 0xc3c3b2, "box"); j % 2 === 0 && beam(pos(j, a, -.15), pos(j, a), .033, W, "box"); }
  beam(pos(j), pos(j + 1), .044, W, "box"); j % 2 === 0 && beam(pos(j, -1.23, -.06), pos(j, 1.23, -.06), .044, W, "box"); !lite && j % 2 === 0 && beam(pos(j, -1.17, .009), pos(j, 1.17, .009), .015, 0xb5ad92, "box");
 }
 for (const s of S2) for (const [i, v, ld] of [[0, 5.01, 1], [st, 11.98, -1]]) { const x = U + s * 1.09; box(x, .17, v, .174, .19, .17, 0x988f80); block(x, v, .165, .165, "wave canopy footing"); beam([x, .18, v], pos(i, 1.21 * s, -.095), .074, W); box(x, .214, v, .157, .051, .153, 0x888b85, 0, "metal"); beam([x, 2.135, v], pos(i + ld * Math.floor(st * .14), s * 1.21, -.11), .059, 0xd5d4c7); }
 inLayer("after", () => { for (let j = 1; j < st - 1; j += 5) beam(pos(j, -1.26, -.06), pos(j, -1.26, -.26), .021, 0x7e4a36); });
 hedge(-2.13, 4.47, 6.55, 1.17, .566); hedge(8.19, 4.51, 10.88, 1.2, .53);
 for (const [x, s, tl] of [[-4.28, .78, .11], [-2.541, 1.074, .15], [-.612, .869, -.21], [4.117, 1.12, -.14], [6.55, .68, .13], [10.473, 1.097, .34], [12.416, .803, .142]]) {
  beam([x, .19, 4.473], [x + tl, 2.682 * s, 4.603], .138, 0x625342, "pole");
  for (let i = 0; i < 6; i += lite ? 2 : 1) { const t = i / 5, u = x + s * .481 * Math.cos(i * 3.3) * (1 - .61 * t) + tl * t, d = (1.41 - .66 * t) * s, h = (1.53 + .307 * i) * s + .369, v = 4.473 + .194 * Math.sin(i * 5.07); beam([x + .089, h * .631, 4.473], [u, h, v], .068, 0x5c4b3b); k.flankBush(u, h, v, d, (lite ? 1.46 : 1.13) * s, Math.min(1.097, d), [0x4e703a, 0x506e38, 0x588237, 0x619044, 0x597f43, 0x739248][i], i * 1.417 + tl); }
 }
 inLayer("now", () => { for (let i = -2; i <= 2; i++) box(U + i * 1.245, 3.175, 4.456, .47, .036, .092, 0xffffde, 0, "lamp"); });
 for (const r of [[-13.37, 4.35, 5.91, 1.49], [U + 2.91, 4.33, 5.91, .91], [4.6, 6.84, 4.36, 2.25], [6.206, 6.83, 4.36, 1.54], [8.126, 9.41, 4.39, 1.73], [12.08, 3.081, 4.38, 2.051]]) vine(...r);
 return k.finish();
}
function buildTTSS(k) {
 const { box, solid, block, surface, beam, pillar, tiles, top, doors, label, hedge, pot, part, inLayer, rail, vine, lite } = k;
 const iron = 0x3b4646, R = 22.85, LV = 2.44, GR = 3.64, UP = GR + 5 * LV, sw = (u, t = 0) => [(R + t) * Math.sin(u / R), 6.63 - R + (R + t) * Math.cos(u / R)], ep = (u, y, d) => { const [x, z] = sw(u, d); return [x, y, z]; };
 solid(-.196, 1.753, -2.215, 19.74, 3.506, 8.877, 0xc3beb0, "TTSS administrative core"); solid(-9.837, 8.731, -1.376, 1.425, 17.456, 6.842, 0x3f4852, "TTSS side bay");
 solid(-9.638, 1.61, 3.765, 1.299, 3.219, 3.191, 0x716f69, "west return"); solid(9.116, 1.61, 3.765, 1.148, 3.219, 3.191, 0xc5c0b1, "east return");
 putAll(box, [[-.149, 10.083, -1.565, 19.713, 13.851, 10.143, 0xaaa89f], [-3.381, 17.491, -1.359, 8.02, 1.042, 6.716, 0xd8d4c9], [-3.371, 18.092, -1.361, 7.829, .171, 6.503, 0xc9c4b5]]);
 for (const s of S2) { box(s * 8.015, 9.016, -6.789, 2.223, 14.994, .399, 0x827f77); block(s * 8.015, -6.812, 2.245, .391, "rear bay"); for (const v of [-4.806, -.339]) box(s * 9.938, 9.755, v, .133, 12.684, .176, 0xddd5c5); }
 for (let j = 0; j < 5; j++) { const y = GR + 1.186 + j * LV; box(0, y, -6.708, 13.33, 1.071, .161, 0x507077, 0, "glass"); box(0, y - .632, -6.838, 13.57, .121, .381, 0xc1bcb1); for (let i = -6; i <= 6; i += lite ? 2 : 1) box(i * 1.056, y, -6.822, .046, 1.069, .047, 0x83918b); box(9.797, y, -2.094, .304, 1.159, 6.469, 0x57737a, 0, "glass"); box(9.979, y - .659, -2.094, .095, .098, 6.592, 0xb7b6ab); }
 const band = (u, v, lo, hi, out, col, inn = null, st = "wall") => {
  const n2 = Math.max(1, Math.ceil((v - u) / (lite ? 1.33 : .865)));
  for (let j = 0; j < n2; j++) {
   const l = u + (v - u) * j / n2, r = u + (v - u) * (j + 1) / n2, A = (Y, D = out) => ep(l, Y, D), B = (Y, D = out) => ep(r, Y, D);
   surface(st, [A(lo), B(lo), B(hi), A(hi)], col, [.36 * j, 0, .36, 1], [.969, .969, .92, .92]);
   if (inn !== null) { surface("paired", [A(lo), A(lo, inn), B(lo, inn), B(lo)], col, [0, 0, 1, 1], [.65, .41, .41, .65]); surface("paired", [A(hi), B(hi), B(hi, inn), A(hi, inn)], col); !j && surface("paired", [A(lo), A(hi), A(hi, inn), A(lo, inn)], col); j === n2 - 1 && surface("paired", [B(hi), B(lo), B(lo, inn), B(hi, inn)], col); }
  }
 };
 const a = -9.27, b = 7.56; band(a, b, GR - .26, UP + .33, 0, 0xfbfaf6, -3.95);
 for (let row = 0; row < 5; row++) {
  const y = GR + LV * row;
  for (const [l, r, bt, tp, n2] of [[-9.18, -3.72, .935, 1.502, 8], [-3.71, 1.28, .496, 1.941, 7], [1.55, 6.04, .485, 1.941, 7], [6.035, 7.54, 1.006, 1.941, 2]]) {
   const lo = y + bt, hi = y + tp;
   for (let i = 0; i < n2; i++) { const u2 = l + (r - l) * i / n2; band(u2, l + (r - l) * (i + 1) / n2, lo, hi, .034, (i + row * 2) % 7 === 0 ? 0x648582 : row ? 0x779997 : 0x426769, null, "glass"); const [x3, z3] = sw(u2, .077); box(x3, mid(lo, hi), z3, .025, hi - lo, .057, 0x435453, u2 / R); }
   band(l, r, hi, hi + .046, .064, 0x6b7574, -.002); band(l, r, lo - .052, lo, .067, 0x66716d, -.002);
  }
  for (const o of [.953, 1.646]) band(a, b, y + o, y + o + .066, .394, iron, .015);
  for (let j = 0; j <= 24; j += lite ? 2 : 1) { const u2 = a + (b - a) * j / 24, [x3, z3] = sw(u2, .215); for (const o of [.94, 1.623]) box(x3, y + o - .047, z3, .028, .064, .347, 0x364343, u2 / R); }
  const [x2, z2] = sw(6.837, .071); label("ttss" + (4 - row), x2, y + .551, z2, .803, .716, 6.837 / R);
 }
 band(a, b, UP + .31, UP + 1.412, .045, 0x384049, -3.95); for (let j = 0; j < 10; j++) band(a, b, UP + .391 + j * .097, UP + .405 + j * .097, .084, 0x4c5661);
 band(a - .23, b + .17, UP + 1.392, UP + 1.593, .677, 0x938f85, -3.9); band(a, b, GR - .432, GR - .234, .5, 0x87847d, -3.8);
 for (let j = 0; j < 18; j++) {
  const u = -7.3 + 13.19 * j / 18, v = -7.3 + 13.19 * (j + 1) / 18, ht = UP + 1.59;
  surface("text", [ep(u, ht, .357), ep(v, ht, .357), ep(v, ht + .807, .357), ep(u, ht + .807, .357)], 0xffffff, labelRect("ttss", j / 18, (j + 1) / 18));
  if (!(j % 2)) { const [x2, z2] = sw(u, .237); box(x2, ht + .132, z2, .041, .294, .045, 0x626665); beam([x2, ht + .24, z2], [x2, ht - .113, z2 - .508], .027, 0x716d63); }
 }
 for (const s of S2) { const x2 = s < 0 ? -9.616 : 8.748, z2 = s < 0 ? 3.472 : 3.457, w = s < 0 ? 1.33 : 2.911; box(x2, 10.213, z2, w, 13.987, 4.04, s < 0 ? 0x3f4852 : 0x496668); box(x2, 17.315, z2, w + .205, .227, 4.79, 0x938d84); }
 for (let i = 0; i < 6; i++) for (let j = 0; j < 15; j++) { const x2 = 7.515 + (i + .5) * .454, y = 3.684 + (j + .5) * .898; box(x2, y, 5.54, .429, .869, .054, [0x60817f, 0x799896, 0x779391][(j + i % 2) % 3], 0, "glass"); !i && box(8.943, y - .443, 5.573, 2.783, .031, .069, 0x687a77); !j && box(x2 - .228, 10.42, 5.582, .029, 13.52, .088, 0x76847f); }
 for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const z2 = 5.16 - i * .799, y = 5.001 + j * 2.68; box(10.246, y, z2, .043, 2.61, .776, j % 2 ? 0x668b8d : 0x577876, 0, "glass"); box(10.289, y, z2 + .392, .077, 2.68, .036, 0x687e7b); !i && box(10.283, y - 1.303, 3.977, .077, .051, 3.245, 0x80918b); }
 const [fx, fz] = sw(b, .128); box(fx, 8.713, fz - .258, .571, 17.355, 1.325, 0xf0713d, b / R); block(fx, fz - .258, .571, 1.325, "orange facade fin", b / R); box(fx + .211, 8.732, fz + .349, .067, 17.069, .085, 0xf58b4d, b / R);
 for (const y of [5.18, 7.613, 10.074, 12.476, 15.084]) box(-9.64, y, 5.519, 1.264, .538, .086, 0x455955, 0, "glass"), box(-10.589, y, -1.491, .086, .585, 4.415, 0x314e54, 0, "glass");
 // entry
 const bs = 2.321, raised = k.a.highRelief && typeof k.a.support == "function";
 if (raised) inLayer("shell", () => {
  box(0, 2.073, bs, 5.788, 1.81, .106, 0x253b43);
  for (let i = 0; i < 6; i++) { const u = -2.894 + (i + .5) * .9647; box(u, 2.073, bs + .065, .918, 1.705, .032, 0x465554, 0, "glass"); box(u - .482, 2.073, bs + .097, .041, 1.81, .064, 0xaeb6ae, 0, "metal"); (i === 2 || i === 3) && box(u, 2.025, bs + .128, .03, .32, .048, 0xadbbb4, 0, "metal"); }
  for (const h of [1.204, 2.733, 2.96]) box(0, h, bs + .092, 5.788, .059, .067, 0xb4bcb0, 0, "metal");
  box(0, 2.925, bs + .132, 5.62, .36, .044, 0xe1e1d7); label("ttssDoor", 0, 2.925, bs + .165, 2.62, .32);
 }); else doors(0, bs, 5.788, 2.54, 6, 0x374d50, 0xb1bcb2), label("ttssDoor", 0, 2.884, bs + .14, 3.806, .481);
 block(0, bs + .082, 5.879, .257, "TTSS closed doors");
 for (const s of S2) {
  pillar(s * 3.622, 5.578, .431, .491, 3.272, 0x4b5152, "TTSS canopy pier"); pillar(s * 6.669, 3.739, .367, .422, 3.429, 0xaaa694); pot(s * 3.149, 2.869, .786); box(s * 5.028, 1.542, bs + .015, 3.061, 2.085, .127, 0x314d4f, 0, "glass");
  if (s > 0) label("plaque", s * 5.028, 1.6, bs + .135, 2.96, 1.18); else for (let j = 0; j < 4; j++) box(-6.174 + j * .764, 1.54, bs + .098, .027, 2.123, .029, 0x485759);
  hedge(s * 6.776, 6.598, 4.72, .727, .524); box(s * 6.776, .319, 6.932, 4.77, .476, .216, 0xb9b8a8); raised || rail(s * 2.958, 3.489, s * 2.958, 5.648, .982, 2, 0xb1b1a5);
  for (let j = 0; !raised && j < 5; j++) { const h = .123 + j * .033; box(s * 2.324, h * .5, 7.21 - j * .247, 1.395, h, .264, 0x9b978c); }
 }
 tiles(0, 4.232, 16.68, 3.981, 22, 6, [0xc6b69c, 0xc9bca3, 0xbbaf99], 0x9a8d7c, .085); raised || tiles(0, 7.173, 3.22, 2.145, 6, 4, [0xaca89a, 0xb2ac9e, 0xbcb7a7], 0x928776, .096); top(0, 10.293, 3.537, 4.129, 0xaaa694, .071);
 for (let j = 0; !raised && j < 5; j++) top(0, 7.338 - j * .247, 3.166, .038, 0x706c66, .111), top(0, 7.305 - j * .247, 3.166, .023, 0xd2cbb4, .109);
 for (let i = -2; i <= 2; i++) top(i * .603, 10.29, .016, 4.137, 0x928f85, .076);
 for (let j = 0; j < 5; j++) top(0, 8.664 + j * .804, 3.514, .013, 0x827f77, .076);
 for (let i = -6; i <= 6; i++) { const x = i * 1.15, dp = sw(x)[1] - 2.28; box(x, 3.229, 2.3 + dp * .5, .077, .143, dp, 0x898376); box(x, 3.138, 2.61 + dp * .41, .065, .048, dp * .68, 0x8a493b); i % 2 || inLayer("now", () => box(x, 3.105, 3.984, .108, .025, 1.401, 0xfff4cb, 0, "lamp")); }
 const rill = raised ? -3.371 : -2.538; box(rill, .124, 9.668, .976, .151, 3.802, 0x303432); block(rill, 9.668, .976, 3.802, "garden water trough"); box(rill, .21, 9.668, .779, .018, 3.59, 0x4e777a, 0, "glass");
 for (let i = 0; i < 7; i++) { const z = 8.174 + i * .48; part("pole", rill, .232, z, .08, .062, .08, 0x6f817f, 0, "metal"); inLayer("now", () => { const h = .18 + Math.sin(i * .71) * .061; beam([rill, .242, z], [rill, .249 + h, z], .021, 0xbeebeb); for (let j = 0; j < 4; j++) { const a2 = i + j * 1.571; beam([rill, .243 + h, z], [rill + .052 * Math.cos(a2), .202 + h, z + .049 * Math.sin(a2)], .012, 0xb6dcdd); } }); }
 for (const [u, v, s] of [[-6.681, 9.085, .93], [raised ? 3.43 : 2.173, 7.811, .68]]) {
  block(u, v, .213, .218, "rain tree"); beam([u, .06, v], [u + .19 * s, 2.96 * s, v], .174 * s, 0x795f4a); beam([u + .19 * s, 2.96 * s, v], [u + .157, 4.098 * s + .44, v + .07], .113 * s, 0x79644d);
  for (let i = 0; i < 18; i += lite ? 2 : 1) {
   const a2 = i * 2.4, r = (.25 + i * .115) * s, x = u + Math.cos(a2) * r, z = v + Math.sin(a2) * r, y = (5.988 - i * .134) * s + .882 + Math.cos(a2) * .284, jn = [u + (x - u) * .734, (y - .396) * .98, v + (z - v) * .76], col = [0x66883d, 0x5e7f37, 0x87a44a, 0x59723d][i % 4];
   beam([u + .17 * s, Math.max(2.13, (3.586 - i * .079) * s), v], jn, .071 * s, 0x655543); beam(jn, [x, y, z], .044 * s, 0x706049); k.crown(x, y, z, 2.13 * s, 1.029 * s, 1.717 * s, col, a2, !1);
   inLayer("close", () => { for (let j = 0; j < (lite ? 3 : 5); j++) { const b2 = j * 2.399, dx = x + s * .672 * Math.cos(b2), dz = z + s * .59 * Math.sin(b2), dy = y + Math.cos(j * 1.48) * .219; beam([x, y - .116, z], [dx, dy, dz], .023 * s, 0x695743, "box"); k.face("spray", dx, dy, dz, s * .968, s * .609, col, b2 + a2, [0, 0, 1, 1], [.46, .65, 1.19, 1.18]); } });
  }
 }
 // lawn letters
 const Z = 9.691, A = 0xf71b31, B = 0x00ade8, bar = (x1, y1, x2, y2, w, c) => box(mid(x1, x2), .158 + mid(y1, y2), Z, w, Math.hypot(x2 - x1, y2 - y1) + .021, .162, c, 0, "wall", 0, Math.atan2(x1 - x2, y2 - y1));
 const mkT = (x, c) => { bar(x + .312, .016, x + .312, .95, .154, c); bar(x, .905, x + .624, .905, .139, c); bar(x + .122, .073, x + .502, .073, .127, c); for (const d of [.06, .561]) bar(x + d, .691, x + d, .959, .089, c); };
 mkT(2.41, A); mkT(6.31, B);
 putAll(bar, [[3.112, .049, 3.401, .949, .151, A], [3.736, .049, 3.442, .949, .159, A], [3.268, .42, 3.605, .42, .123, A], [3.899, .047, 3.899, .921, .149, A], [3.899, .895, 4.248, .895, .141, A], [3.899, .503, 4.236, .503, .139, A], [4.23, .905, 4.371, .775, .151, A], [4.371, .79, 4.371, .621, .143, A], [4.371, .632, 4.228, .488, .151, A], [4.197, .476, 4.464, .027, .152, A], [4.657, .205, 4.657, .965, .156, B], [5.168, .205, 5.168, .965, .156, B], [4.8, .075, 5.042, .075, .148, B], [4.657, .232, 4.798, .072, .155, B], [5.168, .232, 5.035, .072, .155, B], [5.418, .012, 5.418, .956, .133, B], [6.115, .012, 6.115, .956, .133, B], [5.445, .943, 5.764, .069, .121, B], [6.088, .943, 5.769, .072, .121, B]]);
 box(4.685, .141, Z, 4.75, .054, .255, 0x777868); for (const x of [7.086, 8.127, 9.161]) box(x, .558, Z - .068, .043, .902, .05, iron); for (const y of [.222, .602, .95]) box(8.108, y, Z - .043, 2.144, .046, .05, 0x676b5e);
 label("motto", 8.103, .636, Z + .027, 2.355, .877); block(5.835, Z, 6.92, .211, "TAR UMT lawn landmark");
 for (const [u, d] of [[-7.941, 2.98], [-7.65, 2.29], [-5.17, 2.11], [2.81, 1.66], [3.21, 1.079], [6.03, 1.67]]) { const [x, z] = sw(u, .51); vine(x, 3.36, z, Math.min(1.265, d)); }
 return k.finish();
}
function installArrivalBlocks(T, a, { map = fallbackMap, lite = a.lite ?? !1 } = {}) {
 const gc = geoCache(T), fin = arrivalFinishes(T, lite), apron = new T.MeshStandardMaterial({ name: "Arrival \xB7 existing verge", color: 0x83856a, map: fin.wall.map, roughness: .94 }), citcFin = { ...fin, skylight: fin.skylight.clone() };
 Object.assign(citcFin.skylight, { name: "CITC \xB7 transmissive laminated panes", side: T.FrontSide, opacity: .37 });
 const built = [buildKKB, buildTTSS, buildCITC].map((build, i) => {
  const { point, angle, w, d } = ARRIVAL_ANCHORS[i], old = map(...point), anchor = i === 2 ? citcInset(...old, a.citcSetback === !0) : old, base = new T.Mesh(gc.plane, apron);
  base.position.set(anchor[0], .029, anchor[1]); base.scale.set(w + 2.4, d + 2.4, 1); base.rotation.x = -PI / 2; base.name = "Arrival \xB7 " + ARRIVAL_ZONES[i].id + " / site plate"; base.receiveShadow = !0; a.scene.add(base);
  const site = build(arrivalKit(T, { ...a, lite }, i === 2 ? citcFin : fin, ARRIVAL_ZONES[i].id, anchor, angle, 1911167182 + i * 4096));
  return site.stats.draws++, site.stats.triangles += 2, site.stats.levels.shell += 2, site;
 }), site = built[2], zones = ARRIVAL_ZONES.map((z, i) => i === 2 && a.citcSetback ? { ...z, bounds: [...citcInset(...z.bounds.slice(0, 2)), ...citcInset(...z.bounds.slice(2))] } : z);
 return { zones: site.citc ? [...zones, { id: "citc-study", displayName: "Cyber Centre \xB7 Atrium & computer labs", status: "photo-interior", referencePeriod: "archived academic tour (2021); illustrative circulation", bounds: [...site.world(14.92, -19.94), ...site.world(-14.25, 18.19)] }] : zones, built };
}
export { ARRIVAL_ANCHORS, ARRIVAL_ZONES, installArrivalBlocks };
