import { frame, pt } from "./campus-road-geometry.mjs";
import { parkingRow, wheel, PARKED_COACH_LIFT } from "./campus-road-cars.mjs";
import { PI, TAU, S2 } from "./pack-util.mjs";
const black = 3160122, yellow = 15055178, steel = 8424075, ramp = frame([0, 0]);
const f32 = (n) => ((Math.imul(n, 73244475) ^ Math.imul(n + 57, 668265261)) >>> 0) / 4294967296;
function shuttleDetail(w, a, x, z, ang = 0, open = false) {
 const f = frame([x, z], ang), B = (u, v, h, dx, dz, dy, c, m = 2) => w.box(f, u, v, h + PARKED_COACH_LIFT, dx, dz, dy, c, m);
 B(0, -.012, 2.015, 2.312, 8.451, .909, 2041897);
 for (const s of S2) {
  if (open) {
   for (const [lo, hi] of [[-4.28, -3.1], [-2.1, 2.3], [3.3, 4.28]]) B(s * 1.214, (lo + hi) / 2, .658, .05, hi - lo, .456, 0xc1bca9), B(s * 1.244, (lo + hi) / 2, .518, .02, hi - lo, .067, 0x827e76);
   for (const ax of [-2.6, 2.8]) for (let i = 0; i < 12; i++) { const P = (k, r) => { const t = PI * k / 12; return pt(f(s * 1.247, ax + Math.cos(t) * r), .46 + PARKED_COACH_LIFT + Math.sin(t) * r); }; w.face([P(i, .442), P(i + 1, .442), P(i + 1, .492), P(i, .492)], 0xbab3a0, 2); }
  } else B(s * 1.248, 0, .701, .038, 8.56, .289, 4542288);
  B(s * 1.257, 0, .95, .023, 8.58, .146, 9789242); B(s * 1.251, 0, 1.062, .024, 8.56, .025, 6375480);
  for (const dz of [-2.6, 2.8]) wheel(w, f, s * 1.318, dz, .46 + PARKED_COACH_LIFT, .43, s, { bus: true });
  for (const dz of [-2.05, -.69, .67, 2.03, 3.39]) B(s * 1.257, dz, 2.03, .027, .116, .818, black), B(s * 1.267, dz - .316, 1.53, .025, .409, .053, 12961725);
  for (const y of [1.61, 2.419]) B(s * 1.251, -.019, y, .026, 8.398, .049, black), B(0, s * 4.343, y, 2.142, .022, .048, black);
  for (const eg of S2) B(eg * 1.092, s * 4.341, 2.02, .072, .027, .74, black), B(eg * .84, s * 4.355, 1.26, .472, .058, .162, 3225144), B(eg * .84, s * 4.389, 1.27, .324, .012, .106, s > 0 ? 13091748 : 9253667), B(eg * 1.118, s * 4.346, 1.2, .102, .028, .24, 11428402);
  B(0, s * 4.354, .814, 2.34, .115, .212, 4344138); B(0, s * 4.419, .844, .532, .017, .17, 2303014); B(.009, s * 4.432, .847, .398, .013, .05, 9476762); B(0, s * 4.359, 1.254, .87, .065, .34, black);
  for (let j = -2; j <= 2; j++) B(0, s * 4.397, 1.25 + j * .062, .818, .03, .019, 9541257);
  B(0, s * 4.353, 2.265, 1.1, .029, .24, 1779499); const p = f(0, s * 4.372);
  a.sign?.("TAR UMT", p[0], 2.272 + PARKED_COACH_LIFT, p[1], 1.07, .226, { background: "#192527", color: "#eee4af", yaw: ang + (s > 0 ? 0 : PI) });
  B(s * 1.229, 3.856, 2.234, .382, .097, .043, 3291964); B(s * 1.45, 3.856, 2.089, .136, .15, .355, 3226685); B(s * 1.247, .54, .89, .028, .697, .32, 8478025, 3);
 }
 B(0, 4.358, 1.989, .055, .032, .598, black);
 for (const s of S2) { const u = .545 * s; w.face([pt(f(u - .33, 4.379), 1.646 + PARKED_COACH_LIFT), pt(f(u - .3, 4.379), 1.646 + PARKED_COACH_LIFT), pt(f(u + .24, 4.379), 1.924 + PARKED_COACH_LIFT), pt(f(u + .216, 4.379), 1.924 + PARKED_COACH_LIFT)], 2173226, 2); }
 B(-1.271, 1.422, 1.578, .034, .992, 1.655, black); for (const s of S2) B(-1.292, 1.422 + s * .229, 1.71, .021, .393, 1.197, 4675932);
 B(-1.29, 1.422, .733, .117, 1.043, .084, 9410444); B(0, -.77, 2.76, 1.57, 2.87, .172, 10067350);
 for (let i = 0; i < 11; i++) B(0, -1.92 + i * .178, 2.852, 1.37, .073, .025, 5989987);
}
export function createCampusArrivals(w, a, idx, { shelter = true, shuttles = true } = {}) {
 w.rect(ramp, -93.84, 80.94, 16.66, 37.75, .064, 5855834); w.rect(ramp, -84.21, 81.07, 4.92, 37.46, .065, 5856091);
 w.rect(ramp, -80.48, 80.18, .093, 36.63, .088, yellow); w.rect(ramp, -83.7, 80.29, .087, 36.87, .088, yellow);
 for (let i = 0; i < 14; i++) { const z = 63.573 + i * 2.535; w.rect(ramp, -91.5, z, 5.09, .073, .083, 12959638); w.rect(ramp, -89.02, z, .075, .55, .084, 13751237); }
 w.rect(ramp, -94.16, 80.07, .32, 33.13, .079, 4343622);
 for (let i = 0; i < 13; i++) { const z = 64.84 + i * 2.535; w.box(ramp, -93.78, z, .115, .14, 1.47, .11, 12434862, 1); if (!(i % 4)) { w.rect(ramp, -94.15, z, .29, .985, .083, black); for (let n = -5; n <= 5; n++) w.rect(ramp, -94.15, z + n * .085, .25, .027, .089, steel); } }
 const gl = [["11110", "11001", "11001", "11110", "11001", "11001", "11110"], ["11001", "11001", "11001", "11001", "11001", "11001", "01110"], ["01111", "11000", "11000", "01110", "00011", "00011", "11110"]];
 for (const z of [69.58, 82.82]) gl.forEach((c, k) => c.forEach((rw, i) => { for (let j = 0; j < 5; j++) if (rw[j] === "1") w.rect(ramp, -82.05 + .581 * (1 - k) + .103 * (2 - j), z + (3 - i) * .183, .105, .185, .086, yellow, 0, .76 + .23 * f32(i * 77 + j)); }));
 for (const i of [0, 1]) { const z = 77.76 + i * 12.18; w.rect(ramp, -86.3, z, .149, 2.54, .09, 14275502); w.top([[-86.82, z - .85], [-86.3, z - 1.69], [-85.78, z - .85]], .091, 14275502); }
 for (let i = 0; i < 14; i++) {
  const x = (i % 3 ? -88.22 : -84.54) + .52 * f32(i * 7), z = 63.3 + i * 2.48, sx = .18 + .31 * f32(6 * i), sz = .48 + 1.44 * f32(i * 98);
  const lp = Array.from({ length: 14 }, (_, k) => { const ag = k * TAU / 14, sc = .65 + .35 * f32(k * 139 + i); return [x + sx * sc * Math.cos(ag), z + sz * sc * Math.sin(ag)]; });
  for (let k = 0; k < 14; k++) w.top([[x, z], lp[k], lp[(k + 1) % 14]], .072, 3423808, 4);
 }
 parkingRow(w, a);
 if (shelter) {
  const f = frame([-78.2, 79.56]); w.rect(f, -.055, 0, 3.95, 37.4, .098, 11578782);
  for (let n = -8; n <= 8; n++) w.rect(f, 0, n * 2.2, 3.81, .016, .1, 7829865);
  for (let j = -25; j <= 25; j++) w.box(f, -1.92, j * .72, .143, .22, .718, .108, j % 2 ? 2567213 : 14868691, 1, 1, false);
  for (let n = 0; n < 5; n++) {
   const z = (n - 2) * 7.48, c = [0x9a9db7, 0x2e82ae, 0x9a9db7, 0x2e82ae, 0x9a9db7][n], rf = (i, v, l = 0) => pt(f(-.16 + 2.265 * i / 4, v), 3.08 + .47 * (1 - i * i / 16) + l);
   for (const s of S2) w.box(f, -.16 + s * 2.265, z, 3.02, .076, 7.48, .16, 0xb6babb);
   for (let i = -4; i < 4; i++) { const st = (v, V, l, cl) => w.face([rf(i, v, l), rf(i, V, l), rf(i + 1, V, l), rf(i + 1, v, l)], cl, 1); st(z - 3.74, z + 3.74, 0, 0xe1e3df); for (let j = -5; j <= 5; j++) st(z + j * .68 - .017, z + j * .68 + .017, .014, 0x929b9f); }
   for (const o of [-2.58, .12]) {
    const h = z + o;
    for (let i = 0; i < 11; i++) { const y = 1.525 + .11 * i, t = -1.633; w.face([pt(f(t, h - 1.02), y), pt(f(t, h + 1.02), y), pt(f(t + .115, h + 1.02), y + .101), pt(f(t + .115, h - 1.02), y + .101)], c, 1, .87 + .07 * (i % 3)); w.box(f, t + .012, h, y, .038, 2.048, .017, c, 1, .73, false); }
    for (const s of S2) { const q = h + 1.052 * s; w.post(f, -1.53, q, .099, .068, .079, 2.83, steel, 1, false); w.post(f, -1.25, q, .098, .051, .051, .875, steel, 1, false); }
    w.box(f, -1.25, h, .976, .054, 2.124, .052, steel); w.box(f, -1.25, h, .446, .038, 2.087, .041, steel); a.block?.(-79.607, 79.56 + h, .33, 2.05, 0);
   }
   for (const s of S2) { const p = z + s * 1.88; w.post(f, 1.61, p, .1, .113, .107, 2.89, steel); w.box(f, -.12, p, 2.908, 4.52, .077, .14, 6779504); }
   w.box(f, 1.237, z, .56, .46, 3.14, .091, 10067862); for (const s of S2) w.box(f, 1.237, z + s * 1.15, .32, .344, .125, .42, steel); a.block?.(-76.963, 79.56 + z, .455, 3.14, 0);
   const q = f(-2.49, z + 2.246); w.box(f, -2.42, z + 2.246, 3.34, .054, .054, .66, steel);
   a.sign?.("BUS " + (n + 1), q[0], 3.57, q[1], .83, .83, { background: "#1c5593", yaw: -PI / 2, busNumber: n + 1 });
   w.box(f, .02, z, 2.913, .18, 1.42, .088, 5661795); w.box(f, .02, z, 2.86, .128, 1.345, .049, 14278351); w.box(f, 1.695, z + 1.91, 1.55, .06, .05, 2.801, 4741211); w.box(f, -2.45, z + .45, 2.963, .018, .189, .165, 9137749, 3);
  }
 }
 shuttles && (w.withCoachDetail(() => shuttleDetail(w, a, -81.66, 91.4, 0, true)), shuttleDetail(w, a, 43.23751, 43.58332, 1.5465453));
 const q = idx.byId.get("east-campus"), z0 = q.nearest([265.4, 5.1]).t, st = z0 - 13.7, ed = z0 + 11.5, n = Math.ceil((ed - st) / 2.33);
 for (let i = 0, ls = -2; i < n; i++) {
  const p = q.at(st + i * (ed - st) / n, -(q.half + .36)), r = q.at(st + (i + 1) * (ed - st) / n, -(q.half + .36));
  if (idx.near(p, .86, q) || idx.near(r, .86, q)) continue;
  const ln = Math.hypot(r[0] - p[0], r[1] - p[1]), yw = Math.atan2(r[0] - p[0], r[1] - p[1]), g = frame(p, yw), ps = (v) => w.post(g, 0, v, .035, .047, .047, .932, steel, 1, false);
  i !== ls + 1 && ps(0); ps(ln); ls = i; for (const h of [.38, .667, .94]) w.box(g, 0, ln / 2, h, .045, ln, .041, steel);
  const [x, z] = g(0, ln / 2); a.block?.(x, z, .045, ln, yw);
 }
}
