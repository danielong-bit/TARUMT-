import { frame, pt } from "./campus-road-geometry.mjs";
import { PI, TAU, S2 } from "./pack-util.mjs";
export const PARKED_COACH_LIFT = .043;
const CAR_SPECS = [[.845, 1.88, 1.51, .286, .57, -1.29], [.89, 2.21, 1.44, .302, .51, -1.03], [.92, 2.15, 1.7, .332, .68, -1.49], [.88, 2.06, 1.56, .302, .6, -1.34]];
const tyre = 2368810, trim = 2634552, cabin = 3625050, bright = 12505298, hub = 10001819;
const pal = [9053732, 10987948, 4147279, 15460824, 2634042, 7426887, 8754585, 3097933, 9934485, 3824753];
function wheel(w, f, x, z, y, r, side, { bus = false } = {}) {
 const m = bus ? 14 : 11, bk = x - side * (bus ? .22 : .205), h = x + .007 * side, k = bus ? .61 : .635;
 const P = (u, th, am = 1) => pt(f(u, z + r * am * Math.cos(th)), y + r * am * Math.sin(th));
 for (let i = 0; i < m; i++) {
  const a = TAU * i / m, b = TAU * (i + 1) / m;
  bus || (w.face([P(x, a), P(x, b), P(bk, b), P(bk, a)], tyre, 2), w.face([P(x, a), P(x, b), P(h, b, k), P(h, a, k)], tyre, 2, .8 + .18 * Math.cos(a)));
  w.face([P(h, a, k), P(h, b, k), P(h + .018 * side, b, k * .76), P(h + .018 * side, a, k * .76)], hub, 2, .67 + .34 * Math.sin(a));
  w.face([P(h + .018 * side, a, k * .76), P(h + .018 * side, b, k * .76), pt(f(h + .018 * side, z), y)], i % 2 ? 6120552 : 3686468, 2);
  i % 2 || w.face([P(h + .02 * side, a, .52), P(h + .02 * side, a + .16, .52), P(h + .02 * side, b, .115), P(h + .02 * side, a, .115)], 11318452, 2);
 }
}
function compact(w, a, x, z, yaw, vr, cl) {
 const f = frame([x, z], yaw), [W, L, H, r, fr, rr] = CAR_SPECS[vr], pnt = pal[cl % pal.length];
 const P = (u, v, h2) => pt(f(u, v), h2 + .061), bx = (u, v, h2, sw, sl, sh, c, m = 2) => w.box(f, u, v, h2 + .061, sw, sl, sh, c, m);
 const ax = L * .64, sl = .21, md = H * .54, cp = H * .59, sR = .09;
 const bk = [[-L, W * .83, md - .1], [-L * .88, W * .98, cp - .06], [-L * .62, W, cp + .03], [0, W, cp], [L * .56, W, cp - .026], [L * .87, W * .96, cp - .126], [L, W * .8, md - .135]];
 for (let i = 0; i < bk.length - 1; i++) {
  const [z0, w0, h0] = bk[i], [z1, w1, h1] = bk[i + 1];
  for (const s of S2) {
   const u = w0 * s, v = w1 * s;
   w.face([P(u * .82, z0, sl), P(v * .82, z1, sl), P(v, z1, sl + .105), P(u, z0, sl + .105)], trim, 2);
   w.face([P(u, z0, sl + .105), P(v, z1, sl + .105), P(v, z1, h1 - sR), P(u, z0, h0 - sR)], pnt, 2, [.42, .48, .9, .88]);
   w.face([P(u, z0, h0 - sR), P(v, z1, h1 - sR), P(v * .92, z1, h1), P(u * .92, z0, h0)], pnt, 2, [.87, .98, 1.18, 1.2]);
  }
  w.face([P(-w0 * .92, z0, h0), P(w0 * .92, z0, h0), P(w1 * .92, z1, h1), P(-w1 * .92, z1, h1)], pnt, 2);
 }
 for (const [v, rm, t2] of [bk[0], bk.at(-1)]) w.face([P(-rm, v, sl + .105), P(rm, v, sl + .105), P(rm * .92, v, t2), P(-rm * .92, v, t2)], pnt, 2, [.63, .63, .96, .99]);
 const x1 = W * .88, x2 = W * .728, zF = L * .595, zB = (vr === 1 ? -.7 : -.808) * L, h = H - .109, t = cp + .023;
 for (const s of S2) {
  const u = s * x1, v = s * x2, sg = (a2, b, c, d, c0, sc = 1) => w.face([P(u, a2, t), P(u, b, t), P(v, c, h), P(v, d, h)], c0, 2, [.55 * sc, .48 * sc, 1.58 * sc, 1.67 * sc]);
  sg(zB + .11, -.2, -.18, rr + .06, cabin, .88); sg(-.12, zF - .05, fr - .045, -.1, cabin); sg(-.2, -.12, -.1, -.18, trim);
  w.face([P(u, zB, t), P(u, zB + .11, t), P(v, rr + .06, h), P(v, rr, h)], pnt, 2);
  w.face([P(u, zF - .05, t), P(u, zF, t), P(v, fr, h), P(v, fr - .045, h)], pnt, 2);
  w.face([P(v, rr, h), P(v, fr, h), P(v * .925, fr - .05, H - .035), P(v * .925, rr + .08, H - .035)], pnt, 2);
  w.face([P(u, zB, t), P(u, zF, t), P(u, zF, t - .084), P(u, zB, t - .074)], trim, 2);
  bx(s * (W + .016), 0, .38, .038, ax * 1.48, .061, trim); bx(s * (W + .005), -.14, .57, .006, .012, .36, trim);
  for (const al of [-.82, .17]) bx(s * (W + .012), al, t - .172, .03, .146, .035, bright);
  bx(s * (W + .033), zF - .29, t + .088, .196, .206, .082, pnt); bx(s * (W + .038), zF - .36, t + .107, .181, .051, .063, trim);
  for (const al of [-ax, ax]) wheel(w.forWheel?.(s, Math.sign(al)) ?? w, f, s * (W + .044), al, r + .067, r, s);
  bx(s * W * .565, L + .017, md - .204, W * .44, .046, .098, bright); bx(s * W * .59, -L - .016, md - .177, W * .41, .044, .13, 9118752);
  bx(s * W * .59, -L - .039, md - .173, W * .36, .009, .027, 15099977); bx(s * (W + .026), -.51, .445, .013, .4, .08, 7229761, 3);
  bx(s * (W + .014), -.48, .525, .009, .22, .125, 8673602, 3); bx(s * (W + .016), -.39, .616, .006, .067, .09, 5589057, 3);
 }
 w.face([P(-x1, zF, t), P(x1, zF, t), P(x2, fr, h), P(-x2, fr, h)], 5400436, 2, [.38, .5, 1.72, 1.64]);
 w.face([P(-x1, zB, t), P(x1, zB, t), P(x2, rr, h), P(-x2, rr, h)], cabin, 2, [.42, .49, 1.38, 1.33]);
 w.face([P(-x2 * .925, rr + .08, H - .035), P(x2 * .925, rr + .08, H - .035), P(x2 * .925, fr - .05, H - .035), P(-x2 * .925, fr - .05, H - .035)], pnt, 2);
 for (const [v, u] of [[fr, -.05], [rr, .08]]) w.face([P(-x2, v, h), P(x2, v, h), P(x2 * .925, v + u, H - .035), P(-x2 * .925, v + u, H - .035)], trim, 2);
 bx(0, L + .022, .483, .717, .067, .221, trim);
 for (const s of S2) bx(0, s * (L + .052), .475, .375, .03, .112, 2303530), bx(0, s * (L + .071), .48, .29, .012, .017, 11382960), bx(0, s * (L + .021), .345, 1.198, .05, .093, tyre);
 w.rect(f, 0, 0, W * 1.92, L * 1.78, .075, 3356730); a.block?.(x, z, 2 * W + .1, 2 * L + .08, yaw);
}
function parkingRow(w, a) {
 for (const [n, vr, tn] of [[0, 0, 3], [1, 2, 2], [2, 1, 4], [3, 3, 6], [5, 0, 0], [6, 1, 3], [7, 0, 7], [8, 2, 6], [10, 2, 5], [11, 1, 1], [12, 3, 9]]) compact(w, a, -91.58 + Math.sin(n * 18.312) * .195, 64.84 + n * 2.535, (n % 4 === 2 ? -1 : 1) * PI * .5 + .025 * Math.sin(n * 11), vr, tn);
}
export { CAR_SPECS, compact, parkingRow, wheel };
