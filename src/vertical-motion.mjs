import { bounds, radius } from "./motion.mjs";
import { finite, buildObbGrid, queryObbCell } from "./math-util.mjs";
const EPS = 1e-5, R2 = radius * radius;
function rect(raw) {
 const { x, z, w, d, yaw = 0 } = raw; if (![x, z, w, d, yaw].every(finite) || w <= 0 || d <= 0) throw Error("Invalid vertical footprint");
 return { ...raw, x, z, w, d, hw: w * 0.5, hd: d * 0.5, yaw, rot: yaw !== 0, c: Math.cos(yaw), s: Math.sin(yaw) };
}
function createSupportField({ ground = () => 0, surfaces = [] } = {}) {
 if (typeof ground != "function" || !Array.isArray(surfaces)) throw Error("Bad support field"); const ids = /* @__PURE__ */ new Set(["ground"]), all = surfaces.map((s, order) => {
  if (typeof s.id != "string" || !s.id || ids.has(s.id) || !finite(s.y)) throw Error("Invalid or duplicate floor ID"); const slopeX = s.slopeX ?? 0, slopeZ = s.slopeZ ?? 0;
  if (![slopeX, slopeZ].every(finite) || Math.hypot(slopeX, slopeZ) > 1.1) throw Error("Invalid floor slope"); return ids.add(s.id), rect({ ...s, order, slopeX, slopeZ, priority: s.priority ?? 0 });
 }), grid = all.length ? buildObbGrid(all, 8, EPS) : null; return Object.freeze({
  ids: Object.freeze([...ids]),
  at(x, z) {
   if (!finite(x) || !finite(z)) return []; const list = [], base = ground(x, z); if (finite(base) && list.push({ id: "ground", y: base, priority: -1 }), !grid) return list;
   const local = queryObbCell(grid, x, z), big = grid.big; if (!local && !big) return list; const scan = local && big ? [...local, ...big].sort((a, b) => a.idx - b.idx) : local || big;
   for (let i = 0; i < scan.length; i++) {
    const e = scan[i], dx = x - e.x, dz = z - e.z, u = e.rot ? e.c * dx - e.s * dz : dx, v = e.rot ? e.s * dx + e.c * dz : dz; if (Math.abs(u) > e.hw + EPS || Math.abs(v) > e.hd + EPS) continue;
    const r = e.raw, y = r.y + r.slopeX * dx + r.slopeZ * dz;
    finite(y) && (r.replacesGround === !0 && list[0]?.id === "ground" && list.shift(), list.push({ id: r.id, y, priority: r.priority, stair: r.stair === !0 }));
   }
   return list;
  }
 });
}
function createVerticalMover({ field, colliders = [], stepUp = 0.235, stepDown = 0.255, bodyHeight = 1.76, maxIncrement = 0.1, maxContinuousSlope = 0.8, world = bounds } = {}) {
 if (!field || typeof field.at != "function") throw Error("Missing support field");
 if (![stepUp, stepDown, bodyHeight, maxIncrement, maxContinuousSlope].every((n) => finite(n) && n > 0)) throw Error("Invalid movement limit");
 if (!world || ![world.left, world.right, world.near, world.far].every(finite) || world.left >= world.right || world.near >= world.far) throw Error("Invalid movement world bounds");
 const solids = colliders.map((b) => {
  const r = rect(b), minY = r.minY ?? -1 / 0, maxY = r.maxY ?? 1 / 0; if (minY >= maxY || Number.isNaN(minY) || Number.isNaN(maxY)) throw Error("Malformed collision vertical range");
  return { ...r, minY, maxY };
 }), grid = solids.length ? buildObbGrid(solids, 8, radius) : null;
 function blocked(list, x, y, z, height) {
  for (let i = 0; i < list.length; i++) {
   const b = list[i]; if (y >= b.maxY - EPS || y + height <= b.minY + EPS) continue;
   const dx = x - b.x, dz = z - b.z, u = b.rot ? b.c * dx - b.s * dz : dx, v = b.rot ? b.s * dx + b.c * dz : dz, xx = Math.abs(u) - b.hw, zz = Math.abs(v) - b.hd, ox = xx > 0 ? xx : 0, oz = zz > 0 ? zz : 0;
   if (ox * ox + oz * oz < R2) return !0;
  }
  return !1;
 }
 function open(x, y, z, height = bodyHeight) {
  if (![x, y, z, height].every(finite) || height <= 0 || x < world.left + radius || x > world.right - radius || z < world.near + radius || z > world.far - radius) return !1; if (!grid) return !0;
  const bs = queryObbCell(grid, x, z); return !(bs && blocked(bs, x, y, z, height) || grid.big && blocked(grid.big, x, y, z, height));
 }
 const set = (p, x, z, s) => { p.x = x, p.z = z, p.y = s.y, p.supportId = s.id; }, heightOf = (p, h) => finite(h) && h > 0 ? h : finite(p.bodyHeight) && p.bodyHeight > 0 ? p.bodyHeight : bodyHeight;
 function place(p, { x, z, id, y, bodyHeight: height } = {}) {
  if (!p || !finite(x) || !finite(z) || y !== void 0 && !finite(y)) return !1;
  const support = field.at(x, z).filter((s) => id !== void 0 ? s.id === id : y !== void 0 ? Math.abs(s.y - y) < 0.04 : s.id === "ground").find((s) => open(x, s.y, z, heightOf(p, height)));
  return !support || y !== void 0 && Math.abs(support.y - y) >= 0.04 ? !1 : (set(p, x, z, support), !0);
 }
 function advance(p, x, z) {
  const distance = Math.hypot(x - p.x, z - p.z), options = field.at(x, z).filter((s2) => s2.y >= p.y - stepDown - EPS && s2.y <= p.y + stepUp + EPS && (s2.id !== p.supportId || Math.abs(s2.y - p.y) <= (s2.stair ? 1.1 : maxContinuousSlope) * distance + EPS));
  options.sort((a, b) => b.priority - a.priority || +(b.id === p.supportId) - +(a.id === p.supportId) || Math.abs(a.y - p.y) - Math.abs(b.y - p.y) || b.y - a.y);
  const s = options.find((t) => open(x, t.y, z, heightOf(p))); return s ? (set(p, x, z, s), !0) : !1;
 }
 function move(p, dx, dz, _dt) {
  if (!p || ![p.x, p.z, p.y, dx, dz].every(finite)) return p; const length = Math.hypot(dx, dz); if (length < EPS || length > 128) return p;
  const n = Math.ceil(length / maxIncrement), sx = dx / n, sz = dz / n; for (let i = 0; i < n; i++)
   advance(p, p.x + sx, p.z + sz) || (Math.abs(sx) > EPS && advance(p, p.x + sx, p.z), Math.abs(sz) > EPS && advance(p, p.x, p.z + sz));
  return p;
 }
 return Object.freeze({ field, open, place, move });
}
export { createSupportField, createVerticalMover };
