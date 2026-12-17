import { prng, buildObbGrid, queryObbCell } from "./math-util.mjs";
const zones = [[-18, 61, 25, 16], [-35, 33, 9, 29], [-4, 55, 9, 13], [-58, -2, 11, 17], [37, 10, 13, 26]], CELL = 4, PAD = 0.12, gridCache = /* @__PURE__ */ new WeakMap();
function hits(list, x, z) {
 for (let i = 0; i < list.length; i++) {
  const q = list[i], u = x - q.x, v = z - q.z, lu = q.rot ? q.c * u - q.s * v : u, lv = q.rot ? q.s * u + q.c * v : v; if (Math.abs(lu) < q.hw + PAD && Math.abs(lv) < q.hd + PAD) return !0;
 }
 return !1;
}
function getGrid(colliders, x0, z0, x1, z1) {
 const n = colliders.length, a = colliders[0], z = colliders[n - 1], c = gridCache.get(colliders);
 if (c && c.n === n && c.a === a && c.z === z && c.x0 <= x0 && c.z0 <= z0 && c.x1 >= x1 && c.z1 >= z1) return c.grid; const grid = buildObbGrid(colliders, CELL, PAD, [x0, z0, x1, z1]);
 return gridCache.set(colliders, { n, a, z, x0, z0, x1, z1, grid }), grid;
}
function scatter(seed, zones2, count, colliders = []) {
 const r = prng(seed), result = []; let grid = null; if (colliders.length && zones2.length) {
  let x0 = 1 / 0, z0 = 1 / 0, x1 = -1 / 0, z1 = -1 / 0; for (const [cx, cz, w, d] of zones2)
   cx - w * 0.5 < x0 && (x0 = cx - w * 0.5), cx + w * 0.5 > x1 && (x1 = cx + w * 0.5), cz - d * 0.5 < z0 && (z0 = cz - d * 0.5), cz + d * 0.5 > z1 && (z1 = cz + d * 0.5);
  grid = getGrid(colliders, x0, z0, x1, z1);
 }
 for (const [cx, cz, w, d] of zones2) for (let i = 0; i < count; i++) {
  const x = cx + (r() - 0.5) * w, z = cz + (r() - 0.5) * d, radius = 0.035 + r() * 0.17, ang = r() * Math.PI * 2, kind = Math.floor(r() * 4);
  if (grid) { const list = queryObbCell(grid, x, z); if (list && hits(list, x, z) || grid.big && hits(grid.big, x, z)) continue; }
  result.push([x, z, radius, ang, kind]);
 }
 return result;
}
export { scatter, zones };
