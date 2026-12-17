import { finite, buildObbGrid, queryObbCell } from "./math-util.mjs";
const bounds = { left: -316, right: 375, near: -145, far: 144 }, radius = 0.31, R2 = radius * radius, CELL = 4, gridCache = /* @__PURE__ */ new WeakMap(); let lastArr = null, lastRec = null;
function getGrid(colliders) {
 const n = colliders.length, a = colliders[0], m = colliders[n >> 1], z = colliders[n - 1], c = colliders === lastArr ? lastRec : gridCache.get(colliders);
 if (c && c.n === n && c.a === a && c.m === m && c.z === z && c.ax === a.x && c.az === a.z && c.zx === z.x && c.zz === z.z)
  return lastArr = colliders, lastRec = c, c.grid;
 const grid = buildObbGrid(colliders, CELL, radius), rec = { n, a, m, z, ax: a.x, az: a.z, zx: z.x, zz: z.z, grid }; return gridCache.set(colliders, rec), lastArr = colliders, lastRec = rec, grid;
}
function hitsList(list, x, z) {
 for (let i = 0; i < list.length; i++) {
  const b = list[i]; let u = x - b.x, v = z - b.z; if (b.rot) { const ax = u; u = b.c * u - b.s * v, v = b.s * ax + b.c * v; }
  const xx = Math.abs(u) - b.hw, zz = Math.abs(v) - b.hd, dx = xx > 0 ? xx : 0, dz = zz > 0 ? zz : 0; if (dx * dx + dz * dz < R2) return !0;
 }
 return !1;
}
function openAt(x, z, colliders) {
 if (!finite(x) || !finite(z) || x < bounds.left + radius || x > bounds.right - radius || z < bounds.near + radius || z > bounds.far - radius) return !1;
 if (!colliders || !colliders.length) return !0; if (colliders.length < 16) {
  for (let i = 0; i < colliders.length; i++) {
   const b = colliders[i]; let u = x - b.x, v = z - b.z; if (b.yaw) { const c = Math.cos(b.yaw), s = Math.sin(b.yaw), ax = u; u = c * u - s * v, v = s * ax + c * v; }
   const xx = Math.max(Math.abs(u) - b.w * 0.5, 0), zz = Math.max(Math.abs(v) - b.d * 0.5, 0); if (xx * xx + zz * zz < R2) return !1;
  }
  return !0;
 }
 const grid = getGrid(colliders), list = queryObbCell(grid, x, z); return !(list && hitsList(list, x, z) || grid.big && hitsList(grid.big, x, z));
}
function moveOnGrid(p, dx, dz, colliders) {
 if (!p || !finite(p.x) || !finite(p.z) || !finite(dx) || !finite(dz)) return p; const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.145)), sx = dx / n, sz = dz / n; for (let i = 0; i < n; i++)
  openAt(p.x + sx, p.z, colliders) && (p.x += sx), openAt(p.x, p.z + sz, colliders) && (p.z += sz);
 return p;
}
function mixAt(current, to, dt, reduce = !1) {
 return reduce ? to : !finite(current) || !finite(to) ? finite(to) ? to : 0 : !finite(dt) || dt <= 0 ? current : current > to ? Math.max(to, current - dt * 1.7) : Math.min(to, current + dt * 1.7);
}
export { bounds, mixAt, moveOnGrid, openAt, radius };
