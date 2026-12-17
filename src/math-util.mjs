const finite = Number.isFinite, clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n)), clamp01 = (n) => finite(n) ? clamp(n, 0, 1) : 0, mix = (a, b, t) => a + (b - a) * t, smooth = (q) => {
 const t = clamp(q, 0, 1); return t * t * (3 - 2 * t);
};
function prng(seed) { let s = seed >>> 0; return () => (s = Math.imul(s, 1664525) + 1013904223 >>> 0) / 4294967296; }
const cellKey = (i, j) => (i + 4194304) * 8388608 + (j + 4194304);
function buildObbGrid(items, cell = 4, pad = 0, clip = null) {
 const inv = 1 / cell, x0 = clip ? Math.floor((clip[0] - pad) * inv) * cell : -384, z0 = clip ? Math.floor((clip[1] - pad) * inv) * cell : -256, w = clip ? Math.max(1, Math.min(256, Math.ceil((clip[2] + pad - x0) * inv) + 1)) : Math.ceil(896 * inv), h = clip ? Math.max(1, Math.min(256, Math.ceil((clip[3] + pad - z0) * inv) + 1)) : Math.ceil(512 * inv), dense = new Array(w * h).fill(null), sparse = /* @__PURE__ */ new Map(), big = [], cMinX = clip ? clip[0] - pad : -1 / 0, cMaxX = clip ? clip[2] + pad : 1 / 0, cMinZ = clip ? clip[1] - pad : -1 / 0, cMaxZ = clip ? clip[3] + pad : 1 / 0;
 for (let idx = 0; idx < items.length; idx++) {
  const b = items[idx], yaw = b.yaw || 0, rot = yaw !== 0, hw = b.w * 0.5, hd = b.d * 0.5; let c = 1, s = 0, hx = hw + pad, hz = hd + pad;
  if (rot && (c = Math.cos(yaw), s = Math.sin(yaw), hx = Math.abs(c) * hw + Math.abs(s) * hd + pad, hz = Math.abs(s) * hw + Math.abs(c) * hd + pad), b.x + hx < cMinX || b.x - hx > cMaxX || b.z + hz < cMinZ || b.z - hz > cMaxZ) continue;
  const e = { raw: b, idx, x: b.x, z: b.z, hw, hd, c, s, rot, minY: b.minY ?? -1 / 0, maxY: b.maxY ?? 1 / 0 }, i0 = Math.floor((b.x - hx - x0) * inv), i1 = Math.floor((b.x + hx - x0) * inv), j0 = Math.floor((b.z - hz - z0) * inv), j1 = Math.floor((b.z + hz - z0) * inv);
  if ((i1 - i0 + 1) * (j1 - j0 + 1) > 4096) { big.push(e); continue; }
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++)
   if (i >= 0 && i < w && j >= 0 && j < h) {
    const k = j * w + i; let l = dense[k]; l === null && (dense[k] = l = []), l.push(e);
   } else {
    const k = cellKey(i, j); let l = sparse.get(k); l || sparse.set(k, l = []), l.push(e);
   }
 }
 return { x0, z0, w, h, inv, dense, sparse: sparse.size ? sparse : null, big: big.length ? big : null };
}
function queryObbCell(grid, x, z) {
 const i = Math.floor((x - grid.x0) * grid.inv), j = Math.floor((z - grid.z0) * grid.inv);
 return i >= 0 && i < grid.w && j >= 0 && j < grid.h ? grid.dense[j * grid.w + i] : grid.sparse ? grid.sparse.get(cellKey(i, j)) ?? null : null;
}
export { buildObbGrid, cellKey, clamp, clamp01, finite, mix, prng, queryObbCell, smooth };
