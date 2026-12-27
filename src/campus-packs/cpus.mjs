import { workshop, sides, tau } from "../teaching-courts/bay-kit.mjs";
import { sequence } from "../teaching-courts/surfaces.mjs";
import { PI, mid, putAll } from "./pack-util.mjs";
const CPUS_ANCHOR = Object.freeze([262, 727.5]), grid = [-14.28, -9.52, -4.76, 0, 4.76, 9.52, 14.28], pitch = 3.18, tint = ["#515c5c", "#4d5b5a", "#49595d", "#455051", "#5c6159"], cast = "#dad8ce", alum = "#bbbcb5", fallbackMap = (u, v) => [(u - 725) * .34, (v - 625) * .34];
const pt = (x, y, z, r, t) => [x + r * Math.cos(t), y, z + r * Math.sin(t)];
const makeTuft = (lite, broad = !1) => ({ face }) => {
 const r = sequence(broad ? 4021 : 98211), n = lite ? 12 : 18, gr = broad ? ["#5a7e40", "#446538", "#4e7341"] : ["#9abc49", "#7eaa43", "#c4d466", "#81aa3e"];
 for (let j = 0; j < n; j++) {
  const a = j * 2.39996, t = .16 + r() * .323, h = (.93 - t) * (.78 + r() * .32), w = broad ? .083 : .031, h0 = pt(0, .01, 0, .031, a), p0 = pt(0, h * .86, 0, t * .43, a), l = pt(...p0, w, a + PI * .5), rr = pt(...p0, w, a - PI * .5), m = pt(0, h * .966, 0, t * .43, a), tip = pt(0, h * (1.22 - t * 1.64), 0, t * 1.42, a), c = gr[j % gr.length];
  face([h0, l, m], c, "leaf", "scene", [.29, .95, 1.12]); face([h0, m, rr], c, "leaf", "scene", [.28, .92, .62]); face([l, tip, m], c, "leaf", "scene", [.94, 1.31, 1.13]); face([m, tip, rr], c, "leaf", "scene", [.94, 1.21, .68]);
  if (!lite && !broad && j % 3) { const lr = pt(...l, .008, a + PI * .5); face([h0, lr, l], "#d0d38a", "leaf", "scene", [.47, 1.03, .85]); face([l, lr, tip], "#c9d779", "leaf"); }
 }
};
const makeCrown = (lite, fl) => ({ face }) => {
 const r = sequence(fl ? 839 : 370);
 for (let i = 0; i < (lite ? 7 : 10); i++) {
  const a = i * 2.401, len = .165 + r() * .191, tip = pt(0, .042 + r() * .12, 0, len, a), m = pt(0, .064, 0, len * .635, a), l = pt(...m, .054, a + 1.571), rr = pt(...m, .054, a - 1.571);
  face([[0, 0, 0], l, tip], "#729441", "leaf", "scene", [.43, .87, 1.31]); face([[0, 0, 0], tip, rr], "#7d9948", "leaf", "scene", [.41, 1.16, .88]);
  if (!fl || i % 2) continue;
  const bud = pt(0, .126 + r() * .031, 0, .058, a);
  for (let j = 0; j < 4; j++) { const aa = j * tau / 4 + .24; face([[bud[0], bud[1] - .017, bud[2]], pt(...bud, .033, aa), pt(...bud, .033, aa + 1.13)], j % 2 ? "#ca425b" : "#ea8f90", "leaf", "scene", [.59, 1.12, 1.18]); }
 }
};
function frangipani(k, x, z, sc, turn, fl) {
 const r = sequence(45857 + Math.round(100 * x)), fork = [x + .11, .935 * sc, z + .03];
 k.block(x + .048, z, .164, .156); k.contact(x, z, .81, .57, .074); k.beam([x, .05, z], fork, .077 * sc, "#60554a", "stone");
 for (let n = 0; n < 3; n++) {
  const a = turn + n * 2.094, m = pt(...fork, (n === 2 ? .25 : .33) * sc, a + .18 * r()); m[1] = fork[1] + (.475 + n * .092) * sc; k.beam(fork, m, .054 * sc, "#827660", "stone");
  for (const s of sides) {
   const tip = pt(...m, (.254 + r() * .19) * sc, a + s * .487); tip[1] = m[1] + (.294 + r() * .428) * sc; k.beam(m, tip, .037 * sc, "#928375", "stone");
   for (const s2 of sides) { const p = pt(...tip, .177 * sc, a + (.83 + .231 * r()) * s2); p[1] += (s2 < 0 ? .082 : .204) * sc; k.beam(tip, p, .019 * sc, "#89745e", "stone"); const bl = fl && s2 > 0 && n !== 2; k.repeated(bl ? "H pink frangipani" : "H green frangipani", makeCrown(k.lite, bl), ...p, a, .91 * sc); }
  }
 }
}
function rock(k, x, z, rx, rz, h, ang, r, y = .044) {
 const p = [], q = [], c = ["#78766a", "#838276", "#827d72", "#6b6961", "#928975"][Math.floor(r() * 5)];
 for (let j = 0; j < 7; j++) { const t = j * tau / 7 + ang, dx = Math.sin(t) * rx * (.865 + r() * .178), dz = Math.cos(t) * rz * (.856 + r() * .203); p.push([x + dx, y, z + dz]); q.push([x + dx * .81, y + h * (.7 + .255 * r()), z + dz * .8]); }
 for (let j = 0; j < 7; j++) { const n = (j + 1) % 7; k.face([p[j], p[n], q[n], q[j]], c, "stone", "scene", [.38, .39, .83, .96]); k.face([q[j], q[n], [x + rx * .14, y + h, z]], c, "stone", "scene", [.92, .84, 1.17]); }
}
function plantCourt(k) {
 const r = sequence(6008), pr = sequence(9912);
 k.plane("U", 0, .053, 0, 30.25, 4.69, "#82934e", "stone", "scene", [.63, .83, 1.04, .68]);
 for (const x of [-.153, .781, 1.68]) k.box(x, .061, .03, .815, .061, .799, "#a29b80", "stone", "scene", .033 * (r() - .5));
 for (const z of [-1.102, 1.118]) k.box(.744, .061, z, .797, .061, .906, "#a79c86", "stone");
 // pool
 k.block(-5.27, -.32, 5.41, 2.67); k.contact(-5.27, -.32, 6.45, 3.31, .067);
 k.plane("U", -5.27, .098, -.32, 4.37, 1.75, "#303f39", "metal", "scene", [.85, .46, .64, 1.06]); k.plane("U", -5.27, .107, -.32, 4.31, 1.728, "#7a9785", "glass");
 for (let i = 0; i < 18; i++) { const t = (i + .11) * tau / 18; rock(k, -5.27 + 2.17 * Math.cos(t), -.32 + .901 * Math.sin(t), .444 + pr() * .31, .324 + pr() * .245, .18 + pr() * .25, t, pr); }
 for (let j = 0; j < 3; j++) rock(k, -7.25 - j * .152, -.454 - j * .055, 1.1 - j * .15, .929 - j * .08, .614 - j * .047, j * .84, pr, .075 + j * .444);
 for (const s of sides) rock(k, -7.57, .673 * s - .198, .507, .452, .718, 2.81 * s, pr), rock(k, -7.28, .708 * s - .19, .437, .266, .457, 1.56 * s, pr, .562);
 for (let j = 0; j < 3; j++) { const z0 = -.56 + (j - 1) * .083, ps = [[-6.869, 1.201, z0], [-6.514, .944, z0 + .008], [-6.472, .57, z0 - .018], [-6.213, .416, z0 + .011], [-6.208, .124, z0 + .008]]; for (let i = 1; i < ps.length; i++) k.beam(ps[i - 1], ps[i], j === 1 ? .027 : .014, "#a6b5a0", "glass", "present"); }
 for (let j = 0; j < (k.lite ? 2 : 4); j++) for (let i = 0; i < 12; i++) if (i % 3 !== j % 7) { const a = i * tau / 12, rd = .145 + j * .093; k.beam(pt(-6.37, .113, -.442, rd, a), pt(-6.37, .113, -.442, rd, a + .483), .011, "#758273", "metal"); }
 const tuft = makeTuft(k.lite, !1), broad = makeTuft(k.lite, !0);
 for (const [x, z, n, sp, h] of [[-5.2, -1.531, 11, 5.19, 1.162], [-5.177, 1.07, 10, 4.84, 1.15], [-2.43, -.258, 4, .329, .725], [4.067, -.87, 8, 2.713, 1.21], [5.627, .141, 7, 2.854, .951], [7.635, -.819, 5, 1.78, 1.26], [-7.935, .269, 4, .68, 1.46]]) {
  k.contact(x, z, sp + 1.2, 1.473, .068);
  for (let j = 0; j < n; j++) { const lf = j % 4 === 1; k.repeated(lf ? "H dark lily" : "H variegated grass", lf ? broad : tuft, x + (j / (n - 1) - .5) * sp, .062, z + (r() - .5) * .33, r() * tau, h * (.842 + r() * .348)); }
 }
 for (const [x, z, q] of [[-7.28, -.21, .95], [-7.38, .12, 1.12], [-7.67, -1.16, 1.04], [-7.2, .43, .916], [-7.21, -1.06, .847]]) k.repeated("H dark lily", broad, x, q * .875, z, r() * tau, .652 + r() * .22);
 for (let i = 0; i < (k.lite ? 5 : 13); i++) k.repeated("H variegated grass", tuft, -7.5 + i % 5 * 1.083 + r() * .33, .176 + r() * .24, i % 2 ? 1.204 : -1.533, r() * tau, .575 + r() * .283);
 k.block(5.561, -.53, 6.531, 1.92);
 for (const f of [[-1.66, -1.51, 1.13, 1, !0], [2.62, 1.53, 1.036, 2.3, !1], [7.678, -1.24, .875, 4.5, !0]]) frangipani(k, ...f);
 for (const [x, z] of [[3.88, 1.727], [-1.36, 1.719]]) { k.block(x, z, 1.42, .457); k.contact(x, z, 1.99, .751, .073); k.box(x, .474, z, 1.432, .119, .475, "#918d83", "stone"); for (const s of sides) k.box(x + .54 * s, .239, z, .147, .389, .388, "#817a6b", "stone"); }
 for (let i = 0; i < (k.lite ? 49 : 112); i++) { const x = -9.12 + r() * 18.15, z = (i % 2 ? -1 : 1) * (1.845 + r() * .381), a = r() * tau; k.face([pt(x, .064, z, .107, a), pt(x, .082, z, .041, a + 1.571), pt(x, .064, z, .081, a + PI), pt(x, .081, z, .031, a - 1.571)], i % 3 ? "#795335" : "#aa8342", "leaf", "after"); }
}
function wing(k, s) {
 const { box, solid, plane } = k, z0 = 5.4 * s, peak = 10.8, span = 3.36;
 solid(0, 4.806, s * 6.45, 29.16, 9.59, 3.46, "#f4e5cc", "stone"); for (const p of sides) box(p * 14.58, 4.82, s * 6.47, .076, 9.48, 3.52, "#dbcabd", "brick");
 putAll(box, [[0, .042, s * 3.669, 29.23, .118, 2.3, "#afaba2", "stone"], [0, .036, s * 2.403, 29.15, .031, .225, "#2e312a"], [0, .054, s * 2.488, 29.15, .026, .06, "#736e60"], [0, .062, s * 2.28, 29.15, .053, .076, "#a8a599", "stone"], [0, .137, s * 4.68, 29.06, .093, .091, "#aaa398"], [0, 2.585, s * 4.617, 28.72, .036, .047, "#a44532"]]);
 plane("U", 0, .104, s * 3.668, 29.23, 2.285, "#f0f0e9", "tile", "scene", [.72, .71, .88, .86]);
 for (const row of [0, 1, 2]) {
  const y = row * pitch, y0 = y + .113, sd = s === 1 ? "N" : "S", rv = s === 1 ? "S" : "N";
  for (let j = 0; j < 6; j++) {
   const x = mid(grid[j], grid[j + 1]), fr = (u, h, w, d, c, o = .043, k2 = "paint", sh = 1) => plane(sd, u, h, s * (4.72 - o), w, d, c, k2, "scene", sh), out = (u, h, w, d, c, o = .035) => plane(rv, u, h, s * (8.18 + o), w, d, c), dr = (j + row + (s === 1 ? 1 : 0)) % 2 ? 1 : -1, ctr = x - .52 * dr, dx = x + dr * 1.812;
   fr(ctr, y0 + 1.46, 3.65, 1.6, "#716f69", .026);
   for (let p = 0; p < 5; p++) { const u = ctr + (p - 2) * .703; fr(u, y0 + 1.46, .675, 1.49, tint[(row + p + j) % 5], .039, "paint", [1.21, 1.14, .56, .62]); !row && p % 2 === 0 && fr(u, y0 + 2.058, .677, .219, "#657577", .053, "paint", [1, .9, .5, .55]); }
   for (let p = 0; p <= 5; p++) fr(ctr + (p - 2.5) * .703, y0 + 1.46, .042, 1.53, alum, .074);
   for (const h of [.694, 1.91, 2.214]) box(ctr, y0 + h, s * 4.653, 3.59, .046, .04, alum);
   box(ctr, y0 + .673, s * 4.639, 3.66, .065, .126, "#bab8af", "stone");
   fr(dx, y0 + 1.124, 1.028, 2.25, "#857f76", .026); fr(dx, y0 + 1.014, .893, 2.016, "#c6b6a1", .04, "paint", [.77, .78, 1, 1]); fr(dx, y0 + .056, .892, .1, "#7a766e", .047); fr(dx, y0 + 2.121, .897, .162, "#35413f", .05); fr(dx, y0 + 1.89, .184, .076, "#2c3237", .058);
   if (!row) { box(dx - dr * .346, y0 + .902, s * 4.61, .066, .08, .116, "#cfcfc7", "metal"); if (j % 2 === 1) { fr(dx, y0 + 1.392, .38, .42, "#3a3d40", .058); for (let l = 0; l < 5; l++) fr(dx, y0 + 1.523 - l * .056, .26 - l % 2 * .081, .014, "#e3d9bf", .066); } }
   out(x, y0 + 1.876, 4.63, 1.082, "#292f31", .038);
   for (let l = 0; l < 7; l++) out(x + (l - 3) * .637, y0 + 1.868, .582, 1, tint[(j + l) % 5], .052);
   for (let l = 0; l <= 7; l++) out(x + (l - 3.5) * .637, y0 + 1.867, .041, 1.09, "#b7bebb", .073);
   box(x, y0 + 1.314, s * 8.274, 4.7, .066, .246, "#ccc7b8", "stone"); box(x, y0 + 2.436, s * 8.237, 4.7, .053, .12, "#c8c4b5", "stone");
  }
  for (const x of grid) box(x, 2.94 + y, s * 3.59, .144, .2, 2.74, "#dddace", "stone");
  if (row) putAll(box, [[0, y + 2.611, s * 4.617, 28.82, .033, .047, "#a84a38"], [0, y + .006, s * 3.615, 29.19, .218, 2.82, "#dedbd1", "stone"], [0, y + .182, s * 2.457, 29.19, .244, .183, cast, "stone"], [0, y + .719, s * 2.457, 29.19, .646, .183, cast, "stone"], [0, y + 1.044, s * 2.457, 29.2, .044, .197, "#e9e5dd"], [0, y - .026, s * 8.252, 29.13, .134, .331, "#d1d0c2", "stone"]]);
 }
 grid.forEach((x, i) => {
  solid(x, 4.8, s * 2.444, .255, 9.48, .259, cast, "stone"); k.contact(x, s * 2.632, .914, 1.09, .108); box(x, .143, s * 2.444, .262, .129, .278, "#c7c5b9", "stone"); box(x, 4.8, s * 8.214, .125, 9.41, .127, "#c5bfb0", "stone");
  if (i % 2 === 0) { k.ring(x + .047, 4.8, s * 2.256, .061, 9.28, "#d8d3c6", "paint", 7); k.beam([x + .047, .185, s * 2.256], [x + .047, .102, s * 2.078], .108, "#c3bdb0"); for (const h of [.786, 3.844, 7.183, 8.983]) box(x + .047, h, s * 2.258, .144, .043, .148, "#938e83"); }
 });
 for (let i = 0; i < 6; i++) {
  const x = grid[i] + 2.38; i % 2 === 0 && box(x + 2.17, 2.735, s * 4.608, .044, .362, .054, "#a44532"); box(x, 2.698, s * 3.812, 3.42, .071, .163, "#bcb9a8");
  for (const n of [-1, 0, 1]) box(x + n * 1.37, 2.836, s * 3.812, .019, .238, .02, "#675e52"); plane("D", x, 2.655, s * 3.813, 2.98, .095, "#ebe8d1", "glow", "present");
 }
 // roof
 box(0, 9.59, z0, 30.06, .24, 2 * span, cast, "stone"); box(0, peak, z0, 30.18, .135, .14, "#79564e");
 for (const sd of sides) {
  const low = z0 + span * sd, a = [-15.03, 9.71, low], b = [15.03, 9.71, low], c = [15.03, peak, z0], d = [-15.03, peak, z0], ribs = k.lite ? 26 : 50, x = 15.107 * sd, end = [[x, 9.44, z0 + span], [x, 9.44, z0 - span], [x, peak + .046, z0]];
  k.face(sd > 0 ? [a, b, c, d] : [b, a, d, c], "#714942", "paint", "scene", [.8, .79, 1, 1]); box(0, 9.646, low, 30.07, .22, .085, "#a89f90");
  for (let i = 0; i < ribs; i++) { const u = -14.86 + 29.72 * i / (ribs - 1); k.beam([u, 9.728, low], [u, peak + .018, z0], .038, "#875955"); }
  k.face(sd === 1 ? end : [end[1], end[0], end[2]], "#d6d2c7", "stone", "scene", 1, [0, 0, 4.2, 1]);
  for (const t of sides) k.beam([x, 9.726, z0 + span * t], [x, peak + .046, z0], .142, "#d0d0c7", "stone", "scene", .2);
 }
}
function installCpusCourt(T, a, { map = fallbackMap, lite = a.lite ?? !1, recordOccluder } = {}) {
 const kit = workshop(T, { ...a, lite }, { recordOccluder }), origin = map(...CPUS_ANCHOR), k = kit.district("CPUS \xB7 Block H", origin, 20260727), { box, solid, plane } = k;
 for (const s of sides) {
  wing(k, s); const m = s * 10.87, u = m + 1.503 * s, ax = 17.42 * s;
  for (const r of [1, 2, 3]) { const y = pitch * r; box(m, y, 0, 2.89, .211, 4.69, "#d4d1c8", "stone"); if (r < 3) for (const d of sides) box(m + 1.37 * d, y + .707, 0, .121, .61, 4.76, cast, "stone"), box(m + 1.37 * d, y + .164, 0, .131, .278, 4.76, cast, "stone"); }
  solid(m, 4.849, 0, 2.174, 9.58, 1.704, "#daccc3", "brick");
  for (const end of sides) {
   const x = m + 1.12 * end, cnt = k.lite ? 28 : 48; box(x, 4.84, 0, .118, 9.54, 1.624, "#524a40");
   for (const e of sides) box(x + end * .084, 4.836, e * .825, .173, 9.58, .208, "#e5ded1", "stone");
   for (let i = 0; i < cnt; i++) plane(end > 0 ? "E" : "W", x + end * .165, .192 + i * 9.295 / (cnt - 1), 0, 1.488, 9.19 / (cnt * 2), "#a39c8f", "paint", "scene", [.7, .76, 1.21, 1.17]);
  }
  s < 0 && box(m + 1.353, 4.824, 0, .192, 9.534, 1.966, "#ccbfb6", "brick"); box(m, 9.774, 0, 2.883, .206, 4.56, "#d2cabc", "stone"); box(u, 3.78, 0, .092, .645, 2.705, "#303636");
  a.sign?.("BLOCK H  \xB7  CPUS", k.origin[0] + u + .051 * s, 3.78, k.origin[1], 2.61, .583, { yaw: s * PI * .5, background: "#35443e", color: "#fff8df" });
  for (const sg of sides) box((13.49 + sg * .596) * s, .043, 0, 1.14, .071, 5.04, "#bbb7ab", "stone");
  box(ax, .043, -3.22, 2.457, .072, 12.09, "#bdb3a0", "stone"); for (let j = 0; j < 8; j++) plane("U", ax, .082, -8.58 + 1.514 * j, 2.402, 1.458, j % 3 ? "#bdb7ac" : "#c6c1b6", "stone");
  for (const d of sides) box(16.527 * s, .044, d * 3.589, 3.81, .088, 2.176, "#beb7a6", "stone"), plane("U", 16.527 * s, .092, d * 3.589, 3.82, 2.156, "#e2dfd7", "tile"), box(14.7 * s, .097, d * 3.58, .207, .041, 2.216, "#999587", "stone");
 }
 plantCourt(k); k.finish(); const [x, z] = origin;
 return { ...kit.finish(), zones: [{ id: "cpus-court", displayName: "Block H \xB7 CPUS garden", status: "photo-exterior", bounds: [x - 14.65, z - 8.23, x + 14.65, z + 8.23] }] };
}
export { CPUS_ANCHOR, installCpusCourt };
