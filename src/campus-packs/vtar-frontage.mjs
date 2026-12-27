import { campusProfile } from "../campus-height.mjs";
import { S2, mid, clamp01, makeGeo, putAll } from "./pack-util.mjs";
const VTAR_ORIGIN = Object.freeze([1289.5, 788.6, 0]), sand = "#d3b79b", cream = "#ded5be", soffit = "#b6ab96", trim = "#ad9683", metal = "#666a60", brick = "#815546";
const strokes = [[[0, .86, .13, .97], [.13, .97, .27, .01], [.27, .01, .82, .93], [.82, .93, .96, .9]], [[0, .94, 1, .94], [.5, .91, .5, 0]], [[.03, 0, .49, .93], [.49, .93, .98, 0], [.2, .33, .8, .33]], [[.1, .02, .1, .94], [.1, .94, .69, .94], [.69, .94, .91, .73], [.91, .73, .69, .51], [.1, .51, .69, .51], [.45, .51, .96, 0]]];
function fitVtarApron(T, a, b, datum) {
 const fl = (u, v) => campusProfile(...b.point(u, v)), P = [], U = [], I = [], rng = (x, y, n) => Array.from({ length: n + 1 }, (_, i) => x + i * (y - x) / n);
 const vtx = (u, v, y) => { const p = b.point(u, v), id = P.length / 3; return P.push(p[0], y, p[1]), U.push(u / 7, v / 7), id; };
 const rows = (vs, n, l, r, top) => { const bs = P.length / 3; vs.forEach((v) => rng(l(v), r(v), n).forEach((u) => vtx(u, v, top(u, v)))); for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < n; i++) { const k = bs + j * (n + 1) + i; I.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); } };
 const strip = (pts, top, bot) => { let last = -1; for (const [u, v] of pts) { const y = top(u, v), id = vtx(u, v, y); vtx(u, v, bot(u, v, y)); last >= 0 && I.push(last, id, last + 1, last + 1, id, id + 1); last = id; } };
 const flush = (name, col) => { const m = a.mat(name, col).clone(); m.side = T.DoubleSide; const o = new T.Mesh(makeGeo(T, { p: P.splice(0), uv: U.splice(0), idx: I.splice(0), box: !0 }), m); o.name = name; o.receiveShadow = o.userData.leaveUnchanged = !0; a.scene.add(o); };
 const bl = (v, x, y) => clamp01((v - x) / (y - x)), L = (v) => -15.9 + 10.2 * bl(v, 7.55, 21), R = (v) => 15.9 - 10.2 * bl(v, 7.55, 21), apr = (u, v) => fl(u, v) + .036 + .025 * (1 - bl(v, 3.225, 4.55)), sp = [3.225, 3.8, 4.55, 5.2, 6, 6.7, 7.55, 8.4, 9.4, 10.4, 11.4, 12.4, 13.4, 14.4, 15.4, 16.4, 17.5, 18.65, 19.8, 21];
 rows(sp, 26, L, R, apr); for (const e of [L, R]) strip(sp.map((v) => [e(v), v]), apr, (u, v, y) => y - .149);
 strip(rng(L(21), R(21), 26).map((u) => [u, 21]), apr, (u, v, y) => y - .149); flush("VTAR \xB7 fitted forecourt paving", "#777872");
 for (const path of [rng(-12.9, 16.22, 42).map((u) => [u, 3.219]), rng(3.21, -3.2, 11).map((v) => [16.22, v]), rng(-3.2, 3.21, 11).map((v) => [-16.19, v]), rng(3.21, 12.474, 16).map((v) => [-16.217, v]), rng(12.474, 3.21, 16).map((v) => [-10.603, v]), rng(-16.217, -10.603, 11).map((u) => [u, 12.474])])
  strip(path, () => datum + .186, (u, v, y) => Math.min(y - .025, fl(u, v) - .132));
 rows([3.219, 3.432], 13, () => -3.88, () => 4.95, (u, v) => fl(u, v) + .035 + .035 * (1 - bl(v, 3.219, 3.432))); flush("VTAR \xB7 grounded concrete skirting", "#a59b8a");
 for (const u of [-1.44, 2.44]) rows(rng(4.47, 8.55, 12), 1, () => u - .038, () => u + .038, (x, v) => apr(x, v) + .01), rows([8.51, 8.59], 5, () => u - .3, () => u + .3, (x, v) => apr(x, v) + .01);
 flush("VTAR \xB7 forecourt marking paint", "#a48b36");
}
function installVtarFrontage(T, a, kit) {
 const b = kit.local(...VTAR_ORIGIN); if (!a.highRelief) return vtarFrontage(b);
 const anc = campusProfile(...b.point(0, 0)), dat = campusProfile(...b.point(.5, 2.21));
 fitVtarApron(T, a, b, dat); vtarFrontage(kit.local(...VTAR_ORIGIN, dat - anc, !0), { floor: (u, v) => campusProfile(...b.point(u, v)) - dat });
}
function vtarFrontage(b, { floor } = {}) {
 floor || b.slab(0, .54, 34.06, 9.44, "#aea795", .079);
 const post = (x, z, top, d, hex, pl = !1) => { const h = floor ? floor(x, z) + .046 : .03, lo = h + (pl ? .094 : 0); pl && b.cylinder(x, h + .065, z, .39, .174, .39, "#aca798"); b.cylinder(x, mid(top, lo), z, d, top - lo, d, hex); };
 b.block(0, 0, 32.47, 6.41); b.block(-13.41, 7.84, 5.61, 9.27);
 putAll(b.put, [[0, 1.88, -.06, 32.47, 3.76, 6.29, cream], [-13.41, 1.81, 7.84, 5.61, 3.62, 9.27, cream], [0, 3.83, 0, 32.82, .18, 6.68, "#51473f"], [0, 4.03, 0, 33.11, .23, 6.94, sand], [-13.41, 3.66, 7.84, 5.96, .23, 9.32, sand], [-13.41, 3.83, 7.84, 6.11, .1, 9.48, trim], [0, 3.81, 3.478, 32.91, .19, .229, trim], [0, 4.16, 3.49, 33.02, .076, .106, "#bea38a"], [-8.28, 1.53, 3.209, 8.57, 2.74, .094, "#303630"], [-8.26, .17, 3.382, 8.83, .18, .264, "#c9beac"], [.5, 1.55, 3.236, 8.8, 2.99, .114, "#242b26"], [6.02, 1.55, 3.259, 1.58, 2.97, .16, brick], [12.92, 1.53, 3.237, 1.83, 2.95, .13, brick], [.5, 3.36, 3.267, 10.18, .25, .4, soffit]]);
 for (const [x, w] of [[-11.05, 2.73], [-8.27, 2.74], [-5.47, 2.77]]) b.pane(x, 1.53, 3.319, w, 2.72, .13, "#323b37");
 for (const x of [-12.58, -3.98]) post(x, 3.264, 3.3, .32, sand);
 for (const x of [-2.37, .2, 2.77]) b.pane(x, 1.42, 3.315, 2.44, 2.6, .09, "#252d27");
 for (const x of [8.31, 10.62]) b.pane(x, 1.55, 3.268, 2.18, 2.44, .117, "#353c39");
 const cx = .5, bk = 3.44, fr = 7.82, sp = 11.72, hi = 3.54, lo = 3.31, th = Math.atan2(hi - lo, fr - bk), pt = (hi - lo) / Math.sin(th);
 for (let i = 0; i < 9; i++) b.put(cx + (i - 4) * sp / 9, mid(hi, lo) + .045, mid(fr, bk), sp / 9 - .045, .07, pt, "#d9cc9c", 0, th);
 for (let i = 0; i <= 9; i++) b.beam([cx + (i / 9 - .5) * sp, hi, bk], [cx + (i / 9 - .5) * sp, lo, fr], .093, metal);
 for (let j = 0; j <= 4; j++) { const k = j * .25; b.put(cx, hi + (lo - hi) * k, bk + (fr - bk) * k, sp + .14, .095, .083, metal); }
 b.put(cx, lo - .06, fr + .041, sp + .19, .127, .108, "#a79d82");
 for (const x of [-4.19, 5.19]) { b.beam([x, 2.94, 7.119], [x, 3.373, 6.57], .072, metal); for (const z of [3.84, 7.119]) b.block(x, z, .39, .39), post(x, z, z < 4 ? 3.517 : 3.344, z < 4 ? .365 : .247, z < 4 ? sand : metal, !0); }
 for (const y of [.13, .63, 1.13, 1.62]) b.put(.49, 4.16 + y, 3.11, 4.88, .043, .063, "#594e48");
 for (let i = 0; i < 6; i++) b.put(.49 + (i - 2.5) * .965, 5.04, 3.11, .047, 1.77, .067, "#594e48");
 strokes.forEach((lt, i) => { for (const [x0, y0, x1, y1] of lt) { const dx = (x1 - x0) * .9, dy = (y1 - y0) * 1.68; b.put(.49 + (i - 1.5) * 1.14 + (x1 + x0 - 1) * .45, 4.21 + (y1 + y0) * .84, 3.183, Math.hypot(dx, dy) + .043, i ? .16 : .128, .092, i ? "#29588b" : "#a23830", 0, 0, Math.atan2(dy, dx)); } });
 if (!floor) for (const x of [-1.44, 2.44]) b.put(x, .094, 4.51, .075, .018, 1.25, "#b9a34e");
}
export { VTAR_ORIGIN, installVtarFrontage, vtarFrontage };
