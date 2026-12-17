import { deck } from "./south-court-skin.mjs";
const { PI, cos, sin } = Math, ivory = 15395291, signal = 11877929, steel = 10265754, ink = 2573904;
function hoop(w, x, z, s, half = !1) {
 const { rect, rod, quad, lite, block } = w, rimY = 3.04, plane = 0.47, p = (u, h, v) => half ? [x + v, h, z - u] : [x + u, h, z + s * v], b = (u, h, v, width, height, depth, c, k = "steel") => rect(
  k, ...p(u, h, v), half ? depth : width, height, half ? width : depth, c
 );
 b(0, 0.146, 0, 0.48, 0.119, 0.49, 10854809, "ceramic"), block(x, z, 0.46, 0.47, "hoop base"), b(0, 1.89, 0, 0.117, 3.69, 0.117, steel), b(0, 1.01, 0.016, 0.23, 1.62, 0.175, 2509160), b(0, 1.78, 0.017, 0.233, 0.062, 0.179, 11384511);
 for (const a of [-1, 1])
  rod("steel", p(0, 2.48, 0), p(a * 0.49, rimY - 0.08, plane - 0.06), 0.053, steel), rod("steel", p(0, 3.65, 0), p(a * 0.47, rimY + 0.65, plane - 0.06), 0.042, steel), rod("frame", p(a * 0.47, rimY + 0.65, plane - 0.052), p(a * 0.47, rimY - 0.088, plane - 0.052), 0.036, steel), rod("frame", p(a * 0.203, 0.21, 0.178), p(0, 0.5, 0), 0.049, steel), lite || b(0.18 * a, 0.213, 0.175, 0.052, 0.036, 0.052, 3751227, "frame");
 const boardY = rimY + 0.253; quad("glass", p(-0.717, boardY - 0.419, plane), p(-0.717, boardY + 0.419, plane), p(0.717, boardY + 0.419, plane), p(0.717, boardY - 0.419, plane), 12968422);
 for (const a of [-1, 1])
  b(a * 0.718, boardY, plane, 0.033, 0.862, 0.049, signal), b(0, boardY + a * 0.422, plane, 1.467, 0.035, 0.049, signal), b(a * 0.23, rimY + 0.16, plane + 0.021, 0.026, 0.332, 0.025, signal, "frame"), b(0, rimY + 0.16 + a * 0.155, plane + 0.021, 0.488, 0.025, 0.025, signal, "frame");
 b(0, rimY - 0.057, plane + 0.075, 0.18, 0.115, 0.125, signal); const cords = lite ? 8 : 12, segments = 2 * cords, circle = (i, h, r) => p(cos(i * PI * 2) * r, h, plane + 0.325 + sin(i * PI * 2) * r);
 for (let i = 0; i < segments; i++) {
  const l = i / segments, r = (i + 1) / segments; if (rod("frame", circle(l, rimY, 0.226), circle(r, rimY, 0.226), 0.027, 14635305), !(i % 2)) {
   for (const d of [-1, 1]) {
    const a = l + d * 0.064;
    rod("frame", circle(l, rimY - 9e-3, 0.223), circle(a, rimY - 0.21, 0.144), 0.01, ivory), lite || rod("frame", circle(a, rimY - 0.21, 0.144), circle(l + d * 0.1, rimY - 0.385, 0.116), 9e-3, ivory);
   }
   rod("frame", circle(l, rimY - 0.211, 0.144), circle(l + 1 / cords, rimY - 0.211, 0.144), 0.01, 14013631);
  }
 }
}
function volleySet(w, x, z, side) {
 const { rect, rod, quad, block, lite } = w, span = 4.09; for (const dir of [-1, 1]) {
  const px = x + dir * span; rect("steel", px, 1.34, z, 0.076, 2.63, 0.076, ivory), rect("steel", px, 0.854, z, 0.164, 1.525, 0.16, 15000280), rect("steel", px, 0.128, z, 0.254, 0.071, 0.24, 7503231);
  for (const y of [0.275, 1.49, 2.34]) rect("frame", px, y, z, 0.172, 0.042, 0.17, 9345952); block(px, z, 0.227, 0.227, "volleyball stanchion");
  for (let j = 0; j < 8; j++) rect("frame", px - dir * 0.36, 2.43 + j * 0.085, z, 0.017, 0.085, 0.017, j % 2 ? ivory : 14037543); rect("frame", px + dir * 0.076, 1.68, z, 0.077, 0.102, 0.067, ink);
 }
 block(x, z, span * 2, 0.063, "net"); for (const time of ["present", "after"]) {
  const n = lite ? 10 : 18, curve = (t) => [
   x + (t * 2 - 1) * span, 2.435 - (time === "present" ? 0.042 : 0.28) * 4 * t * (1 - t), z + (time === "present" ? 0.028 : 0.103) * sin(t * 2 * PI)
  ], down = (p, j) => p.map((v, k) => k === 1 ? v - j : v); for (let j = 0; j < n; j++) {
   const l = j / n, r = (j + 1) / n, a = curve(l), b = curve(r); quad(
    "mesh", down(a, 0.906), a, b, down(b, 0.906), time === "present" ? 3160381 : 5523519, 1, 1, 1, time, [l * 82, 0, l * 82, 9, r * 82, 9, r * 82, 0]
   ), rod("frame", a, b, time === "present" ? 0.058 : 0.048, time === "present" ? ivory : 8814700, time), rod("frame", down(a, 0.914), down(b, 0.914), 0.028, 14277586, time);
  }
  for (const t of [0, 1]) rod("frame", curve(t), down(curve(t), 0.914), 0.042, ivory, time);
 }
 const q = x + side * span, forest = 2379074; for (const a of [-1, 1]) {
  const u = q + a * 0.19;
  rod("steel", [u, 0.098, z + 0.185], [u, 2.13, z + 0.305], 0.046, forest), rod("steel", [u, 0.098, z + 1.17], [u, 2.13, z + 0.41], 0.046, forest), rod("frame", [u, 1.1, z + 0.24], [u, 1.1, z + 0.81], 0.033, forest);
 }
 for (let j = 1; j <= 6; j++) rect("frame", q, 0.08 + j * 0.256, z + 1.17 - j * 0.094, 0.4, 0.045, 0.064, forest);
 rect("steel", q, 1.59, z + 0.409, 0.49, 0.054, 0.46, 5272415), rect("frame", q, 2.11, z + 0.35, 0.446, 0.056, 0.109, forest), block(q, z + 0.682, 0.47, 1.04, "referee steps");
}
function stormScatter(w, x, z, width, depth, seed) {
 const rng = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296; for (const side of [-1, 1]) {
  for (let i = 0; i < (w.lite ? 11 : 33); i++) {
   const cx = x + side * width * (0.44 - 0.105 * rng()), cz = z + depth * (rng() - 0.5) * 0.94, t = rng() * PI, size = 0.038 + 0.094 * rng(), V = (a, b, y = 0) => [cx + size * (cos(t) * a + sin(t) * b), deck + 0.013 + y, cz + size * (sin(t) * a - cos(t) * b)];
   w.quad( "decay", V(-0.95, 0), V(-0.08, 0.43, 0.014), V(0.91, 0.07, 4e-3), V(0.06, -0.37, 2e-3), [8089908, 6639664, 5851175, 8878654, 8680023][i % 5], 1, 1, 1, "after" );
  }
  for (let i = 0; i < (w.lite ? 2 : 5); i++) {
   const cx = x + side * width * (0.39 - 0.054 * rng()), cz = z + depth * (rng() - 0.5) * 0.74, y = deck + 3e-3 + i * 7e-4, sx = 0.16 + rng() * 0.43, sz = 0.43 + rng() * 0.78, angle = rng() - 0.5, v = (u, f) => [cx + sx * (u + angle * f), y, cz + sz * f];
   w.quad("puddle", v(-0.97, -0.28), v(-0.59, 0.83), v(0.89, 0.18), v(0.69, -0.64), 5071195, 1, 1, 1, "after");
  }
 }
}
export { hoop, stormScatter, volleySet };
