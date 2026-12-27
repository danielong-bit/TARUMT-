import { ROAD_NETWORK, ROAD_CROSSINGS, streetPoint } from "./campus-road-plan.mjs";
import { finite, clamp, cellKey } from "../math-util.mjs";
const EPS = 1e-5, dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const turn = (a, b, c) => Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]));
function roundCenterline(pts, rad = 4, outer = 0) {
 const out = [pts[0]], put = (q) => { dist(out.at(-1), q) > EPS && out.push(q); };
 for (let i = 1; i + 1 < pts.length; i++) {
  const a = pts[i - 1], b = pts[i], c = pts[i + 1], d1 = dist(a, b), d2 = dist(b, c), bd = turn(a, b, c), v = Math.abs(bd);
  if (Math.min(d1, d2) < EPS || v < .017 || rad <= 0) { put(b); continue; }
  const tn = Math.tan(v * .5), ct = Math.min(.46 * d1, .46 * d2, Math.max(rad, outer + .32) * tn), lf = mix(b, a, ct / d1), rt = mix(b, c, ct / d2), r = ct / tn, sd = Math.sign(bd);
  if (r < outer + .32) { put(b); continue; }
  const dx = sd * r * (b[1] - a[1]) / d1, dz = -sd * r * (b[0] - a[0]) / d1, n = clamp(Math.ceil(v / .18), 3, 16); put(lf);
  for (let k = 1; k < n; k++) { const th = bd * k / n, co = Math.cos(th) - 1, si = Math.sin(th); put([lf[0] + dx * co - dz * si, lf[1] + dx * si + dz * co]); }
  put(rt);
 }
 return put(pts.at(-1)), out;
}
function makeCurve(spec) {
 const p = roundCenterline(spec.points, spec.round, spec.width / 2 + (spec.shoulder || 0)), s = [0], vec = [];
 for (let i = 0; i < p.length - 1; i++) { const l = dist(p[i], p[i + 1]); l <= EPS || (s.push(s.at(-1) + l), vec.push([(p[i + 1][0] - p[i][0]) / l, (p[i + 1][1] - p[i][1]) / l])); }
 if (!vec.length) { const q = p[0] ?? [0, 0]; return { ...spec, p: [q], s: [0], n: [[0, -1]], length: 0, at: () => [q[0], q[1]], nearest: (pt) => ({ t: 0, distance: dist(pt, q) }), dir: () => [1, 0], half: spec.width / 2 }; }
 const n = p.map((_, i) => {
  const a = vec[Math.max(0, i - 1)], b = vec[Math.min(i, vec.length - 1)], nx = a[1] + b[1], nz = -(a[0] + b[0]);
  if (nx * nx + nz * nz < 1e-10) return [a[1], -a[0]];
  const f = 1 / Math.max(.65, 1 + a[0] * b[0] + a[1] * b[1]); return [nx * f, nz * f];
 }), length = s.at(-1);
 const idxOf = (t) => { if (!finite(t) || t <= 0) return 0; let i = 0, j = s.length - 1; while (i + 1 < j) { const m = i + j >>> 1; s[m] <= t ? i = m : j = m; } return Math.min(i, vec.length - 1); };
 const at = (t, u = 0) => {
  const ct = finite(t) ? clamp(t, 0, length) : 0, cu = finite(u) ? u : 0, i = idxOf(ct), sp = s[i + 1] - s[i], f = sp > 0 ? (ct - s[i]) / sp : 0;
  return [p[i][0] + (p[i + 1][0] - p[i][0]) * f + (n[i][0] + (n[i + 1][0] - n[i][0]) * f) * cu, p[i][1] + (p[i + 1][1] - p[i][1]) * f + (n[i][1] + (n[i + 1][1] - n[i][1]) * f) * cu];
 };
 const nearest = (q) => {
  let d = Infinity, t = 0;
  for (let i = 0; i < vec.length; i++) { const dx = q[0] - p[i][0], dz = q[1] - p[i][1], a = clamp(dx * vec[i][0] + dz * vec[i][1], 0, s[i + 1] - s[i]), dd = (dx - vec[i][0] * a) ** 2 + (dz - vec[i][1] * a) ** 2; dd < d && (d = dd, t = s[i] + a); }
  return { t, distance: Math.sqrt(d) };
 };
 return { ...spec, p, s, n, length, at, nearest, dir: (t) => vec[idxOf(t)], half: spec.width / 2 };
}
const CELL = 18, PAD = 6.8;
function createRoadIndex({ recurve = false, includeExisting = true } = {}) {
 const lines = ROAD_NETWORK.map((q) => q.extension && !recurve ? makeCurve({ ...q, points: q.points.slice(8), width: 9.6 }) : makeCurve(q));
 const byId = new Map(lines.map((q) => [q.id, q])), cells = new Map(), segs = [];
 const all = includeExisting ? [...lines, makeCurve({ id: "existing-jalan-malinja", kind: "road", width: 16.15, points: [streetPoint(-91), streetPoint(recurve ? 38 : 87)], round: 0 })] : lines;
 for (const q of all) for (let i = 0; i + 1 < q.p.length; i++) {
  const a = q.p[i], b = q.p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], d2 = dx * dx + dz * dz; if (d2 <= 1e-12) continue;
  const k = { q, i, kind: q.pedestrian?.(mix(a, b, .5)) ? "walk" : q.kind, x: a[0], z: a[1], dx, dz, inv: 1 / d2 }, r = q.half + PAD; segs.push(k);
  for (let cx = Math.floor((Math.min(a[0], b[0]) - r) / CELL), ex = Math.floor((Math.max(a[0], b[0]) + r) / CELL); cx <= ex; cx++)
   for (let cz = Math.floor((Math.min(a[1], b[1]) - r) / CELL), ez = Math.floor((Math.max(a[1], b[1]) + r) / CELL); cz <= ez; cz++) {
    const code = cellKey(cx, cz); let list = cells.get(code); list || cells.set(code, list = []); list.push(k);
   }
 }
 const scan = (list, px, pz, m, skip, kind) => {
  for (let i = 0; i < list.length; i++) {
   const a = list[i]; if (a.q === skip || a.q.id === skip || kind && a.kind !== kind) continue;
   const lim = a.q.half + m; if (lim <= 0) continue;
   const dx = px - a.x, dz = pz - a.z, t = clamp((dx * a.dx + dz * a.dz) * a.inv, 0, 1);
   if ((dx - a.dx * t) ** 2 + (dz - a.dz * t) ** 2 < lim * lim) return a.q;
  }
  return false;
 };
 const near = (p, m = 0, skip = null, kind = null) => {
  const px = p?.[0], pz = p?.[1]; if (!finite(px) || !finite(pz) || !finite(m)) return false;
  const cx = Math.floor(px / CELL), cz = Math.floor(pz / CELL);
  if (m <= PAD) { const l = cells.get(cellKey(cx, cz)); return l ? scan(l, px, pz, m, skip, kind) : false; }
  const rg = Math.ceil((m - PAD) / CELL); if (rg > 6) return scan(segs, px, pz, m, skip, kind);
  for (let i = cx - rg; i <= cx + rg; i++) for (let j = cz - rg; j <= cz + rg; j++) { const l = cells.get(cellKey(i, j)); if (l) { const h = scan(l, px, pz, m, skip, kind); if (h) return h; } }
  return false;
 };
 const crossings = ROAD_CROSSINGS.map((c) => { const road = byId.get(c.road), { t, distance } = road.nearest(c.at); return { ...c, road, t, distance, p: road.at(t) }; });
 const surface = (x, z) => { if (!finite(x) || !finite(z)) return null; const l = cells.get(cellKey(Math.floor(x / CELL), Math.floor(z / CELL))); return l ? scan(l, x, z, 0, null, "road") ? "asphalt" : scan(l, x, z, 0, null, "walk") ? "tile" : null : null; };
 return { near, crossings, lines, byId, surface, recurve };
}
export { clamp, createRoadIndex, dist, makeCurve, mix, roundCenterline };
