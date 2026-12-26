import {drawArenaDrive} from '../arena-frontage-plan.mjs';
import { parkingRoadIntervals } from './parking-road-mouths.mjs';
import { gate3FootwayWriter } from './gate3-paving-seam.mjs';
import { drawNorthDriveEnd } from './north-drive-end.mjs';
import { publicGateStop, publicGateWalk, publicGateWalkPoint } from "../gate-bus-stop.mjs";
import { drawDkApron } from "./west-apron.mjs";
import { makeCurve } from "./campus-road-math.mjs";
import { gateLocal, streetPoint, MELATI_BRIDGE } from "./campus-road-plan.mjs";
import { isBlockLWestCurb } from "../block-l/frontage-grade.mjs";
import { isRimbaParkingMouth } from "../rimba-roadside-reference.mjs";
import { RIMBA_EAST_TOE } from "../rimba-east-toe.mjs";
import { frame, pt } from "./campus-road-geometry.mjs";
const SURFACE = { drive: 0.066, walk: 0.055, edge: 0.076, paint: 0.081, walkJoint: 0.06 }, slate = 5856091, seal = 3554881, concrete = 11184027, sidewalk = 10724249, white = 14934734, yellow = 15382596, roadY = SURFACE.drive, walkY = SURFACE.walk, gate3Walk = makeCurve({ points: MELATI_BRIDGE, round: 0, width: 3.11 }), nearGate = (p) => p[0] > -97 && p[0] < 67 && p[1] > -30 && p[1] < 105, hash = (n) => ((Math.imul(n, 73244475) ^ Math.imul(n + 57, 668265261)) >>> 0) / 4294967296;
function span(w, q, a, b, u, v, y, color, factor = 1) { b - a < 1e-6 || Math.abs(v - u) < 1e-5 || w.top([q.at(a, u), q.at(b, u), q.at(b, v), q.at(a, v)], y, color, 0, factor); }
function split(q, a, b, callback) { let last = a; for (const s of q.s) s > a + 1e-4 && s < b - 1e-4 && (callback(last, s), last = s); last < b - 1e-5 && callback(last, b); }
function edge(w, q, a, b, u, c, f, ends, paved) {
 const sign = Math.sign(u), out = u + sign * 0.195, inside = u - sign * 0.037, A = q.at(a, u), B = q.at(b, u), C = q.at(b, out), D = q.at(a, out), lower = w.graded && isBlockLWestCurb(q.id, q.at((a + b) * 0.5, u)), t = lower ? 0.121 : 0.178, shoulder = lower ? 0.108 : 0.152;
 w.top([A, B, C, D], t, c, 0, f); const base = ends ? -0.1 : 0.065; if (ends) {
  const side = (P, Q, y, color) => w.face([pt(P, y), pt(Q, y), pt(Q, base), pt(P, base)], color, 0, f * 0.75); side(C, D, t, c), w.lite && side(A, B, t, c); const bank = u + sign * (q.shoulder + 0.2);
  paved && side(q.at(b, bank), q.at(a, bank), 0.112, sidewalk); for (const [s, P, Q] of [[a, A, D], [b, B, C]]) {
   const key = sign + ":" + s.toFixed(5); if (ends.delete(key)) continue;
   const foot = q.at(s, inside), cap = [...w.lite ? [pt(P, base)] : [pt(foot, base), pt(foot, shoulder)], pt(P, t), pt(Q, t), pt(Q, base)], lip = paved ? [pt(Q, base), pt(Q, 0.112), pt(q.at(s, bank), 0.112), pt(q.at(s, bank), base)] : null;
   ends.set(key, { cap, lip, c, f });
  }
 }
 if (q.id === "gate6-dropoff" && w.lite) return;
 const bevel = [pt(A, t), pt(B, t), pt(q.at(b, inside), shoulder), pt(q.at(a, inside), shoulder)], wall = [pt(q.at(a, inside), shoulder), pt(q.at(b, inside), shoulder), pt(q.at(b, inside), base), pt(q.at(a, inside), base)];
 w.face(sign > 0 ? bevel.reverse() : bevel, c, 0, f * 0.91), w.face(sign > 0 ? wall.reverse() : wall, c, 0, f * 0.75);
}
function interrupted(index, q, p, d, kind) { return index.near(p, d, q, kind); }
function atLineOfCrossing(index, q, t, pad) { return index.crossings.some((c) => c.road === q && Math.abs(c.t - t) < c.width * 0.5 + pad); }
function stationClear(index, q, t, pad = 0) {
 if (q.id === "gate1-to-library") { const z = q.at(t)[1]; if (Math.min(Math.abs(z - 6.52), Math.abs(z + 12.7)) < 0.84 + pad) return !1; }
 return q.id === "bus-loop" && t < 8.8 ? !1 : !atLineOfCrossing(index, q, t, pad) && !interrupted(index, q, q.at(t), pad, "road");
}
function mouth(index, q, t, pad, point) {
 if (interrupted(index, q, point, pad, "road")) return !0; const foot = interrupted(index, q, point, pad, "walk"); if (!foot) return !1;
 const hit = foot.nearest(point), a = q.dir(t), b = foot.dir(hit.t); return Math.abs(a[0] * b[0] + a[1] * b[1]) < 0.92 || hit.distance < foot.half - 0.23;
}
function gateShoulder(w, q, a, b) {
 const inner = (t) => publicGateWalkPoint(q, t, -publicGateWalk.half + 0.1), outer = (t) => t === 0 ? streetPoint(38, -q.half * Math.hypot(1, 0.045)) : q.at(t, q.half), A = outer(a), B = outer(b);
 w.top([A, B, inner(b), inner(a)], 0.112, sidewalk), w.face([pt(A, -0.06), pt(B, -0.06), pt(B, 0.112), pt(A, 0.112)], 8948097);
}
function channel(w, q, t, side) {
 const n = q.half * side, f = (u, v) => q.at(t + v, n + (u - 0.32) * side); w.rect(f, 0, 0, 0.37, 0.79, 0.077, seal), w.rect(f, 0, 0, 0.31, 0.71, 0.083, 2370608);
 for (let j = -4; j <= 4; j++) w.rect(f, 0, j * 0.071, 0.3, 0.018, 0.09, 7567221); w.rect(f, 0.095, 0, 0.015, 0.72, 0.092, 7567221);
}
function pairedFootway(w, q) {
 const n = Math.ceil(q.length / 1.12), h = q.half; for (let i = 0; i < n; i++) {
  const a = q.length * i / n, b = q.length * (i + 1) / n; split(q, a, b, (u, v) => {
   span(w, q, u, v, -h, h, 0.026, 7565153);
   for (const side of [-1, 1]) { const A = q.at(u, h * side), B = q.at(v, h * side); w.face([pt(A, -0.096), pt(A, 0.026), pt(B, 0.026), pt(B, -0.096)], 8419429); }
  }), split(q, a + 0.014, b - 0.014, (u, v) => {
   for (const side of [-1, 1])
    span(w, q, u, v, 0.014 * side, (h - 0.022) * side, 0.037, 11906976, 0.94 + hash(2 * i + side / 2 + 0.5) * 0.09);
  });
 }
}
function courtWalkEdge(w, A, B, y, side) {
 if (!(B[1] < 26))
  if (B[1] - A[1] > 3.2) {
   const mid = A.map((v, i) => Math.fround((v + B[i]) / 2)); courtWalkEdge(w, A, mid, y, side), courtWalkEdge(w, mid, B, y, side);
  } else {
   const wall = [pt(A, -0.096), pt(B, -0.096), pt(B, y), pt(A, y)]; w.face(side > 0 ? wall.reverse() : wall, 8419429);
  }
}
function surfacePath(w, index, q) {
 if(q.id==="p-q-drive")drawNorthDriveEnd(w);
 if (q.id === "red-bricks-spine" || q.id === "cpus-to-b") return pairedFootway(w, q);
 if (w.graded && q.id === "red-bricks-avenue") w=gate3FootwayWriter(w,index.byId.get("gate3-spur"));
 const walk = q.kind === "walk", y = walk ? walkY : roadY, h = q.half, bed = w.graded && q.id === "arena-east" ? 6909036 : slate, n = q.s.length, primary = q.id === "gate1-to-library", ends = w.graded && q.id === "gate6-dropoff" ? /* @__PURE__ */ new Map() : null, start = ends ? q.nearest(q.points.at(-3)).t : 1 / 0, special = primary || q.id === "bus-loop" || q.id === "gate3-spur" || q.id === "arena-east";
 for (let i = 0; i < n - 1; i++) { const a = q.s[i], b = q.s[i + 1]; span(w, q, a, b, -h, h, y, walk || q.pedestrian?.(q.at((a+b)/2)) ? concrete : bed); }
 if (walk) {
  for (let i = 0; i < n - 1; i++) for (const side of [-1, 1])
   span(w, q, q.s[i], q.s[i + 1], (h - 0.13) * side, h * side, y + 3e-3, 9145730), w.graded && q.id === "east-gate-volley" && courtWalkEdge(w, q.at(q.s[i], h * side).map(Math.fround), q.at(q.s[i + 1], h * side).map(Math.fround), y + 3e-3, side);
  const nSlab = Math.max(1, Math.round(q.length / 2.32)); for (let k = 1; k < nSlab; k++) {
   const t = q.length * k / nSlab, A = q.at(t, -h), B = q.at(t, h), tone = 0.87 + hash(k) * 0.24, joint = (u, v) => w.line(u, v, 0.024, 0.06, 7501165, 0, tone), { x, half, rampNorth } = RIMBA_EAST_TOE;
   if (w.graded && w.lite && q.id === "rimba-north" && Math.abs(q.at(t)[1] - rampNorth - 0.2) < 0.2) {
    const dx = B[0] - A[0], dz = B[1] - A[1], edge2 = half - 0.07, [u, v] = [(x - edge2 - A[0]) / dx, (x + edge2 - A[0]) / dx].sort((a, b) => a - b), at = (f) => [A[0] + dx * f, A[1] + dz * f];
    if (u > 0 && v < 1) { joint(A, at(u)), joint(B, at(v)); continue; }
   }
   joint(A, B);
  }
  return;
 }
 for (let i = 0; i < n - 1; i++) {
  const a = q.s[i], b = q.s[i + 1], m = q.at(0.5 * (a + b)), segment = q.id === "dtar-north" && w.lite ? 7 : q.id === "gate6-dropoff" ? 5.8 : special ? nearGate(m) ? 0.72 : 1.8 : w.lite && b - a > 12 ? 2.9 : 2.2, count = Math.max(1, Math.round((b - a) / segment));
  for (let j = 0; j < count; j++) {
   const d = (b - a) / count, from = a + j * d, to = from + d, t = (from + to) * 0.5;
   if (primary && t < 12.6 || q.id === "bus-loop" && q.at(t)[1] >= 62 && q.at(t)[1] <= 100 || q.id === "gate1-to-gate2" && t < 9) continue;
   const gateEdge = w.graded && index.recurve && q.id === "malinja-bend" && t < publicGateStop.start; if (q.id === "malinja-bend" && t < 1.2) { gateEdge && gateShoulder(w, q, from, to); continue; }
   for (const side of [-1, 1]) for(const sl of (w.graded?parkingRoadIntervals(q,side,from,to):[[from,to,false]])) {
    const [lo,hi,open]=sl;
    if(open){span(w,q,lo,hi,h*side,(h+.29)*side,roadY,slate);span(w,q,lo,hi,(h+.29)*side,(h+Math.max(.85,q.shoulder+.20))*side,.037,0x70716a);continue;}
    {const from=lo,to=hi,t=(lo+hi)*.5;
    const point = q.at(t, h * side); if (w.graded && isRimbaParkingMouth(q.id,point[0],point[1])) continue; if (w.graded && q.id === "gate3-spur" && gate3Walk.nearest(point).distance < gate3Walk.half + 0.5 * d) continue;
    if (mouth(index, q, t, Math.max(0.34, 0.5 * d), point)) { gateEdge && side === 1 && gateShoulder(w, q, from, to); continue; }
    if (atLineOfCrossing(index, q, t, 0.5 * d + 0.18)) continue;
    const scaled = q.shoulder, painted = w.graded && q.id === "student-parking" && point[1] > 4 && point[1] < 15 || special || q.id === "gate6-dropoff" || q.id === "malinja-bend" || q.id === "tun-tan-citc" || q.id === "tun-tan-drive" || q.id === "east-campus" || q.id === "sb-front", variation = 0.9 + 0.18 * hash(j + Math.floor(a * 13)), paved = scaled > 0 && !(q.id === "gate6-dropoff" && w.lite) && !interrupted(index, q, q.at(t, side * (h + scaled * 0.62)), 0.06, "walk");
    if (paved && (span(w, q, from, to, side * (h + 0.14), side * (h + scaled + 0.2), 0.112, sidewalk, variation), nearGate(point) && j % 3 === 0 && w.line(q.at(from, side * (h + 0.24)), q.at(from, side * (h + scaled + 0.15)), 0.023, 0.115, 7566701)), painted || j % 3 === 0 || q.shoulder)
     if (ends && index.recurve && side === 1 && from >= q.length - 11.7 && to <= q.length - 5.8)
      for (let k = 0; k < 4; k++) edge( w, q, from + (to - from) * k / 4, from + (to - from) * (k + 1) / 4, h * side, k % 2 ? 3751231 : 14605520, variation, ends, paved );
     else edge(w, q, from, to, h * side, painted ? j % 2 ? 14605520 : 3751231 : 9473927, variation, t >= start ? ends : null, paved);
    q.id === "gate6-dropoff" || !special && !nearGate(point) || (span(w, q, from, to, side * (h - 0.27), side * (h - 0.037), roadY + 4e-3, 4475210, variation), (Math.round(a) + j) % 16 === 11 && d > 0.54 && channel(w, q, t, side));
    }
   }
  }
 }
 if (ends) for (const { cap, lip, c, f } of ends.values())
  w.face(cap, c, 0, f * 0.75), lip && w.face(lip, sidewalk, 0, f * 0.75);
 if (q.id === "gate6-dropoff" && w.graded && index.recurve)
  for (const d of [6.2, 9.4, 12.6, 15.8, 19, 22.2]) { const a = q.length - d - 1.05, b = q.length - d; span(w, q, a, b, -0.042, 0.042, SURFACE.paint, white, 0.93); }
 if (q.lanes < 2) return; if (primary)
  for (let t = 14; t < q.length - 1; t += 0.78) {
   const end = Math.min(q.length - 0.5, t + 0.781), m = 0.5 * (t + end);
   (q.at(m)[1]< -6 || q.at(m)[1]>21) && stationClear(index, q, m, 0.56) && split(q, t, end, (a, b) => span(w, q, a, b, h / 3 - 0.053, h / 3 + 0.053, SURFACE.paint, white));
  }
 const stride = primary ? 3.65 : q.id === "malinja-bend" ? 6.7 : 5.18; for (let t = primary ? 14 : 2.2; t < q.length - 1; t += stride) {
  const n2 = Math.min(t + (primary ? 1.44 : 2.13), q.length - 0.16);
  if (!stationClear(index, q, (t + n2) * 0.5, (n2 - t) * 0.5 + 0.58) || q.id === "bus-loop" && q.at(t)[1] >= 61 && q.at(t)[1] <= 100) continue; const z = q.at(t)[1], u = primary && (z < -6 || z > 21) ? -h / 3 : 0;
  split(q, t, n2, (a, b) => span(w, q, a, b, u - 0.051, u + 0.051, 0.08, white, 0.85 + 0.12 * hash(Math.floor(t * 100))));
 }
}
function stripes(w, index) {
 for (const item of index.crossings) {
  const { road: q, width, t, id } = item, h = q.half, nt = Math.round((q.width - 0.26) / 0.9), dir = q.dir(t), f = frame(q.at(t), Math.atan2(dir[0], dir[1])); if (!(w.graded && id === "kkb-canopy")) {
   if (w.graded && id === "cafeteria-west") {
    for (const [i, v] of [-8.2, -6.85, -5.35, -3.85].entries())
     w.rect(f, 1.24, v, 2.44, 0.154, 0.087, 13682344, 0, 0.62 + 0.045 * i);
    for (let i = -3; i <= 3; i++)
     w.top([f(i * 0.69 - 0.24, -2.14), f(i * 0.69 + 0.22, -2.14), f(i * 0.69 + 0.41, -1.68), f(i * 0.69 - 0.06, -1.68)], 0.092, 12689738, 0, 0.67 + 0.19 * hash(84 + i));
    w.rect(f, 1.53, -6.09, 0.55, 0.46, 0.089, 7039843), w.rect(f, 1.53, -6.09, 0.47, 0.38, 0.091, 9605765); for (const side of [-1, 1])
     w.rect(f, (h + 0.51) * side, 0, 0.92, width, 0.091, 11249046), w.rect(f, (h + 0.55) * side, 0.048, 0.43, Math.min(1.8, width), 0.094, 12033129);
    continue;
   }
   if (id === "citc-porch") { for (let i = -2; i <= 2; i++) w.rect(f, i * 0.99, 0, 0.535, width, 0.087, 14276299, 0, 0.84 + 0.09 * hash(i + 87)); continue; }
   for (let i = 0; i < nt; i++) { const pos = (i + 0.5) * (q.width - 0.26) / nt - h + 0.13; w.rect(f, pos, 0, 0.44, width, 0.087, 14604740, 0, 0.8 + 0.185 * hash(i + 57)); }
   for (const side of [-1, 1]) {
    w.rect(f, (h + 0.51) * side, 0, 0.92, width, 0.091, 11249046), w.rect(f, (h + 0.52) * side, 0, 0.45, Math.min(2.68, width), 0.095, 13080912); const fast = id === "bayu-covered";
    for (let i = 0; i < 12; i++) w.rect(f, (h + 0.52) * side, (i - 5.5) * 0.217, 0.37, 0.025, 0.1, 13675109);
    if (fast) for (let i = -14; i <= 14; i++) for (let k = -1; k <= 1; k++) w.rect(f, (h + 0.52 + k * 0.135) * side, i * 0.092, 0.035, 0.035, 0.102, 15385208);
   }
  }
 }
}
function arrow(w, f, x, z, length, dir = 1, side = !1, paint = white) {
 const s = length / 3, y = paint === yellow ? 0.112 : 0.094, local = (u, v) => f(x + u * s, z + v * s * dir);
 w.rect(local, 0, -0.32, 0.17, 2.4, y, paint), w.top([local(-0.62, 0.53), local(0, 1.58), local(0.62, 0.53)], y + 2e-3, paint), side && (w.line(local(0, 0.15), local(-0.84, 0.15), 0.16 * s, y + 3e-3, paint), w.top([local(-0.62, -0.21), local(-1.21, 0.15), local(-0.62, 0.51)], y + 4e-3, paint));
}
function band(w, f, x, z, length, span2, y) {
 const step = 0.98 * (length / 9.45), n = Math.floor(length / step); for (let i = 0; i < n; i++) {
  const u = x - length / 2 + i * step;
  w.top([f(u, z - span2 / 2), f(u + step * 0.47, z - span2 / 2), f(u + step * 1.14, z + span2 / 2), f(u + step * 0.67, z + span2 / 2)], y, yellow, 0, 0.82 + 0.14 * hash(i + 13));
 }
}
import { mainCross } from "../block-l/placement.mjs";
function innerJunction(w) {
 const f = gateLocal; w.top([f(-12, -7.55), f(12, -7.55), f(8.26, -17.93), f(-8.16, -17.93)], 0.073, slate); const a = -8.14, b = 7.95, c = -16.86, d = -9.6;
 for (const [x, z, u, v] of [[a, c, b, c], [b, c, b, d], [b, d, a, d], [a, d, a, c], [a, c, b, d], [a, d, b, c]])
  w.line(f(x, z), f(u, v), 0.172, 0.093, yellow);
 band(w, f, 0, -8.19, 16.16, 0.89, 0.091), w.rect(f, -4.38, -7.24, 4.89, 0.126, 0.107, white), arrow(w, f, -4.46, -5.27, 2.23, -1), arrow(w, f, 4.44, -5.27, 2.23, 1); const r = frame(mainCross);
 band(w, r, 0, 6.52, 8.95, 1.45, 0.089), band(w, r, 0, -12.7, 8.95, 1.45, 0.089); for (const z of [-9.61, 11.74])
  arrow(w, r, -2.12, z, 2.71, -1, false, yellow), arrow(w, r, 2.12, z, 2.71, 1, z < 0, yellow);
 for(const side of [-1,1]) w.rect(r, -side*2.08, side*3.45, 3.78, .24, .112, white);
 w.top([f(-12.1, -7.69), f(-11.41, -15.6), f(-8.13, -15.6), f(-8.12, -7.69)], 0.077, slate);
}
function forecourt(w, index) {
 const f = frame([-92.6, 120]); for (const z of [-6.71, -1.37]) w.rect(f, 0, z, 4.86, 0.35, 0.091, yellow); arrow(w, f, 0, -4.12, 2.51, -1), arrow(w, f, 0, 3.95, 2.36, -1);
 const q = index.byId.get("bus-loop"); for (const u of [-0.104, 0.104]) split(q, q.length - 11.07, q.length - 0.65, (a, b) => span(w, q, a, b, u - 0.039, u + 0.039, 0.093, yellow));
 const g = frame([-92.6, 129.23]); band(w, g, 0, 0, 6.45, 1.27, 0.098), arrow(w, g, -1.48, 3.68, 2.37, 1, !0), arrow(w, g, 1.39, 3.68, 2.32, -1); const k = frame([-83.6, 102.85]);
 band(w, k, 0, 0, 6.45, 1.46, 0.094); const m = frame([-127.25, 53.04], Math.PI / 2); for (const side of [-1, 1])
  w.rect(m, 0, side * 2.34, 3.71, 0.18, 0.089, yellow), arrow(w, m, 0, side * 5.52, 2.1, 1);
}
function streetMarkings(w, index) {
 const f = (u, v) => streetPoint(u, v); band(w, (u, v) => f(26.7 + v, u + 0.15), 0, 0, 10.7, 1.86, 0.095); for (let i = 0; i < 4; i++)
  for (const s of [-1, 1]) w.rect(f, 26.7 + s * (3.8 + 2.75 * i), s * 2.5, 0.34, 4.74, 0.096, yellow);
 for (const side of [-1, 1]) for (const [low, high] of [[-77, -15], [15.34, 37.7]]) {
  const outer = side * (side > 0 ? 7.83 : 7.9), inner = side * (side > 0 ? 5.42 : 5.55), stalls = Math.floor((high - low) / 5.6); for (let j = 0; j < stalls; j++) {
   const x = low + j * (high - low) / stalls; w.line(f(x, outer), f(x, inner), 0.072, 0.102, 12559718), w.line(f(x - 0.24, inner), f(x + 0.57, inner), 0.072, 0.102, 12559718);
  }
 }
 if (index.recurve) {
  const q = index.byId.get("malinja-bend"), { start, end, station } = publicGateStop, edge2 = q.half - 0.26, lane = q.half - 2.75;
  for (const s of [start, end]) w.line(q.at(s, edge2), q.at(s, lane), 0.108, 0.092, yellow); for (const s of [start + 0.18, end - 0.18]) w.line(q.at(s, edge2), q.at(s, lane), 0.074, 0.092, yellow);
  for (let i = 0; i < 6; i++) w.line(q.at(start + 2.24 * i, lane), q.at(start + 2.24 * i + 1.11, lane), 0.094, 0.092, yellow);
  const glyphs = [["1110", "1001", "1110", "1001", "1001", "1110"], ["0110", "1001", "1001", "1111", "1001", "1001"], ["1111", "1000", "1110", "0001", "0001", "1111"]];
  for (let l = 0; l < glyphs.length; l++) for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
   if (glyphs[l][i][j] === "0") continue; const u = lane + 0.38 + l * 0.54 + j * 0.111, dist = station - 0.6 + i * 0.195; span(w, q, dist, dist + 0.197, u, u + 0.113, 0.092, yellow);
  }
 }
}
function westWalkEdge(w) {
 w.top([[-121.54 - 0.7, 24.76], [-121.54 - 0.7, 25.5], [-121.54, 25.5], [-121.54, 24.76]], 0.027, 10656652);
 function lip(x0, z0, x1, z1, top = 0.055) {
  const count = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.2);
  for (let i = 0; i < count; i++) { const at = (k, h) => [x0 + (x1 - x0) * k / count, h, z0 + (z1 - z0) * k / count]; w.face([at(i, 1e-3), at(i, top), at(i + 1, top), at(i + 1, 1e-3)], 8682861); }
 }
 lip(-121.54, 1.7, -121.54, 25.02), lip(-121.54, 25.02, -121.54, 25.5, 0.027), lip(-121.54, 1.7, -119.39, 1.7), lip(-119.39, 1.7, -119.39, 2.94);
}
function createSurfaces(w, index) {
 if(index.recurve) drawArenaDrive(w);
 w.graded && (westWalkEdge(w), drawDkApron(w, index)); for (const road of index.lines) surfacePath(w, index, road); stripes(w, index), innerJunction(w), streetMarkings(w, index), forecourt(w, index);
}
export { SURFACE, createSurfaces };
