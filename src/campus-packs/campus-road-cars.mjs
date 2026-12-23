import { frame, pt } from "./campus-road-geometry.mjs";
// The base mesh previously placed its tyres below both paved boarding bays.
export const PARKED_COACH_LIFT=.043;
const CAR_SPECS = [
 // half-width, half-length, roof rise, wheel radius, forward roof, rear slope
 [0.845, 1.88, 1.51, 0.286, 0.57, -1.29],
 // short hatch
 [0.89, 2.21, 1.44, 0.302, 0.51, -1.03],
 // sedan
 [0.92, 2.15, 1.7, 0.332, 0.68, -1.49],
 // small crossover
 [0.88, 2.06, 1.56, 0.302, 0.6, -1.34]
 // tall hatch
], tyre = 2368810, trim = 2634552, cabin = 3625050, bright = 12505298, hub = 10001819, palette = [9053732, 10987948, 4147279, 15460824, 2634042, 7426887, 8754585, 3097933, 9934485, 3824753];
function wheel(w, f, x, z, y, r, side, { bus = !1 } = {}) {
 const m = bus ? 14 : 11, depth = bus ? 0.22 : 0.205, back = x - side * depth, P = (u, theta, amount = 1) => pt(f(u, z + r * amount * Math.cos(theta)), y + r * amount * Math.sin(theta)), h = x + 7e-3 * side;
 for (let i = 0; i < m; i++) {
  const a = Math.PI * 2 * i / m, b = Math.PI * 2 * (i + 1) / m; bus || w.face([P(x, a), P(x, b), P(back, b), P(back, a)], tyre, 2); const k = bus ? 0.61 : 0.635;
  bus || w.face([P(x, a), P(x, b), P(h, b, k), P(h, a, k)], tyre, 2, 0.8 + 0.18 * Math.cos(a)), w.face([P(h, a, k), P(h, b, k), P(h + 0.018 * side, b, k * 0.76), P(h + 0.018 * side, a, k * 0.76)], hub, 2, 0.67 + 0.34 * Math.sin(a)), w.face([P(h + 0.018 * side, a, k * 0.76), P(h + 0.018 * side, b, k * 0.76), pt(f(h + 0.018 * side, z), y)], i % 2 ? 6120552 : 3686468, 2), i % 2 === 0 && w.face([P(h + 0.02 * side, a, 0.52), P(h + 0.02 * side, a + 0.16, 0.52), P(h + 0.02 * side, b, 0.115), P(h + 0.02 * side, a, 0.115)], 11318452, 2);
 }
}
function compact(w, a, x, z, yaw, variant, colour) {
 const f = frame([x, z], yaw), [W, L, H, r, front, rear] = CAR_SPECS[variant], paint = palette[colour % palette.length], P = (u, v, h2) => pt(f(u, v), h2 + 0.061), box = (u, v, h2, sw, sl, sh, c, m = 2) => w.box(f, u, v, h2 + 0.061, sw, sl, sh, c, m), ax = L * 0.64, sill = 0.21, mid = H * 0.54, cap = H * 0.59, sideRise = 0.09, bulk = [
  [-L, W * 0.83, mid - 0.1], [-L * 0.88, W * 0.98, cap - 0.06], [-L * 0.62, W, cap + 0.03], [0, W, cap], [L * 0.56, W, cap - 0.026], [L * 0.87, W * 0.96, cap - 0.126], [L, W * 0.8, mid - 0.135]
 ]; for (let i = 0; i < bulk.length - 1; i++) {
  const [z0, w0, h0] = bulk[i], [z1, w1, h1] = bulk[i + 1]; for (const side of [-1, 1]) {
   const u = w0 * side, v = w1 * side;
   w.face([P(u * 0.82, z0, sill), P(v * 0.82, z1, sill), P(v, z1, sill + 0.105), P(u, z0, sill + 0.105)], trim, 2), w.face([P(u, z0, sill + 0.105), P(v, z1, sill + 0.105), P(v, z1, h1 - sideRise), P(u, z0, h0 - sideRise)], paint, 2, [0.42, 0.48, 0.9, 0.88]), w.face([P(u, z0, h0 - sideRise), P(v, z1, h1 - sideRise), P(v * 0.92, z1, h1), P(u * 0.92, z0, h0)], paint, 2, [0.87, 0.98, 1.18, 1.2]);
  }
  w.face([P(-w0 * 0.92, z0, h0), P(w0 * 0.92, z0, h0), P(w1 * 0.92, z1, h1), P(-w1 * 0.92, z1, h1)], paint, 2);
 }
 for (const end of [bulk[0], bulk.at(-1)]) {
  const [v, rim, t2] = end; w.face([P(-rim, v, sill + 0.105), P(rim, v, sill + 0.105), P(rim * 0.92, v, t2), P(-rim * 0.92, v, t2)], paint, 2, [0.63, 0.63, 0.96, 0.99]);
 }
 const x1 = W * 0.88, x2 = W * 0.728, zF = L * 0.595, zB = (variant === 1 ? -0.7 : -0.808) * L, h = H - 0.109, t = cap + 0.023; for (const side of [-1, 1]) {
  const u = side * x1, v = side * x2, sideGlass = (a2, b, c, d, color, scale = 1) => {
   w.face([P(u, a2, t), P(u, b, t), P(v, c, h), P(v, d, h)], color, 2, [0.55 * scale, 0.48 * scale, 1.58 * scale, 1.67 * scale]);
  };
  sideGlass(zB + 0.11, -0.2, -0.18, rear + 0.06, cabin, 0.88), sideGlass(-0.12, zF - 0.05, front - 0.045, -0.1, cabin), sideGlass(-0.2, -0.12, -0.1, -0.18, trim), w.face([P(u, zB, t), P(u, zB + 0.11, t), P(v, rear + 0.06, h), P(v, rear, h)], paint, 2), w.face([P(u, zF - 0.05, t), P(u, zF, t), P(v, front, h), P(v, front - 0.045, h)], paint, 2), w.face([P(v, rear, h), P(v, front, h), P(v * 0.925, front - 0.05, H - 0.035), P(v * 0.925, rear + 0.08, H - 0.035)], paint, 2), w.face([P(u, zB, t), P(u, zF, t), P(u, zF, t - 0.084), P(u, zB, t - 0.074)], trim, 2), box(side * (W + 0.016), 0, 0.38, 0.038, ax * 1.48, 0.061, trim), box(side * (W + 5e-3), -0.14, 0.57, 6e-3, 0.012, 0.36, trim);
  for (const along of [-0.82, 0.17]) box(side * (W + 0.012), along, t - 0.172, 0.03, 0.146, 0.035, bright);
  box(side * (W + 0.033), zF - 0.29, t + 0.088, 0.196, 0.206, 0.082, paint), box(side * (W + 0.038), zF - 0.36, t + 0.107, 0.181, 0.051, 0.063, trim);
  for (const along of [-ax, ax]) wheel(w.forWheel?.(side,Math.sign(along)) ?? w, f, side * (W + 0.044), along, r + 0.067, r, side);
  box(side * W * 0.565, L + 0.017, mid - 0.204, W * 0.44, 0.046, 0.098, bright), box(side * W * 0.59, -L - 0.016, mid - 0.177, W * 0.41, 0.044, 0.13, 9118752), box(side * W * 0.59, -L - 0.039, mid - 0.173, W * 0.36, 9e-3, 0.027, 15099977), box(side * (W + 0.026), -0.51, 0.445, 0.013, 0.4, 0.08, 7229761, 3), box(side * (W + 0.014), -0.48, 0.525, 9e-3, 0.22, 0.125, 8673602, 3), box(side * (W + 0.016), -0.39, 0.616, 6e-3, 0.067, 0.09, 5589057, 3);
 }
 w.face([P(-x1, zF, t), P(x1, zF, t), P(x2, front, h), P(-x2, front, h)], 5400436, 2, [0.38, 0.5, 1.72, 1.64]), w.face([P(-x1, zB, t), P(x1, zB, t), P(x2, rear, h), P(-x2, rear, h)], cabin, 2, [0.42, 0.49, 1.38, 1.33]), w.face([P(-x2 * 0.925, rear + 0.08, H - 0.035), P(x2 * 0.925, rear + 0.08, H - 0.035), P(x2 * 0.925, front - 0.05, H - 0.035), P(-x2 * 0.925, front - 0.05, H - 0.035)], paint, 2);
 for (const [v, u] of [[front, -0.05], [rear, 0.08]]) w.face([P(-x2, v, h), P(x2, v, h), P(x2 * 0.925, v + u, H - 0.035), P(-x2 * 0.925, v + u, H - 0.035)], trim, 2);
 box(0, L + 0.022, 0.483, 0.717, 0.067, 0.221, trim); for (const side of [-1, 1])
  box(0, side * (L + 0.052), 0.475, 0.375, 0.03, 0.112, 2303530), box(0, side * (L + 0.071), 0.48, 0.29, 0.012, 0.017, 11382960), box(0, side * (L + 0.021), 0.345, 1.198, 0.05, 0.093, tyre);
 w.rect(f, 0, 0, W * 1.92, L * 1.78, 0.075, 3356730), a.block?.(x, z, 2 * W + 0.1, 2 * L + 0.08, yaw);
}
function parkingRow(w, a) {
 const parked = [ [0, 0, 3], [1, 2, 2], [2, 1, 4], [3, 3, 6], [5, 0, 0], [6, 1, 3], [7, 0, 7], [8, 2, 6], [10, 2, 5], [11, 1, 1], [12, 3, 9] ]; for (const [n, variant, tone] of parked) {
  const z = 64.84 + n * 2.535, x = -91.58 + Math.sin(n * 18.312) * 0.195, yaw = (n % 4 === 2 ? -1 : 1) * Math.PI * 0.5 + 0.025 * Math.sin(n * 11); compact(w, a, x, z, yaw, variant, tone);
 }
}
export { CAR_SPECS, compact, parkingRow, wheel };
