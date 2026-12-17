import { finite, clamp01 } from "./math-util.mjs";
function sampleProbe(data, timeline, x, z, out = [0, 0, 0]) {
 const [x0, z0, x1, z1] = data.bounds, [nx, nz] = data.size, rgb = data.timelines[timeline].rgb, sx = x1 - x0, sz = z1 - z0, u = (finite(x) && sx !== 0 ? clamp01((x - x0) / sx) : 0) * (nx - 1), v = (finite(z) && sz !== 0 ? clamp01((z - z0) / sz) : 0) * (nz - 1), i = nx > 1 ? Math.min(Math.floor(u), nx - 2) : 0, j = nz > 1 ? Math.min(Math.floor(v), nz - 2) : 0, tx = nx > 1 ? u - i : 0, tz = nz > 1 ? v - j : 0, a = (i + nx * j) * 3, b = a + (nz > 1 ? nx * 3 : 0), dx = nx > 1 ? 3 : 0;
 for (let c = 0; c < 3; ++c) { const row0 = rgb[a + c] * (1 - tx) + rgb[a + c + dx] * tx, row1 = rgb[b + c] * (1 - tx) + rgb[b + c + dx] * tx; out[c] = row0 * (1 - tz) + row1 * tz; }
 return out;
}
const second = [0, 0, 0];
function sampleBlend(data, afterWeight, x, z, out = [0, 0, 0]) {
 const t = clamp01(afterWeight); if (t === 1) return sampleProbe(data, "after", x, z, out); if (sampleProbe(data, "present", x, z, out), t === 0) return out; sampleProbe(data, "after", x, z, second);
 for (let c = 0; c < 3; ++c) out[c] += (second[c] - out[c]) * t; return out;
}
export { sampleBlend, sampleProbe };
