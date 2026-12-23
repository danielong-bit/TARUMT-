import { ROAD_NETWORK, ROAD_CROSSINGS, streetPoint } from "./campus-road-plan.mjs";
import { finite, clamp, cellKey } from "../math-util.mjs";
const EPS = 1e-5, dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], turn = (a, b, c) => Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]));
function roundCenterline(points, radius = 4, outer = 0) {
 const out = [points[0]], put = (q) => { dist(out.at(-1), q) > EPS && out.push(q); }; for (let i = 1; i + 1 < points.length; i++) {
  const [a, b, c] = [points[i - 1], points[i], points[i + 1]], d1 = dist(a, b), d2 = dist(b, c), bend = turn(a, b, c), v = Math.abs(bend);
  if (Math.min(d1, d2) < EPS || v < 0.017 || radius <= 0) { put(b); continue; }
  const tangent = Math.tan(v * 0.5), cut = Math.min(0.46 * d1, 0.46 * d2, Math.max(radius, outer + 0.32) * tangent), right = mix(b, c, cut / d2), left = mix(b, a, cut / d1), r = cut / tangent, side = Math.sign(bend);
  if (r < outer + 0.32) { put(b); continue; }
  const dx = side * r * (b[1] - a[1]) / d1, dz = -side * r * (b[0] - a[0]) / d1, n = clamp(Math.ceil(v / 0.18), 3, 16); put(left);
  for (let k = 1; k < n; k++) { const th = bend * k / n, co = Math.cos(th) - 1, si = Math.sin(th); put([left[0] + dx * co - dz * si, left[1] + dx * si + dz * co]); }
  put(right);
 }
 return put(points.at(-1)), out;
}
function makeCurve(spec) {
 const p = roundCenterline(spec.points, spec.round, spec.width / 2 + (spec.shoulder || 0)), s = [0], vec = [];
 for (let i = 0; i < p.length - 1; i++) { const len = dist(p[i], p[i + 1]); len <= EPS || (s.push(s.at(-1) + len), vec.push([(p[i + 1][0] - p[i][0]) / len, (p[i + 1][1] - p[i][1]) / len])); }
 if (!vec.length) {
  const q = p[0] ?? [0, 0];
  return { ...spec, p: [q], s: [0], n: [[0, -1]], length: 0, at: () => [q[0], q[1]], nearest: (pt) => ({ t: 0, distance: dist(pt, q) }), dir: () => [1, 0], half: spec.width / 2 };
 }
 const n = p.map((_, i) => {
  const a = vec[Math.max(0, i - 1)], b = vec[Math.min(i, vec.length - 1)], nx = a[1] + b[1], nz = -(a[0] + b[0]); if (nx * nx + nz * nz < 1e-10) return [a[1], -a[0]];
  const f = 1 / Math.max(0.65, 1 + a[0] * b[0] + a[1] * b[1]); return [nx * f, nz * f];
 }), length = s.at(-1);
 function index(t) { if (!finite(t) || t <= 0) return 0; let i = 0, j = s.length - 1; for (; i + 1 < j; ) { const m = i + j >>> 1; s[m] <= t ? i = m : j = m; } return Math.min(i, vec.length - 1); }
 function at(t, u = 0) {
  const ct = finite(t) ? clamp(t, 0, length) : 0, cu = finite(u) ? u : 0, i = index(ct), span = s[i + 1] - s[i], f = span > 0 ? (ct - s[i]) / span : 0, a = p[i], b = p[i + 1], c = n[i], d = n[i + 1];
  return [a[0] + (b[0] - a[0]) * f + (c[0] + (d[0] - c[0]) * f) * cu, a[1] + (b[1] - a[1]) * f + (c[1] + (d[1] - c[1]) * f) * cu];
 }
 function nearest(q) {
  let d = 1 / 0, t = 0; for (let i = 0; i < vec.length; i++) {
   const dx = q[0] - p[i][0], dz = q[1] - p[i][1], a = clamp(dx * vec[i][0] + dz * vec[i][1], 0, s[i + 1] - s[i]), dd = (dx - vec[i][0] * a) ** 2 + (dz - vec[i][1] * a) ** 2;
   dd < d && (d = dd, t = s[i] + a);
  }
  return { t, distance: Math.sqrt(d) };
 }
 return { ...spec, p, s, n, length, at, nearest, dir: (t) => vec[index(t)], half: spec.width / 2 };
}
const CELL = 18, PAD = 6.8;
function createRoadIndex({ recurve = !1, includeExisting = !0 } = {}) {
 const lines = ROAD_NETWORK.map((q) => q.extension && !recurve ? makeCurve({ ...q, points: q.points.slice(8), width: 9.6 }) : makeCurve(q)), byId = new Map(lines.map((q) => [q.id, q])), all = includeExisting ? [...lines, makeCurve({ id: "existing-jalan-malinja", kind: "road", width: 16.15, points: [streetPoint(-91), streetPoint(recurve ? 38 : 87)], round: 0 })] : lines, cells = /* @__PURE__ */ new Map(), segs = [];
 for (const q of all)
  for (let i = 0; i + 1 < q.p.length; i++) {
   const a = q.p[i], b = q.p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], d2 = dx * dx + dz * dz; if (d2 <= 1e-12) continue; const kind = q.pedestrian?.(mix(a, b, .5)) ? "walk" : q.kind;
   const k = { q, i, kind, x: a[0], z: a[1], dx, dz, inv: 1 / d2 }; segs.push(k);
   const r = q.half + PAD, l = Math.floor((Math.min(a[0], b[0]) - r) / CELL), r0 = Math.floor((Math.max(a[0], b[0]) + r) / CELL), u = Math.floor((Math.min(a[1], b[1]) - r) / CELL), v = Math.floor((Math.max(a[1], b[1]) + r) / CELL);
   for (let cx = l; cx <= r0; cx++) for (let cz = u; cz <= v; cz++) { const code = cellKey(cx, cz); let list = cells.get(code); list || cells.set(code, list = []), list.push(k); }
  }
 function scan(list, px, pz, margin, skip, kind) {
  for (let i = 0; i < list.length; i++) {
   const a = list[i]; if (a.q === skip || a.q.id === skip || kind && a.kind !== kind) continue; const lim = a.q.half + margin; if (lim <= 0) continue;
   const dx = px - a.x, dz = pz - a.z, t = clamp((dx * a.dx + dz * a.dz) * a.inv, 0, 1); if ((dx - a.dx * t) ** 2 + (dz - a.dz * t) ** 2 < lim * lim) return a.q;
  }
  return !1;
 }
 function near(p, margin = 0, skip = null, kind = null) {
  const px = p?.[0], pz = p?.[1]; if (!finite(px) || !finite(pz) || !finite(margin)) return !1;
  if (margin <= PAD) { const list = cells.get(cellKey(Math.floor(px / CELL), Math.floor(pz / CELL))); return list ? scan(list, px, pz, margin, skip, kind) : !1; }
  const ring = Math.ceil((margin - PAD) / CELL); if (ring > 6) return scan(segs, px, pz, margin, skip, kind); const cx = Math.floor(px / CELL), cz = Math.floor(pz / CELL);
  for (let i = cx - ring; i <= cx + ring; i++) for (let j = cz - ring; j <= cz + ring; j++) {
   const list = cells.get(cellKey(i, j)); if (list) { const hit = scan(list, px, pz, margin, skip, kind); if (hit) return hit; }
  }
  return !1;
 }
 const crossings = ROAD_CROSSINGS.map((c) => { const road = byId.get(c.road), { t, distance } = road.nearest(c.at); return { ...c, road, t, distance, p: road.at(t) }; });
 function surface(x, z) {
  if (!finite(x) || !finite(z)) return null; const list = cells.get(cellKey(Math.floor(x / CELL), Math.floor(z / CELL)));
  return list ? scan(list, x, z, 0, null, "road") ? "asphalt" : scan(list, x, z, 0, null, "walk") ? "tile" : null : null;
 }
 return { near, crossings, lines, byId, surface, recurve };
}
export { clamp, createRoadIndex, dist, makeCurve, mix, roundCenterline };
