import { bayuRoof } from "../block-l/placement.mjs";
import { createCampusArrivals } from "./campus-road-arrivals.mjs";
import { createRoadIndex, dist } from "./campus-road-math.mjs";
import { frame, pt, roadWriter } from "./campus-road-geometry.mjs";
import { surfaceStages } from "./campus-road-surfaces.mjs";
import {buildNow} from "../build-stages.mjs";
import { MELATI_BRIDGE, ROAD_NETWORK, ROAD_CROSSINGS, ROAD_GATES, gateLocal, mapRoad } from "./campus-road-plan.mjs";
import { MELATI_BOARDS, BOUNDARY_MARKERS, GATE_WAYFINDING } from "./campus-road-signs.mjs";
import { S2, mid } from "./pack-util.mjs";
const ROAD_ZONES = [
 { id: "roads-bayu", displayName: "Yum Yum \xB7 covered crossing", status: "photo-exterior", bounds: [-40.76, 2.2, -27.38, 11.5] },
 { id: "roads-malinja", displayName: "Jalan Malinja \xB7 Gate 1", status: "photo-exterior", bounds: [-32, 40, 34, 85] },
 { id: "roads-melati", displayName: "Gate 3 \xB7 covered approach", status: "map-only", bounds: [-252, -70, -209, -20] },
 { id: "roads-south-bays", displayName: "Bus Stops 1\u20135 \xB7 CITC approach", status: "photo-exterior", bounds: [-103, 60, -76, 131] },
 { id: "roads-campus", displayName: "Campus access \xB7 approximate alignment", status: "map-only", bounds: [-253, -144, 381, 144] }
];
function guardRail(w, a, rt, st, en, off, pairs) {
 for (let i = 0; i < pairs; i++) {
  const [x, z] = rt.at(st + (en - st) * i / pairs, off), [X, Z] = rt.at(st + (en - st) * (i + 1) / pairs, off);
  const ln = Math.hypot(X - x, Z - z), yaw = Math.atan2(z - Z, X - x), f = frame([x, z], yaw);
  w.box(f, ln / 2, 0, .103, ln, .156, .213, 0xd1cabd); w.box(f, ln / 2, 0, 1.045, ln + .012, .064, .067, 0xa9b4b6);
  for (const h of [.46, .745]) w.box(f, ln / 2, 0, h, ln, .033, .036, 0x566269);
  w.post(f, 0, 0, .13, .066, .066, .923, 0x566269, 1, false);
  i === pairs - 1 && w.post(f, ln, 0, .13, .066, .066, .923, 0x566269, 1, false);
  a.block?.(mid(x, X), mid(z, Z), ln + .054, .156, yaw, { minY: -.12, maxY: 1.1 });
 }
}
function createRoadFixtures(w, a, idx) {
 const { x, z, angle } = bayuRoof, f = (u, v) => [x + u, z + v - u * Math.tan(angle)], wh = 0xeef2f5, st = 0xc8d0cf, lf = -5.46, rt = 4.76;
 const cr = (v) => 5.91 - Math.abs(v) * .105;
 for (let j = -8; j < 8; j++) {
  const a0 = j * .37, b0 = a0 + .37, sh = [[-6, a0], [-6, b0], [6.55, b0], [6.55, a0]].map(([u, v]) => pt(f(u, v), cr(v)));
  w.face(sh, wh, 1); w.face(sh.map(([p, q, r]) => [p, q - .06, r]).reverse(), wh, 1, .89); w.box(f, .275, a0, cr(a0) + .014, 12.55, .032, .028, st);
 }
 for (const s of S2) {
  const v = s * 2.48; w.box(f, .275, s * 2.95, 5.53, 12.55, .08, .14, wh);
  for (const u of [lf, rt]) { const ft = w.graded ? u === lf ? -1.02 : -.14 : .06; w.post(f, u, v, ft, .19, .19, 5.12 - ft, wh); w.box(f, u, v, 5.15, .36, .32, .06, st); s > 0 && w.box(f, u, 0, 5.51, .15, 5.7, .12, wh); }
  for (const h of [5.23, 5.5]) w.box(f, .275, v, h, 12.55, .1, .1, wh);
  for (let i = 0; i < 20; i++) { const u = lf + i * (rt - lf) / 20, b0 = u + (rt - lf) / 20, y = i % 2 ? 5.45 : 5.28, h = 10.73 - y, sp = [[u, y - .032], [u, y + .032], [b0, h + .032], [b0, h - .032]].map(([p, q]) => pt(f(p, v), q)); w.face(sp, wh, 1); w.face([...sp].reverse(), wh, 1); }
 }
 const en = frame([-30.3, 0]); w.box(en, 0, 2.19, 5.35, 2.22, 6.58, .12, wh); w.box(en, 2.29, 0, 5.35, 2.36, 2.2, .12, wh);
 for (const s of S2) w.box(en, s * 1.04, 2.2, 5.2, .1, 6.6, .18, st), w.box(en, 2.28, s * 1.04, 5.2, 2.46, .1, .18, st);
 for (let i = -4; i <= 4; i++) { const u = i * 1.08; w.box(f, u, 0, 5.55, .083, 4.86, .094, st); w.box(f, u, 0, 5.72, .078, .08, .26, st); i % 2 || w.box(f, u, 0, 5.475, .12, 1.36, .056, 15592150); }
 const wl = frame([27, -45.23]), pn = w.lite ? 4 : 16, ln = 44 / pn;
 for (let i = 0; i < pn; i++) { const m = (i + .5) * ln; w.box(wl, m, 0, .46, ln, .32, 1.44, 0xb8b2a6); w.box(wl, m, 0, 1.22, ln - .005, .4, .1, 0xd1cdc2); w.box(wl, m, -.49, .31, ln, .66, .99, 0x645342); w.lite || w.box(wl, m, .16, .56, .035, .032, 1.18, 0x898477); }
 a.block?.(49, -45.54, 44, 1.04, 0); a.scene.userData.dtarPalms = Array.from({ length: 8 }, (_, i) => wl(2.75 + i * 5.5, -.45));
 const fr = frame([0, -24.22]), by = w.lite ? 2 : 1;
 for (let i = 0; i < 14; i += by) { const xx = 18 + i + by / 2; w.box(fr, xx, 0, 3.59, by, 4.5, .12, 0xf2f4f7); w.lite || w.box(fr, xx, 0, 3.67, .043, 4.46, .05, 0xf2f4f7); for (const s of S2) w.box(fr, xx, s * 2.08, 3.44, by, .13, .2, 0xf2f4f7); }
 for (const xx of [19, 23, 31.85]) { w.box(fr, xx, 0, 3.43, .14, 4, .19, 0x6b7280); for (const s of S2) w.post(fr, xx, s * 1.97, -.12, .135, .135, 3.54, 0x6b7280, 1, !w.lite); }
 if (w.graded) {
  const ea = idx.byId.get("arena-east"), wk = idx.byId.get("east-gate-volley"), u0 = ea.nearest([26.04, -35.86]).t, l0 = ea.nearest([28.89, -26.86]).t;
  guardRail(w, a, ea, u0, l0, -.89, 8);
  const s0 = wk.nearest([31.64, 28.6]).t, e0 = wk.nearest([31.75, 32.93]).t;
  for (const s of S2) guardRail(w, a, wk, s0, e0, s * 1.125, 5);
  for (let j = 0; j <= 11; j++) { const t = s0 + (e0 - s0) * j / 11; w.line(wk.at(t, -1.015), wk.at(t, 1.015), .052, .071, j && j < 11 ? 0xc9c2b4 : 0xd6b66d); }
 }
 for (let i = 0; i < 3; i++) {
  const p = MELATI_BRIDGE[i], e2 = MELATI_BRIDGE[i + 1], L2 = dist(p, e2), f2 = frame(p, Math.atan2(e2[0] - p[0], e2[1] - p[1])), bg = i ? 0 : 1.67, ed = i === 2 ? L2 - .03 : L2, sp = ed - bg, md = mid(ed, bg), cnt = Math.ceil(sp / 4.1);
  w.box(f2, .1, md, 2.77, 3.62, sp + .2, .09, 6581612, 1);
  for (const u of [-1.6, -.42, .78, 1.8]) w.box(f2, u, md, 2.693, .046, sp + .09, .071, 5266780, 1);
  for (let j = .18; j < sp - .02; j += .185) w.box(f2, .1, bg + j, 2.715, 3.6, .026, .027, 5265754, 1);
  for (let j = 0; j < cnt; j++) {
   const l = bg + (j + .16) * sp / cnt, ft = w.graded ? -.065 : .09, pp = w.graded ? ft : .05;
   w.post(f2, -1.47, l, ft, .118, .13, 2.69 - ft, 5397593, 1); w.box(f2, .1, l, 2.652, 3.59, .099, .11, 5463388, 1);
   w.box(f2, -.3, l, 2.582, 1.04, .143, .046, 5397342, 1); w.box(f2, -.3, l, 2.542, .96, .129, .031, 13225930, 1);
   w.box(f2, -1.61, l, mid(2.67, pp), .039, .04, 2.67 - pp, 4411726, 1); w.rect(f2, 0, l, 3.06, .025, w.graded ? .014 : .106, 7370609);
   if (!(j % 2)) { w.box(f2, .23, l + 1.14, 2.83, 2.75, 1.61, .058, 3161932, 1); for (const u of [-1.09, -.63, -.17, .29, .75, 1.21, 1.55]) w.box(f2, u, l + 1.14, 2.864, .014, 1.6, .009, 5730939, 1); }
  }
  for (let c0 = bg + .55; c0 < ed - .55; c0 += 1.9) { const bs = w.graded ? -.065 : 0; w.box(f2, -1.77, c0, mid(1.62, bs), .055, .055, 1.62 - bs, 4346442, 1); }
  for (const y of [.31, .66, 1.04, 1.42]) w.box(f2, -1.77, md, y, .027, sp, .023, 3819587, 1);
  w.rect(f2, 2.98, md, 2.68, sp, .005, 7702603);
 }
 for (const b2 of MELATI_BOARDS) {
  const f2 = frame([b2.x, b2.z], b2.yaw); w.box(f2, 0, -.036, b2.y, b2.width + .033, .054, b2.height + .025, 3558215, 1);
  for (const s of S2) { const u = s * (b2.width * .5 - .147); w.box(f2, u, -.036, 2.619, .028, .037, .234, 4806231, 1); w.box(f2, u, -.036, 2.512, .084, .057, .038, 7502197, 1); }
  const [x2, z2] = f2(0, -.072); a.sign?.(b2.back, x2, b2.y, z2, b2.width, b2.height, { background: b2.bg, yaw: b2.yaw + Math.PI });
 }
 const fm = frame([-211.78, -25.74], Math.PI * .26); w.box(fm, 0, -.053, 2.35, 3.31, .062, .474, 3691341, 1);
 const [mx, mz] = fm(0, -.094); a.sign?.("GATE 3  \xB7  RED BRICKS", mx, 2.35, mz, 3.3, .45, { background: "#38534d", yaw: Math.PI * 1.26 });
 const [b0, e0] = MELATI_BRIDGE, L0 = dist(b0, e0), bm = frame(b0, Math.atan2(e0[0] - b0[0], e0[1] - b0[1])), t0 = 1.67 + .16 * (L0 - 1.67) / Math.ceil((L0 - 1.67) / 4.1);
 for (const [u, v] of [[-1.42, .24], [1.42, -1.57]]) { const s1 = bm(v, t0), e1 = fm(u, -.064), h = frame(s1, Math.atan2(e1[0] - s1[0], e1[1] - s1[1])), d = dist(s1, e1); w.box(h, 0, d * .5, 2.624, .048, d + .028, .054, 4542802, 1); w.box(fm, u, -.06, 2.574, .045, .054, .105, 4081990, 1); }
 for (const [num, bx, bz] of BOUNDARY_MARKERS) {
  const g = ROAD_GATES.find((b) => b.number === num), fg = frame([bx, bz], g.bearing);
  if (!idx.near([bx, bz], .39)) {
   w.post(fg, 0, 0, .015, .42, .41, 1.45, 11644580, 1); w.box(fg, 0, 0, 1.504, .51, .5, .1, 4609366, 1); w.box(fg, 0, 0, 1.087, .88, .45, .49, 3426630, 1);
   for (const s of S2) { const p = fg(0, s * .241); a.sign?.("GATE " + g.number, p[0], 1.08, p[1], .83, .37, { background: "#344946", color: "#f6f0da", yaw: g.bearing + (s > 0 ? 0 : Math.PI), subtitle: GATE_WAYFINDING[num] }); }
  }
 }
 if (w.graded && a.box && a.sign && a.mat) {
  a.box(-120.36, 2.685, 4, 1.93, .444, .064, a.mat("Rimba / guide mount", "#35433b"));
  for (const s of [1, -1]) a.sign(s > 0 ? "<  DK 1\u20138" : "<  THE RIMBA", -120.36, 2.685, 4 + .035 * s, 1.86, .383, { yaw: s > 0 ? 0 : Math.PI, background: "#394b42", color: "#eee6ce" });
 }
 if (w.graded) {
  const fs = frame([-74.19, 5.68]); w.post(fs, 0, 0, .009, .066, .066, 1.85, 5395278, 1, false);
  for (let i = 0; i < 7; i++) w.box(fs, 0, 0, .15 + i * .185, .068, .068, .124, i % 2 ? 4869449 : 13749436, 1);
  const sh = (u, y) => pt(fs(u, .043), y), pn = (u, y) => pt(fs(u, .046), y);
  w.face([sh(0, 1.52), sh(.333, 1.853), sh(0, 2.186), sh(-.333, 1.853)], 3882288, 1);
  w.face([pn(0, 1.543), pn(.31, 1.853), pn(0, 2.163), pn(-.31, 1.853)], 14593608, 1);
  w.face([pn(-.169, 1.81), pn(.169, 1.81), pn(.096, 1.888), pn(-.091, 1.888)], 3421995, 1);
 }
 for (const [sx, sz, ag] of [[-40.98, 2.11, 1.2], [-30.54, -9.7, 4.7]]) {
  const fs = frame([sx, sz], ag); w.post(fs, 0, 0, .004, .055, .055, 1.85, 5331028, 1, false); w.box(fs, 0, .025, 1.75, .46, .021, .46, 14855743, 1);
  w.face([pt(fs(-.16, .052), 1.68), pt(fs(.16, .052), 1.68), pt(fs(.078, .052), 1.793), pt(fs(-.078, .052), 1.793)], 2436396, 1);
 }
}
export function installCampusRoads(T, a, context = {}) {
 return buildNow(campusRoadStages(T,a,context));
}
export function* campusRoadStages(T, a, context = {}) {
 const recurve = context.recurveMalinja ?? a.scene.userData.campusMalinjaRecurve === true, routes = createRoadIndex({ recurve }), w = roadWriter(T, a, { cell: context.cellSize ?? 66 });
 yield;
 yield* surfaceStages(w, routes);
 yield;
 createRoadFixtures(w, a, routes);
 yield;
 createCampusArrivals(w, a, routes, { shelter: context.arcade ?? a.scene.userData.campusBusArcade === true, shuttles: recurve });
 yield;
 return { zones: ROAD_ZONES, stats: w.finish(), routes };
}
export { ROAD_CROSSINGS, ROAD_GATES, ROAD_NETWORK, ROAD_ZONES, createRoadIndex, gateLocal, mapRoad };
