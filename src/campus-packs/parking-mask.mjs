import { OFFICIAL_PARKING, parkingContains, parkingStrokes } from "./official-parking.mjs";
import { parkingThroat } from "./official-parking-layout.mjs";
import { clamp01 } from "./pack-util.mjs";
let cache;
export function parkingMask() {
 if (cache) return cache;
 const sc = 14, W = 2048, pad = 2, rows = parkingStrokes();
 const tiles = OFFICIAL_PARKING.filter((p) => p.handling === "registered").map((p) => {
  const th = parkingThroat(p), out = [...p.polygon, ...th], xs = out.map((q) => q[0]), zs = out.map((q) => q[1]), x0 = Math.min(...xs), z0 = Math.min(...zs), x1 = Math.max(...xs), z1 = Math.max(...zs);
  return { ...p, throat: th, x0, z0, x1, z1, w: Math.ceil((x1 - x0) * sc) + 2 * pad, h: Math.ceil((z1 - z0) * sc) + 2 * pad };
 }).sort((a, b) => b.h - a.h);
 let u = 0, v = 0, row = 0; for (const t of tiles) { if (u + t.w > W) u = 0, v += row, row = 0; t.u = u + pad; t.v = v + pad; u += t.w; row = Math.max(row, t.h); }
 const H = v + row, bytes = new Uint8Array(W * H);
 for (const t of tiles) {
  const xm = t.w - 2 * pad, zm = t.h - 2 * pad;
  for (let j = 0; j < zm; j++) { const z = t.z0 + (j + .5) / sc; for (let i = 0; i < xm; i++) { const x = t.x0 + (i + .5) / sc; if ((parkingContains(t.polygon, x, z) || parkingContains(t.throat, x, z)) && !t.holes.some((h) => parkingContains(h, x, z))) bytes[(t.v + j) * W + t.u + i] = 128; } }
  for (const [a, b] of rows[t.sourceSeq] ?? []) {
   const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz;
   for (let j = Math.max(0, Math.floor((Math.min(a[1], b[1]) - .18 - t.z0) * sc)); j < Math.min(zm, Math.ceil((Math.max(a[1], b[1]) + .18 - t.z0) * sc)); j++)
    for (let i = Math.max(0, Math.floor((Math.min(a[0], b[0]) - .18 - t.x0) * sc)); i < Math.min(xm, Math.ceil((Math.max(a[0], b[0]) + .18 - t.x0) * sc)); i++) {
     const n = (t.v + j) * W + t.u + i; if (!bytes[n]) continue;
     const x = t.x0 + (i + .5) / sc, z = t.z0 + (j + .5) / sc, k = clamp01(((x - a[0]) * dx + (z - a[1]) * dz) / l);
     bytes[n] = Math.max(bytes[n], 128 + Math.round(127 * clamp01((.06 - Math.hypot(x - a[0] - k * dx, z - a[1] - k * dz)) * sc + .5)));
    }
  }
 }
 return cache = { width: W, height: H, scale: sc, tiles, bytes };
}
export function sampleParkingMask(m, x, z) {
 let r = 0; for (const t of m.tiles) if (x >= t.x0 && x <= t.x1 && z >= t.z0 && z <= t.z1) r = Math.max(r, m.bytes[(t.v + Math.floor((z - t.z0) * m.scale)) * m.width + t.u + Math.floor((x - t.x0) * m.scale)]);
 return r;
}
export function parkingShader(m) {
 const f = (n) => n.toFixed(7);
 return `uniform sampler2D tarLots;varying vec2 vTarLots;float tarLot(vec2 p){float r=0.;${m.tiles.map((t) => `if(p.x>=${f(t.x0)}&&p.x<=${f(t.x1)}&&p.y>=${f(t.z0)}&&p.y<=${f(t.z1)})r=max(r,texture2D(tarLots,(vec2(${f(t.u)},${f(t.v)})+(p-vec2(${f(t.x0)},${f(t.z0)}))*${f(m.scale)})/vec2(${f(m.width)},${f(m.height)})).r);`).join("")}return r;}\n`;
}
