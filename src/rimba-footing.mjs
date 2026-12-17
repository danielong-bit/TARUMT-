const RIMBA_TILE = Object.freeze({
 left: -119.11, right: -106.76, top: 3.62, bottom: 17.65, level: 0.091, lift: 0.22, lip: 0.68, tread: 0.35, first: 0.13, second: 0.12, gravel: 0.66, edge: 0.29
}), { left: L, right: R, top: N, bottom: S, level, lift, lip, tread, first, second, gravel, edge } = RIMBA_TILE, hi = level + lift, mid = hi - first, lo = mid - second, step = S + tread, finish = step + gravel;
function rimbaFooting(x, z, y) {
 if (x < L - lip || x > R + lip || z < N - lip || z > finish + edge) return y; const side = Math.max(0, L - x, x - R); if (z < S) return y + hi * (1 - Math.max(side, N - z) / lip);
 const h = z < step ? mid : z <= finish ? lo : lo * (1 - (z - finish) / edge); return y + h * (1 - side / lip);
}
function rimbaApron(k) {
 const { a } = k, rim = (d, h) => [[L - d, h - lift, S], [L - d, h - lift, N - d], [R + d, h - lift, N - d], [R + d, h - lift, S]], inner = rim(0, hi), outer = rim(lip, 0), base = rim(lip, -0.12), panel = (q, c) => k.surface("wall", q, c, [0, 0, 12, 1]);
 for (let i = 0; i < 3; i++) { const j = i + 1; panel([inner[i], inner[j], outer[j], outer[i]], 11380636), panel([outer[i], outer[j], base[j], base[i]], 7894122); }
 const xs = [L - lip, L, R, R + lip];
 function strip(za, ha, zb, hb, tint) {
  for (let i = 0; i < 3; i++) {
   const v = (j, z2, h) => [xs[j], (j === 0 || j === 3 ? 0 : h) - lift, z2], q = [v(i, zb, hb), v(i + 1, zb, hb), v(i + 1, za, ha), v(i, za, ha)];
   i > 0 && i < 2 || za !== zb ? panel(q, tint) : k.surface("wall", i === 0 ? [q[0], q[1], q[2]] : [q[0], q[1], q[3]], tint);
  }
 }
 strip(S, hi, S, mid, 5461078), strip(S, mid, step, mid, 9013894), strip(step, mid, step, lo, 5000784), strip(step, lo, finish, lo, 13221284), strip(finish, lo, finish + edge, 0, 11840406);
 const x = (L + R) / 2, z = S + tread / 2; for (const [id, c, w, y, slopeX] of [
  ["middle", x, R - L, mid, 0], ["west", L - lip / 2, lip, mid / 2, mid / lip], ["east", R + lip / 2, lip, mid / 2, -mid / lip]
 ]) a.support?.({ id: "rimba-tread-" + id, x: c, z, w, d: tread, y, slopeX, stair: !0, priority: 4 });
 for (const [z0, h] of [[S, hi], [step, mid]]) k.top(x, z0 - 0.023, R - L - 0.012, 0.041, 12958885, h - lift + 3e-3); let seed = 419313;
 const random = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296; for (let j = 0; j < (k.lite ? 130 : 370); j++) {
  const x2 = L + 0.04 + random() * (R - L - 0.08), z2 = step + 0.04 + random() * (gravel - 0.08), r = 9e-3 + random() * 0.018, y = lo - lift + 2e-3;
  k.surface("wall", [[x2 - r, y, z2 + r], [x2 + r, y + 1e-3, z2], [x2 - r * 0.25, y, z2 - r]], random() > 0.47 ? 15195076 : 9471858);
 }
}
export { RIMBA_TILE, rimbaApron, rimbaFooting };
