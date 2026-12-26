import { PI } from "./kit.mjs";
import { anchor, tile } from "./placement.mjs";
// Looking from the rear towards the shops, bands of orange, yellow, green
// and turquoise cross the hall. Keep each bank of joined tops one colour.
const black = 0x1d2024;
const laminates = [0xf07134, 0xffd32c, 0x8aca30, 0x2cb7bf];
const shells = [0x1544a8, 0x1b4fb8, 0x12388c, 0x2058c4, 0x17409b, 0x0f327a, 0x183d98, 0x194eb1, 0x2c2425, 0x362e32, 0x201e23, 0xd4d5d0];
function chair(k, x, z, sign, yaw, color) {
 const { box, piece } = k, a = yaw + (sign < 0 ? PI : 0), c = Math.cos(a), s = Math.sin(a);
 const at = (xx, zz) => [x + xx * c + zz * s, z - xx * s + zz * c];
 const [xb, zb] = at(0, 0.152);
 piece("round", x, 0.438, z, 0.427, 0.057, 0.395, color, "poly", a);
 piece("back", xb, 0.621, zb, 0.489, 0.412, 0.119, color, "poly", a);
 for (const side of [-1, 1]) for (const d of [-1, 1]) {
  const [xp, zp] = at(side * 0.164, d * 0.145);
  box(xp, 0.211, zp, 0.038, 0.419, 0.035, color, "poly", a, -d * 0.08, side * 0.085);
 }
 k.counts.chairs++;
}
function table(k, left, right, z, color, n = 2) {
 const { box, piece, rand, lite } = k, x = (left + right) / 2, w = right - left; piece("round", x, 0.755, z, w - 8e-3, 0.045, 0.74, color, "poly"); for (const s of [-1, 1]) {
  const xi = x + s * (w / 2 - 0.122); box(x, 0.695, z + s * 0.238, w - 0.218, 0.068, 0.033, black, "metal"); for (const t of [-1, 1]) box(xi, 0.36, z + t * 0.24, 0.041, 0.724, 0.041, black, "metal");
  box(xi, 0.13, z, 0.041, 0.038, 0.493, black, "metal"), lite || box(xi, 0.682, z, 0.043, 0.071, 0.489, black, "metal");
 }
 box(x, 0.141, z, w - 0.2, 0.043, 0.031, black, "metal"); for (let i = 0; i < n; i++) {
  const seat = left + (i + 0.5) * w / n; for (const sign of [-1, 1]) {
   const heading = (rand() - 0.5) * 0.21, offset = 0.543 + 0.061 * rand(), choice = Math.floor(rand() * shells.length);
   chair(k, seat + (rand() - 0.5) * 0.048, z + sign * offset, sign, heading, shells[choice]);
  }
 }
 k.counts.tables++;
}
function run(k, z, spans, color, tabletops) {
 for (const [a, b, n = 1, chairs = 2, retiredChairDraws = 0] of spans) {
  for (let i = 0; i < n; i++) { const left = a + (b - a) * i / n, right = a + (b - a) * (i + 1) / n; table(k, left, right, z, color, chairs), tabletops.push({ left, right, z }); }
  // Preserve the random stream for all other chairs and shop furnishings.
  for (let i = 0; i < retiredChairDraws; i++) k.rand();
  const x = (a + b) / 2; k.solid(x, z, b - a + 0.015, 1.606, 0, { sightMaxY: tile + .86, gradeAnchor: anchor }), k.contact(x, z, b - a + 0.62, 2.15);
 }
}
function dining(k) {
 const { box, piece, fan, counts } = k; k.set("salon"); const rows = [-16.84, -14.6, -12.36, -10.12, -7.66, -5.44, -3.2, -0.96, 1.28, 3.52, 9.29, 11.55, 13.81, 16.07], tabletops = [];
 for (const [i, z] of rows.entries()) {
  const spans = [];
  // Leave a dedicated 2.98 game-unit service lane instead of the former 1.14-unit squeeze.
  if (i < 4) spans.push([-54.86, -53.65, 1, 2, 16]);
  if (i >= 4 && i % 2 === 1) spans.push([-54.54, -53.27, 1]);
  if (!k.a.highRelief || i !== 5) spans.push([-53.15, -50.7, 2]);
  if (i < 3) spans.push([-48.82, -46.99, 1, 3]);
  if (i >= 4 && i < 10 && (!k.a.highRelief || i > 8)) spans.push([-48.82, -46.42, 2]);
  run(k, z, spans, laminates[Math.floor(i / 2) % laminates.length], tabletops);
 }
 // Fixtures sit at centres of 600 mm ceiling tiles. Beyond the crosswalk
 // the hall narrows on the east side, leaving a separate roof over the shop.
 for (const z of [-18.3, -14.1, -9.9, -5.7, -1.5, 2.7, 9.9, 13.5, 17.1]) {
  const xs = z < 7.75 ? [-55.5, -51.9, -47.7] : [-54.9, -51.3];
  for (const x of xs) {
   fan(x, 3.19, z, counts.fans + 1);
   piece("cone", x, 2.968, z, 0.202, 0.123, 0.202, 0x525355, "metal");
  }
 }
 for (const z of [-19.5, -16.5, -13.5, -10.5, -7.5, -4.5, -1.5, 1.5, 4.5, 8.7, 11.7, 14.7, 17.7]) {
  const xs = z < -6.41 ? [-57.3, -54.3, -50.1, -46.5] :
   z < 7.75 ? [-54.3, -50.1, -46.5] : [-55.5, -53.1, -50.1];
  for (const x of xs) {
   if (z === -19.5 && x < -53) continue; // Stalls have their own bulkhead lighting.
   k.set("salon");
   piece("drum", x, 3.182, z, 0.21, 0.024, 0.21, 0x9ca3a8, "metal");
   k.set("present");
   piece("drum", x, 3.166, z, 0.165, 0.016, 0.165, 0xfffef8, "lamp");
   counts.lights++;
  }
 }
 for (const z of [5.7, 6.9]) {
  k.set("shell");
  box(-50.4, 3.165, z, 1.18, 0.05, 0.23, 0x7d7975, "metal");
  k.set("present");
  box(-50.4, 3.135, z, 1.12, 0.02, 0.18, 0xfffef4, "lamp");
 }
 for (const [i, [hint, z]] of [[-54.26, -14.6], [-51.66, -12.36], [-51.65, -7.66], [-53.91, -5.44], [-52.65, -3.2], [-51.42, 1.28], [-47.83, 3.52], [-51.36, 11.55], [-52.65, 16.07]].entries()) {
  const top = tabletops.find((t) => t.z === z && hint >= t.left && hint <= t.right && t.right - t.left >= 0.68); if (!top) continue;
  const x = Math.max(top.left + 0.26, Math.min(top.right - 0.38, hint)), ang = 0.025 + 0.044 * i;
  k.set("present"), piece("round", x, 0.794, z, 0.461, 0.031, 0.305, i % 2 ? 10961960 : 7834224, "poly", ang), piece("drum", x - 0.025, 0.823, z, 0.225, 0.032, 0.225, 15066329, "poly"), piece("cone", x - 0.028, 0.854, z, 0.175, 0.044, 0.185, i % 2 ? 16379868 : 13073191, "poly");
  for (let j = 0; j < 3; j++) piece("drum", x + 0.025 - j * 0.041, 0.882, z + Math.sin(j) * 0.026, 0.048, 0.026, 0.048, [11946018, 6522180, 15186497][j], "paint");
  box(x + 0.139, 0.831, z, 0.014, 0.014, 0.197, 10792106, "metal", ang + 0.12), piece("cone", x + 0.294, 0.862, z - 0.058, 0.072, 0.171, 0.072, i % 2 ? 13878431 : 12899540, "poly", 0, PI), piece("drum", x + 0.294, 0.954, z - 0.058, 0.075, 0.015, 0.075, cream, "poly"), box(x + 0.298, 0.994, z - 0.055, 7e-3, 0.092, 8e-3, 6920069, "poly", 0, 0.14), k.set("after"), i % 3 === 0 && piece("round", x, 0.795, z, 0.461, 0.032, 0.305, 8801848, "poly", ang - 0.34);
  for (let j = 0; j < 3; j++) piece("leaf", x + 0.09 * j, 0.786 + j * 2e-3, z + Math.sin(j) * 0.086, 0.145, 0.018, 0.071, 8941630, "paint", ang + j * 0.73);
 }
}
const cream = 16446697;
export { dining };
