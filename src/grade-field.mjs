import { finite, mix, smooth } from "./math-util.mjs";
const EPS = 1e-6, rect = (r) => {
 const { id, x, z, w, d, feather = 5, yaw = 0 } = r; if (!id || ![x, z, w, d, feather, yaw].every(finite) || w <= 0 || d <= 0 || feather <= 0) throw Error("Invalid grading region");
 const c = Math.cos(yaw), s = Math.sin(yaw), hw = w * 0.5, hd = d * 0.5;
 return { ...r, hw, hd, c, s, rot: yaw !== 0, feather, invFeather: 1 / feather, xReach: Math.abs(c) * hw + Math.abs(s) * hd + feather, zReach: Math.abs(s) * hw + Math.abs(c) * hd + feather };
}, beyond = (r, x, z) => {
 const dx = x - r.x, dz = z - r.z, u = r.rot ? r.c * dx - r.s * dz : dx, v = r.rot ? r.s * dx + r.c * dz : dz, ox = Math.abs(u) - r.hw, oz = Math.abs(v) - r.hd;
 return ox <= 0 ? oz > 0 ? oz : 0 : oz <= 0 ? ox : Math.hypot(ox, oz);
};
function createGridHeight({ x0, z0, stepX, stepZ, nx, nz, values, outside = 0 }) {
 if (![x0, z0, stepX, stepZ, outside].every(finite) || stepX <= 0 || stepZ <= 0 || !Number.isInteger(nx) || !Number.isInteger(nz) || nx < 2 || nz < 2 || !values || values.length !== nx * nz) throw Error("Invalid DEM sample");
 const data = new Float32Array(nx * nz); for (let i = 0; i < data.length; i++) { if (!finite(values[i])) throw Error("Invalid DEM sample"); data[i] = values[i]; }
 return (x, z) => {
  const u = (x - x0) / stepX, v = (z - z0) / stepZ; if (!finite(u) || !finite(v) || u < 0 || v < 0 || u > nx - 1 || v > nz - 1) return outside;
  const i = Math.min(nx - 2, Math.floor(u)), j = Math.min(nz - 2, Math.floor(v)), k = i + j * nx, a = u - i, b = v - j;
  return mix(mix(data[k], data[k + 1], a), mix(data[k + nx], data[k + nx + 1], a), b);
 };
}
function createGradeField({ base = () => 0, datum = { x: 0, z: 0 }, pads = [], edge = null, localCuts = [] } = {}) {
 if (typeof base != "function" || ![datum.x, datum.z].every(finite)) throw Error("Invalid terrain datum"); const zero = base(datum.x, datum.z);
 if (!finite(zero)) throw Error("Datum outside usable terrain");
 const specs = pads.map((p) => { const r = rect(p), y = p.y ?? base(r.x, r.z) - zero; if (!finite(y)) throw Error("Invalid site pad level"); return { ...r, y }; }), cuts = localCuts.map(rect);
 if (cuts.some((c) => !(c.delta === null || typeof c.delta == "function" || finite(c.delta)))) throw Error("Invalid terrace cut"); const frame = edge ? rect({ ...edge, id: "outline" }) : null;
 if (new Set([...specs, ...cuts].map((x) => x.id)).size !== specs.length + cuts.length) throw Error("Duplicate grading region");
 const slot = (v) => Math.max(0, Math.min(31, Math.floor(v / 32) + 16)), grid = new Array(1024); for (const r of specs) {
  const i0 = slot(r.x - r.xReach), i1 = slot(r.x + r.xReach), j0 = slot(r.z - r.zReach), j1 = slot(r.z + r.zReach);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j << 5 | i; (grid[k] || (grid[k] = [])).push(r); }
 }
 function profile(x, z) {
  if (!finite(x) || !finite(z)) return 0; const list = grid[slot(z) << 5 | slot(x)]; let inside = null, active = 0, only = null, blend = 0, sum = 0, weights = 0, peak = 0; if (list)
   for (let i = 0; i < list.length; i++) {
    const r = list[i]; if (Math.abs(x - r.x) >= r.xReach || Math.abs(z - r.z) >= r.zReach) continue; const d = beyond(r, x, z); if (d >= r.feather) continue; if (d < EPS) { inside = r; continue; }
    const m = 1 - smooth(d * r.invFeather), den = d > 5e-4 ? d : 5e-4, w = m * m / (den * den); active++, only = r, blend = m, sum += r.y * w, weights += w, peak = m > peak ? m : peak;
   }
  if (inside) return Math.abs(inside.y) < EPS ? 0 : inside.y; let y = base(x, z) - zero;
  if (finite(y) || (y = 0), frame) { const fd = beyond(frame, x, z); fd > 0 && (y *= 1 - smooth(fd * frame.invFeather)); }
  return active === 1 ? y = mix(y, only.y, blend) : weights > 0 && (y = mix(y, sum / weights, peak)), Math.abs(y) < EPS ? 0 : y;
 }
 function footing(x, z) {
  if (!finite(x) || !finite(z)) return null; let y = profile(x, z); for (let i = 0; i < cuts.length; i++) {
   const r = cuts[i]; if (Math.abs(x - r.x) >= r.xReach || Math.abs(z - r.z) >= r.zReach) continue; const d = beyond(r, x, z); if (d < r.feather) {
    const delta = typeof r.delta == "function" ? r.delta(x, z) : r.delta; if (delta === null && d <= EPS) return null; finite(delta) && (y += delta * (1 - smooth(d * r.invFeather)));
   }
  }
  return y;
 }
 return Object.freeze({ profile, footing, padLevel(id) { return specs.find((p) => p.id === id)?.y ?? null; }, pads: Object.freeze(specs.map((p) => Object.freeze({ ...p }))) });
}
export { createGradeField, createGridHeight, smooth };
