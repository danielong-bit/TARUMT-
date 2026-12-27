import { mapRoad } from "./campus-road-plan.mjs";
const westSpans = [[[365, 700], [272, 701]], [[252, 570], [332, 570]], [[337, 573], [337, 641]]];
const spans = westSpans.map(([a, b]) => { const [x, z] = mapRoad(...a), [u, v] = mapRoad(...b), len = Math.hypot(u - x, v - z); return { x, z, len, dx: (u - x) / len, dz: (v - z) / len }; });
const westCover = (x, z) => {
 if (x < -162 || x > -121 || z < -21.2 || z > 28.4) return 0; let gap = Infinity;
 for (const s of spans) { const u = x - s.x, v = z - s.z, t = u * s.dx + v * s.dz; gap = Math.min(gap, Math.max(-.32 - t, t - s.len - .18, Math.abs(u * s.dz - v * s.dx) - 1.925)); }
 const k = Math.max(0, Math.min(1, .5 - gap / .85)); return k * k * (3 - 2 * k);
};
const west = -161.14, corner = -133.48, east = -130.36, front = -17.235, end = 5.62;
const onDkApron = (x, z) => x >= west && x <= east && z >= -20.6 && z <= (x < corner ? front : end);
function drawDkApron(w, idx) {
 const ed = (id, x) => { const q = idx.byId.get(id), p = q.s.map((t) => q.at(t, -q.half)), k = p.findIndex(([u], i) => i && p[i - 1][0] <= x && u > x), [a2, b2] = p[k - 1], [c2, d] = p[k], m = (d - b2) / (c2 - a2); return { x: a2, m, h: b2 - a2 * m }; };
 const a = ed("red-bricks-avenue", west), b = ed("red-bricks-avenue", corner + 1), c = ed("dk-to-c", east), jn = (c.h - b.h) / (b.m - c.m);
 const brk = [b.x, jn], at = (x) => { const ln = x < b.x ? a : x < jn ? b : c; return ln.h + x * ln.m; }, ht = .041, eg = .011 / (east - corner), rows = [0, eg, .5 - eg, .5 + eg, 1 - eg, 1];
 const rim = (p, q) => w.face([[p[0], ht, p[1]], [p[0], -.104, p[1]], [q[0], -.104, q[1]], [q[0], ht, q[1]]], 8682861);
 const sec = (a0, b0, cnt, pt, f1, f2) => {
  const cts = [a0, ...brk.filter((x) => x > a0 && x < b0), b0];
  for (let i = 0; i < cnt; i++) {
   const lf = a0 + (b0 - a0) * i / cnt, rt = a0 + (b0 - a0) * (i + 1) / cnt, sts = [lf, lf + .011, ...cts.filter((x) => x > lf && x < rt), rt - .011, rt].sort((x, y) => x - y);
   for (let k = 1; k < sts.length; k++) {
    const x = sts[k - 1], y = sts[k]; if (y - x < 1e-6) continue;
    f1 && rim(pt(x, 0), pt(y, 0)); f2 && rim(pt(x, 1), pt(y, 1));
    for (let r = 1; r < rows.length; r++) { const l = rows[r - 1], h = rows[r], jt = r % 2 || x < lf + .011 || y > rt - .011; w.top([pt(x, l), pt(y, l), pt(y, h), pt(x, h)], ht, jt ? 7695970 : 11643803, 0, jt ? 1 : [.985, 1.014, 1, .966, 1.022][(i * 3 + r / 2 - 1) % 5]); }
   }
  }
 };
 const ac = (x, t) => [x, at(x) * (1 - t) + front * t], al = (z, t) => [corner + (east - corner) * t, z], cp = (fn, x) => { for (let i = 1; i < rows.length; i++) rim(fn(x, rows[i - 1]), fn(x, rows[i])); };
 sec(west, corner, 20, ac, false, true); sec(corner, east, 2, ac, false, false); sec(front, end, 16, al, true, true); cp(ac, west); cp(ac, east); cp(al, end);
}
export { drawDkApron, onDkApron, westCover, westSpans };
