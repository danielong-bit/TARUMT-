import { bounds, radius } from "./motion.mjs";
import { finite, buildObbGrid, queryObbCell } from "./math-util.mjs";
const EPS = 1e-5, R2 = radius * radius;
function rect(raw) {
 const { x, z, w, d, yaw = 0 } = raw; if (![x, z, w, d, yaw].every(finite) || w <= 0 || d <= 0) throw Error("Invalid vertical footprint");
 return { ...raw, x, z, w, d, hw: w * 0.5, hd: d * 0.5, yaw, rot: yaw !== 0, c: Math.cos(yaw), s: Math.sin(yaw) };
}
function createSupportField({ ground = () => 0, surfaces = [], pavement = null } = {}) {
 if (typeof ground != "function" || !Array.isArray(surfaces)) throw Error("Bad support field"); const ids = /* @__PURE__ */ new Set(["ground"]), all = surfaces.map((s, order) => {
  if (typeof s.id != "string" || !s.id || ids.has(s.id) || !finite(s.y)) throw Error("Invalid or duplicate floor ID"); const slopeX = s.slopeX ?? 0, slopeZ = s.slopeZ ?? 0;
  if (![slopeX, slopeZ].every(finite) || Math.hypot(slopeX, slopeZ) > 1.1) throw Error("Invalid floor slope"); return ids.add(s.id), rect({ ...s, order, slopeX, slopeZ, priority: s.priority ?? 0 });
 }), grid = all.length ? buildObbGrid(all, 8, EPS) : null; return Object.freeze({
  ids: Object.freeze([...ids]),
  at(x, z) {
   if (!finite(x) || !finite(z)) return []; const list = [], base = ground(x, z); if (finite(base) && list.push(pavement?.at(x,z,base) ?? { id: "ground", y: base, priority: -1 }), !grid) return list;
   const local = queryObbCell(grid, x, z), big = grid.big; if (!local && !big) return list;
   let scan;
   if (local && big) {
    scan = []; let i = 0, j = 0;
    while (i < local.length && j < big.length) scan.push(local[i].idx <= big[j].idx ? local[i++] : big[j++]);
    while (i < local.length) scan.push(local[i++]);
    while (j < big.length) scan.push(big[j++]);
   } else scan = local || big;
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
 function blocked(list, x, y, z, height, sight = false) {
  for (let i = 0; i < list.length; i++) {
   const b = list[i]; if (y >= (sight && finite(b.raw.sightMaxY) ? b.raw.sightMaxY : b.maxY) - EPS || y + height <= b.minY + EPS) continue;
   const dx = x - b.x, dz = z - b.z, u = b.rot ? b.c * dx - b.s * dz : dx, v = b.rot ? b.s * dx + b.c * dz : dz, xx = Math.abs(u) - b.hw, zz = Math.abs(v) - b.hd, ox = xx > 0 ? xx : 0, oz = zz > 0 ? zz : 0;
   if (ox * ox + oz * oz < R2) return !0;
  }
  return !1;
 }
 function open(x, y, z, height = bodyHeight, sight = false) {
  if (![x, y, z, height].every(finite) || height <= 0 || x < world.left + radius || x > world.right - radius || z < world.near + radius || z > world.far - radius) return !1; if (!grid) return !0;
  const bs = queryObbCell(grid, x, z); return !(bs && blocked(bs, x, y, z, height, sight) || grid.big && blocked(grid.big, x, y, z, height, sight));
 }
 const set = (p, x, z, s) => { p.x = x, p.z = z, p.y = s.y, p.supportId = s.id; p.groundSkin = s.groundSkin || 0; }, heightOf = (p, h) => finite(h) && h > 0 ? h : finite(p.bodyHeight) && p.bodyHeight > 0 ? p.bodyHeight : bodyHeight;
 const opts = [];
 function better(a, b, sid, py) {
  if (a.priority !== b.priority) return a.priority > b.priority;
  const sa = a.id === sid, sb = b.id === sid;
  if (sa !== sb) return sa;
  const da = Math.abs(a.y - py), db = Math.abs(b.y - py);
  if (da !== db) return da < db;
  return a.y > b.y;
 }
 function place(p, { x, z, id, y, bodyHeight: height } = {}) {
  if (!p || !finite(x) || !finite(z) || y !== void 0 && !finite(y)) return !1;
  const list = field.at(x, z), h = heightOf(p, height);
  for (let i = 0; i < list.length; i++) {
   const s = list[i];
   if (!(id !== void 0 ? s.id === id : y !== void 0 ? Math.abs(s.y - y) < 0.04 : s.id === "ground")) continue;
   if (!open(x, s.y, z, h)) continue;
   return y !== void 0 && Math.abs(s.y - y) >= 0.04 ? !1 : (set(p, x, z, s), !0);
  }
  return !1;
 }
 function advance(p, x, z, extraOpen) {
  const distance = Math.hypot(x - p.x, z - p.z), py = p.y, sid = p.supportId, lo = py - stepDown - EPS, hi = py + stepUp + EPS;
  const list = field.at(x, z);
  opts.length = 0;
  for (let i = 0; i < list.length; i++) {
   const s2 = list[i];
   if (s2.y >= lo && s2.y <= hi && (s2.id !== sid || (s2.groundSkin || 0)!==(p.groundSkin||0) || Math.abs(s2.y - py) <= (s2.stair ? 1.1 : maxContinuousSlope) * distance + EPS)) opts.push(s2);
  }
  const n = opts.length;
  if (!n) return !1;
  const h = heightOf(p);
  if (n === 1) return open(x, opts[0].y, z, h) && (!extraOpen || extraOpen(x, opts[0].y, z, h)) ? (set(p, x, z, opts[0]), !0) : !1;
  for (let k = 0; k < n; k++) {
   let best = k;
   for (let i = k + 1; i < n; i++) if (better(opts[i], opts[best], sid, py)) best = i;
   const s = opts[best];
   if (open(x, s.y, z, h) && (!extraOpen || extraOpen(x, s.y, z, h))) return set(p, x, z, s), !0;
   if (best !== k) opts[best] = opts[k];
  }
  return !1;
 }
 // A straight input into an angled wall has no second world axis to try.
 // Project onto the contacted face, then recheck support and all blockers.
 function slideFace(list,p,sx,sz,extraOpen){
  if(!list)return false;
  for(const b of list){
   if(!b.rot||p.y>=b.maxY-EPS||p.y+heightOf(p)<=b.minY+EPS)continue;
   const dx=p.x+sx-b.x,dz=p.z+sz-b.z;
   const u=Math.abs(b.c*dx-b.s*dz)-b.hw,v=Math.abs(b.s*dx+b.c*dz)-b.hd;
   if(u>0&&v>0||Math.max(u,v)>=radius)continue;
   const tx=u>v?b.s:b.c,tz=u>v?b.c:-b.s,d=sx*tx+sz*tz;
   if(Math.abs(d)>EPS&&advance(p,p.x+d*tx,p.z+d*tz,extraOpen))return true;
  }
  return false;
 }
 function move(p, dx, dz, _dt, extraOpen, manual=false) {
  if (!p || ![p.x, p.z, p.y, dx, dz].every(finite)) return p; const length = Math.hypot(dx, dz); if (length < EPS || length > 128) return p;
  const n = Math.ceil(length / maxIncrement), sx = dx / n, sz = dz / n; for (let i = 0; i < n; i++) {
   if(advance(p,p.x+sx,p.z+sz,extraOpen))continue;
   if(manual&&grid&&(slideFace(queryObbCell(grid,p.x+sx,p.z+sz),p,sx,sz,extraOpen)||slideFace(grid.big,p,sx,sz,extraOpen)))continue;
   if(Math.abs(sx)>EPS&&Math.abs(sz)>EPS){
    advance(p,p.x+sx,p.z,extraOpen);
    advance(p,p.x,p.z+sz,extraOpen);
   }
  }
  return p;
 }
 return Object.freeze({ field, open, openSight: (x,y,z,height) => open(x,y,z,height,true), place, move });
}
export { createSupportField, createVerticalMover };
