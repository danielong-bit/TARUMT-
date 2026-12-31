import { drawArenaDrive } from "../arena-frontage-plan.mjs";
import { parkingRoadIntervals } from "./parking-road-mouths.mjs";
import { drawNorthDriveEnd } from "./north-drive-end.mjs";
import { publicGateStop, publicGateWalk, publicGateWalkPoint } from "../gate-bus-stop.mjs";
import { drawDkApron } from "./west-apron.mjs";
import { makeCurve } from "./campus-road-math.mjs";
import { gateLocal, streetPoint, MELATI_BRIDGE } from "./campus-road-plan.mjs";
import { isBlockLWestCurb } from "../block-l/frontage-grade.mjs";
import { isRimbaParkingMouth } from "../rimba-roadside-reference.mjs";
import { RIMBA_EAST_TOE } from "../rimba-east-toe.mjs";
import { mainCross } from "../block-l/placement.mjs";
import { frame, pt } from "./campus-road-geometry.mjs";
import { S2, mid } from "./pack-util.mjs";
const SURFACE = { drive: .066, walk: .055, edge: .076, paint: .081, walkJoint: .06 };
const slate = 5856091, concrete = 11184027, sidewalk = 10724249, white = 14934734, yellow = 15382596;
const gate3Walk = makeCurve({ points: MELATI_BRIDGE, round: 0, width: 3.11 });
const nearGate = (p) => p[0] > -97 && p[0] < 67 && p[1] > -30 && p[1] < 105;
const hash = (n) => ((Math.imul(n, 73244475) ^ Math.imul(n + 57, 668265261)) >>> 0) / 4294967296;
const span = (w, q, a, b, u, v, y, c, f = 1) => { b - a < 1e-6 || Math.abs(v - u) < 1e-5 || w.top([q.at(a, u), q.at(b, u), q.at(b, v), q.at(a, v)], y, c, 0, f); };
const split = (q, a, b, cb) => { let ls = a; for (const s of q.s) s > a + 1e-4 && s < b - 1e-4 && (cb(ls, s), ls = s); ls < b - 1e-5 && cb(ls, b); };
function edge(w, q, a, b, u, c, f, ends, paved) {
 const sg = Math.sign(u), out = u + sg * .195, inn = u - sg * .037, A = q.at(a, u), B = q.at(b, u), C = q.at(b, out), D = q.at(a, out);
 const lo = w.graded && isBlockLWestCurb(q.id, q.at(mid(a, b), u)), t = lo ? .121 : .178, sh = lo ? .108 : .152, bs = ends ? -.1 : .065;
 w.top([A, B, C, D], t, c, 0, f);
 if (ends) {
  const sd = (P, Q, y, cl) => w.face([pt(P, y), pt(Q, y), pt(Q, bs), pt(P, bs)], cl, 0, f * .75), bk = u + sg * (q.shoulder + .2);
  sd(C, D, t, c); w.lite && sd(A, B, t, c); paved && sd(q.at(b, bk), q.at(a, bk), .112, sidewalk);
  for (const [s, P, Q] of [[a, A, D], [b, B, C]]) {
   const k = sg + ":" + s.toFixed(5); if (ends.delete(k)) continue;
   const ft = q.at(s, inn);
   ends.set(k, { cap: [...w.lite ? [pt(P, bs)] : [pt(ft, bs), pt(ft, sh)], pt(P, t), pt(Q, t), pt(Q, bs)], lip: paved ? [pt(Q, bs), pt(Q, .112), pt(q.at(s, bk), .112), pt(q.at(s, bk), bs)] : null, c, f });
  }
 }
 if (q.id === "gate6-dropoff" && w.lite) return;
 const bv = [pt(A, t), pt(B, t), pt(q.at(b, inn), sh), pt(q.at(a, inn), sh)], wl = [pt(q.at(a, inn), sh), pt(q.at(b, inn), sh), pt(q.at(b, inn), bs), pt(q.at(a, inn), bs)];
 w.face(sg > 0 ? bv.reverse() : bv, c, 0, f * .91); w.face(sg > 0 ? wl.reverse() : wl, c, 0, f * .75);
}
const atX = (idx, q, t, pd) => idx.crossings.some((c) => c.road === q && Math.abs(c.t - t) < c.width * .5 + pd);
const stClear = (idx, q, t, pd = 0) => q.id === "gate1-to-library" && Math.min(Math.abs(q.at(t)[1] - 6.52), Math.abs(q.at(t)[1] + 12.7)) < .84 + pd ? false : q.id === "bus-loop" && t < 8.8 ? false : !atX(idx, q, t, pd) && !idx.near(q.at(t), pd, q, "road");
const gateSh = (w, q, a, b) => {
 const inn = (t) => publicGateWalkPoint(q, t, -publicGateWalk.half + .1), out = (t) => t ? q.at(t, q.half) : streetPoint(38, -q.half * Math.hypot(1, .045)), A = out(a), B = out(b);
 w.top([A, B, inn(b), inn(a)], .112, sidewalk); w.face([pt(A, -.06), pt(B, -.06), pt(B, .112), pt(A, .112)], 8948097);
};
function courtWalkEdge(w, A, B, y, s) {
 if (B[1] < 26) return;
 if (B[1] - A[1] > 3.2) { const m = A.map((v, i) => Math.fround((v + B[i]) / 2)); courtWalkEdge(w, A, m, y, s); courtWalkEdge(w, m, B, y, s); return; }
 const wl = [pt(A, -.096), pt(B, -.096), pt(B, y), pt(A, y)]; w.face(s > 0 ? wl.reverse() : wl, 8419429);
}
function surfacePath(w, idx, q) {
 if (q.id === "p-q-drive") drawNorthDriveEnd(w);
 if (q.id === "red-bricks-spine" || q.id === "cpus-to-b") {
  const n = Math.ceil(q.length / 1.12), h = q.half;
  for (let i = 0; i < n; i++) {
   const a = q.length * i / n, b = q.length * (i + 1) / n;
   split(q, a, b, (u, v) => { span(w, q, u, v, -h, h, .026, 7565153); for (const s of S2) { const A = q.at(u, h * s), B = q.at(v, h * s); w.face([pt(A, -.096), pt(A, .026), pt(B, .026), pt(B, -.096)], 8419429); } });
   split(q, a + .014, b - .014, (u, v) => { for (const s of S2) span(w, q, u, v, .014 * s, (h - .022) * s, .037, 11906976, .94 + hash(2 * i + s / 2 + .5) * .09); });
  }
  return;
 }
 const walk = q.kind === "walk", y = walk ? .055 : .066, h = q.half, bed = w.graded && q.id === "arena-east" ? 6909036 : slate, n = q.s.length;
 const prim = q.id === "gate1-to-library", ends = w.graded && q.id === "gate6-dropoff" ? new Map() : null, st = ends ? q.nearest(q.points.at(-3)).t : Infinity, spec = prim || q.id === "bus-loop" || q.id === "gate3-spur" || q.id === "arena-east";
 for (let i = 0; i < n - 1; i++) { const a = q.s[i], b = q.s[i + 1]; span(w, q, a, b, -h, h, y, walk || q.pedestrian?.(q.at(mid(a, b))) ? concrete : bed); }
 if (walk) {
  for (let i = 0; i < n - 1; i++) for (const s of S2) span(w, q, q.s[i], q.s[i + 1], (h - .13) * s, h * s, .058, 9145730), w.graded && q.id === "east-gate-volley" && courtWalkEdge(w, q.at(q.s[i], h * s).map(Math.fround), q.at(q.s[i + 1], h * s).map(Math.fround), .058, s);
  for (let k = 1, ns = Math.max(1, Math.round(q.length / 2.32)); k < ns; k++) {
   const t = q.length * k / ns, A = q.at(t, -h), B = q.at(t, h), jt = (u, v) => w.line(u, v, .024, .06, 7501165, 0, .87 + hash(k) * .24), { x, half, rampNorth } = RIMBA_EAST_TOE;
   if (w.graded && w.lite && q.id === "rimba-north" && Math.abs(q.at(t)[1] - rampNorth - .2) < .2) {
    const dx = B[0] - A[0], dz = B[1] - A[1], e2 = half - .07, [u, v] = [(x - e2 - A[0]) / dx, (x + e2 - A[0]) / dx].sort((a, b) => a - b), at = (f) => [A[0] + dx * f, A[1] + dz * f];
    if (u > 0 && v < 1) { jt(A, at(u)); jt(B, at(v)); continue; }
   }
   jt(A, B);
  }
  return;
 }
 for (let i = 0; i < n - 1; i++) {
  const a = q.s[i], b = q.s[i + 1], m = q.at(mid(a, b)), seg = q.id === "dtar-north" && w.lite ? 7 : q.id === "gate6-dropoff" ? 5.8 : spec ? nearGate(m) ? .72 : 1.8 : w.lite && b - a > 12 ? 2.9 : 2.2, cnt = Math.max(1, Math.round((b - a) / seg));
  for (let j = 0; j < cnt; j++) {
   const d = (b - a) / cnt, fr = a + j * d, to = fr + d, t = mid(fr, to);
   if (prim && t < 12.6 || q.id === "bus-loop" && q.at(t)[1] >= 62 && q.at(t)[1] <= 100 || q.id === "gate1-to-gate2" && t < 9) continue;
   const gE = w.graded && idx.recurve && q.id === "malinja-bend" && t < publicGateStop.start;
   if (q.id === "malinja-bend" && t < 1.2) { gE && gateSh(w, q, fr, to); continue; }
   for (const s of S2) for (const [lo, hi, open] of w.graded ? parkingRoadIntervals(q, s, fr, to) : [[fr, to, false]]) {
    if (open) { span(w, q, lo, hi, h * s, (h + .29) * s, .066, slate); span(w, q, lo, hi, (h + .29) * s, (h + Math.max(.85, q.shoulder + .2)) * s, .037, 0x70716a); continue; }
    const mt = mid(lo, hi), p = q.at(mt, h * s), pd = Math.max(.34, .5 * d);
    if (w.graded && isRimbaParkingMouth(q.id, p[0], p[1]) || w.graded && q.id === "gate3-spur" && gate3Walk.nearest(p).distance < gate3Walk.half + .5 * d) continue;
    const ft = !idx.near(p, pd, q, "road") && idx.near(p, pd, q, "walk"), hit = ft && ft.nearest(p), ad = hit && q.dir(mt), bd = hit && ft.dir(hit.t);
    if (idx.near(p, pd, q, "road") || hit && (Math.abs(ad[0] * bd[0] + ad[1] * bd[1]) < .92 || hit.distance < ft.half - .23)) { gE && s > 0 && gateSh(w, q, lo, hi); continue; }
    if (atX(idx, q, mt, .5 * d + .18)) continue;
    const sc = q.shoulder, pnt = w.graded && q.id === "student-parking" && p[1] > 4 && p[1] < 15 || spec || ["gate6-dropoff", "malinja-bend", "tun-tan-citc", "tun-tan-drive", "east-campus", "sb-front"].includes(q.id);
    const vr = .9 + .18 * hash(j + Math.floor(a * 13)), pvd = sc > 0 && !(q.id === "gate6-dropoff" && w.lite) && !idx.near(q.at(mt, s * (h + sc * .62)), .06, q, "walk");
    if (pvd) span(w, q, lo, hi, s * (h + .14), s * (h + sc + .2), .112, sidewalk, vr), nearGate(p) && j % 3 === 0 && w.line(q.at(lo, s * (h + .24)), q.at(lo, s * (h + sc + .15)), .023, .115, 7566701);
    if (pvd || pnt || j % 3 === 0 || sc) {
     if (ends && idx.recurve && s > 0 && lo >= q.length - 11.7 && hi <= q.length - 5.8) for (let k = 0; k < 4; k++) edge(w, q, lo + (hi - lo) * k / 4, lo + (hi - lo) * (k + 1) / 4, h * s, k % 2 ? 3751231 : 14605520, vr, ends, pvd);
     else edge(w, q, lo, hi, h * s, pnt ? j % 2 ? 14605520 : 3751231 : 9473927, vr, mt >= st ? ends : null, pvd);
    }
    if (q.id !== "gate6-dropoff" && (spec || nearGate(p))) {
     span(w, q, lo, hi, s * (h - .27), s * (h - .037), .07, 4475210, vr);
     if ((Math.round(a) + j) % 16 === 11 && d > .54) {
      const f = (u, v) => q.at(mt + v, h * s + (u - .32) * s);
      w.rect(f, 0, 0, .37, .79, .077, 3554881); w.rect(f, 0, 0, .31, .71, .083, 2370608);
      for (let jj = -4; jj <= 4; jj++) w.rect(f, 0, jj * .071, .3, .018, .09, 7567221); w.rect(f, .095, 0, .015, .72, .092, 7567221);
     }
    }
   }
  }
 }
 if (ends) for (const { cap, lip, c, f } of ends.values()) w.face(cap, c, 0, f * .75), lip && w.face(lip, sidewalk, 0, f * .75);
 if (q.id === "gate6-dropoff" && w.graded && idx.recurve) for (const d of [6.2, 9.4, 12.6, 15.8, 19, 22.2]) span(w, q, q.length - d - 1.05, q.length - d, -.042, .042, .081, white, .93);
 if (q.lanes < 2) return;
 if (prim) for (let t = 14; t < q.length - 1; t += .78) { const e = Math.min(q.length - .5, t + .781), m = mid(t, e); (q.at(m)[1] < -6 || q.at(m)[1] > 21) && stClear(idx, q, m, .56) && split(q, t, e, (a, b) => span(w, q, a, b, h / 3 - .053, h / 3 + .053, .081, white)); }
 for (let t = prim ? 14 : 2.2, sd = prim ? 3.65 : q.id === "malinja-bend" ? 6.7 : 5.18; t < q.length - 1; t += sd) {
  const n2 = Math.min(t + (prim ? 1.44 : 2.13), q.length - .16);
  if (!stClear(idx, q, mid(t, n2), (n2 - t) * .5 + .58) || q.id === "bus-loop" && q.at(t)[1] >= 61 && q.at(t)[1] <= 100) continue;
  const z = q.at(t)[1], u = prim && (z < -6 || z > 21) ? -h / 3 : 0;
  split(q, t, n2, (a, b) => span(w, q, a, b, u - .051, u + .051, .08, white, .85 + .12 * hash(Math.floor(t * 100))));
 }
}
const arrow = (w, f, x, z, ln, dr = 1, sd = false, pnt = white) => {
 const s = ln / 3, y = pnt === yellow ? .112 : .094, l = (u, v) => f(x + u * s, z + v * s * dr);
 w.rect(l, 0, -.32, .17, 2.4, y, pnt); w.top([l(-.62, .53), l(0, 1.58), l(.62, .53)], y + .002, pnt);
 sd && (w.line(l(0, .15), l(-.84, .15), .16 * s, y + .003, pnt), w.top([l(-.62, -.21), l(-1.21, .15), l(-.62, .51)], y + .004, pnt));
};
const band = (w, f, x, z, ln, sp, y) => {
 for (let i = 0, st = .98 * ln / 9.45, n = Math.floor(ln / st); i < n; i++) { const u = x - ln / 2 + i * st; w.top([f(u, z - sp / 2), f(u + st * .47, z - sp / 2), f(u + st * 1.14, z + sp / 2), f(u + st * .67, z + sp / 2)], y, yellow, 0, .82 + .14 * hash(i + 13)); }
};
import {buildNow} from '../build-stages.mjs';
function createSurfaces(w, idx) {return buildNow(surfaceStages(w,idx));}
export function* surfaceStages(w, idx) {
 if (idx.recurve) drawArenaDrive(w);
 if (w.graded) {
  w.top([[-122.24, 24.76], [-122.24, 25.5], [-121.54, 25.5], [-121.54, 24.76]], .027, 10656652);
  for (const [x0, z0, x1, z1, tp = .055] of [[-121.54, 1.7, -121.54, 25.02], [-121.54, 25.02, -121.54, 25.5, .027], [-121.54, 1.7, -119.39, 1.7], [-119.39, 1.7, -119.39, 2.94]]) {
   for (let i = 0, c = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .2); i < c; i++) { const at = (k, h) => [x0 + (x1 - x0) * k / c, h, z0 + (z1 - z0) * k / c]; w.face([at(i, .001), at(i, tp), at(i + 1, tp), at(i + 1, .001)], 8682861); }
  }
  drawDkApron(w, idx);
 }
 yield;
 for (const r of idx.lines) {surfacePath(w, idx, r); yield;}
 for (const { road: q, width, t, id } of idx.crossings) {
  if (w.graded && id === "kkb-canopy") continue;
  const h = q.half, nt = Math.round((q.width - .26) / .9), d = q.dir(t), f = frame(q.at(t), Math.atan2(d[0], d[1]));
  if (w.graded && id === "cafeteria-west") {
   [-8.2, -6.85, -5.35, -3.85].forEach((v, i) => w.rect(f, 1.24, v, 2.44, .154, .087, 13682344, 0, .62 + .045 * i));
   for (let i = -3; i <= 3; i++) w.top([f(i * .69 - .24, -2.14), f(i * .69 + .22, -2.14), f(i * .69 + .41, -1.68), f(i * .69 - .06, -1.68)], .092, 12689738, 0, .67 + .19 * hash(84 + i));
   w.rect(f, 1.53, -6.09, .55, .46, .089, 7039843); w.rect(f, 1.53, -6.09, .47, .38, .091, 9605765);
   for (const s of S2) w.rect(f, (h + .51) * s, 0, .92, width, .091, 11249046), w.rect(f, (h + .55) * s, .048, .43, Math.min(1.8, width), .094, 12033129);
   continue;
  }
  if (id === "citc-porch") { for (let i = -2; i <= 2; i++) w.rect(f, i * .99, 0, .535, width, .087, 14276299, 0, .84 + .09 * hash(i + 87)); continue; }
  for (let i = 0; i < nt; i++) w.rect(f, (i + .5) * (q.width - .26) / nt - h + .13, 0, .44, width, .087, 14604740, 0, .8 + .185 * hash(i + 57));
  for (const s of S2) {
   w.rect(f, (h + .51) * s, 0, .92, width, .091, 11249046); w.rect(f, (h + .52) * s, 0, .45, Math.min(2.68, width), .095, 13080912);
   for (let i = 0; i < 12; i++) w.rect(f, (h + .52) * s, (i - 5.5) * .217, .37, .025, .1, 13675109);
   if (id === "bayu-covered") for (let i = -14; i <= 14; i++) for (let k = -1; k <= 1; k++) w.rect(f, (h + .52 + k * .135) * s, i * .092, .035, .035, .102, 15385208);
  }
 }
 const f = gateLocal; w.top([f(-12, -7.55), f(12, -7.55), f(8.26, -17.93), f(-8.16, -17.93)], .073, slate);
 for (const ln of [[-8.14, -16.86, 7.95, -16.86], [7.95, -16.86, 7.95, -9.6], [7.95, -9.6, -8.14, -9.6], [-8.14, -9.6, -8.14, -16.86], [-8.14, -16.86, 7.95, -9.6], [-8.14, -9.6, 7.95, -16.86]]) w.line(f(ln[0], ln[1]), f(ln[2], ln[3]), .172, .093, yellow);
 band(w, f, 0, -8.19, 16.16, .89, .091); w.rect(f, -4.38, -7.24, 4.89, .126, .107, white); arrow(w, f, -4.46, -5.27, 2.23, -1); arrow(w, f, 4.44, -5.27, 2.23, 1);
 const r = frame(mainCross); band(w, r, 0, 6.52, 8.95, 1.45, .089); band(w, r, 0, -12.7, 8.95, 1.45, .089);
 for (const z of [-9.61, 11.74]) arrow(w, r, -2.12, z, 2.71, -1, false, yellow), arrow(w, r, 2.12, z, 2.71, 1, z < 0, yellow);
 for (const s of S2) w.rect(r, -s * 2.08, s * 3.45, 3.78, .24, .112, white);
 w.top([f(-12.1, -7.69), f(-11.41, -15.6), f(-8.13, -15.6), f(-8.12, -7.69)], .077, slate);
 const sf = (u, v) => streetPoint(u, v); band(w, (u, v) => sf(26.7 + v, u + .15), 0, 0, 10.7, 1.86, .095);
 for (let i = 0; i < 4; i++) for (const s of S2) w.rect(sf, 26.7 + s * (3.8 + 2.75 * i), s * 2.5, .34, 4.74, .096, yellow);
 for (const s of S2) for (const [lo, hi] of [[-77, -15], [15.34, 37.7]]) {
  const ot = s * (s > 0 ? 7.83 : 7.9), inn = s * (s > 0 ? 5.42 : 5.55), st = Math.floor((hi - lo) / 5.6);
  for (let j = 0; j < st; j++) { const x = lo + j * (hi - lo) / st; w.line(sf(x, ot), sf(x, inn), .072, .102, 12559718); w.line(sf(x - .24, inn), sf(x + .57, inn), .072, .102, 12559718); }
 }
 if (idx.recurve) {
  const q = idx.byId.get("malinja-bend"), { start, end, station } = publicGateStop, e2 = q.half - .26, ln = q.half - 2.75;
  for (const s of [start, end]) w.line(q.at(s, e2), q.at(s, ln), .108, .092, yellow);
  for (const s of [start + .18, end - .18]) w.line(q.at(s, e2), q.at(s, ln), .074, .092, yellow);
  for (let i = 0; i < 6; i++) w.line(q.at(start + 2.24 * i, ln), q.at(start + 2.24 * i + 1.11, ln), .094, .092, yellow);
  [["1110", "1001", "1110", "1001", "1001", "1110"], ["0110", "1001", "1001", "1111", "1001", "1001"], ["1111", "1000", "1110", "0001", "0001", "1111"]].forEach((gl, l) => gl.forEach((rw, i) => { for (let j = 0; j < 4; j++) if (rw[j] !== "0") { const u = ln + .38 + l * .54 + j * .111, d = station - .6 + i * .195; span(w, q, d, d + .197, u, u + .113, .092, yellow); } }));
 }
 const fc = frame([-92.6, 120]); for (const z of [-6.71, -1.37]) w.rect(fc, 0, z, 4.86, .35, .091, yellow); arrow(w, fc, 0, -4.12, 2.51, -1); arrow(w, fc, 0, 3.95, 2.36, -1);
 const bl = idx.byId.get("bus-loop"); for (const u of [-.104, .104]) split(bl, bl.length - 11.07, bl.length - .65, (a, b) => span(w, bl, a, b, u - .039, u + .039, .093, yellow));
 const g = frame([-92.6, 129.23]); band(w, g, 0, 0, 6.45, 1.27, .098); arrow(w, g, -1.48, 3.68, 2.37, 1, true); arrow(w, g, 1.39, 3.68, 2.32, -1);
 band(w, frame([-83.6, 102.85]), 0, 0, 6.45, 1.46, .094);
 const m = frame([-127.25, 53.04], Math.PI / 2); for (const s of S2) w.rect(m, 0, s * 2.34, 3.71, .18, .089, yellow), arrow(w, m, 0, s * 5.52, 2.1, 1);
}
export { SURFACE, createSurfaces };
