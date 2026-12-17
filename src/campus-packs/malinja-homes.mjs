import { malinjaRise } from "./malinja-profile.mjs";
const pi = Math.PI, cream = 14801866, porcelain = 15196112, zinc = 9540756, rail = 4740179, glass = 3426375, shadow = 3817793, plaster = [14801605, 14737620, 12832438, 14072999, 14275517, 14081251, 14863285, 13947582], tile = [8799030, 7359811, 6510419, 11490116, 7231057, 7819330, 9131331], shade = [4158574, 10242624, 7699584, 11774094, 4547186, 8556680, 8544346, 10728880], HOME_PITCH = 6.07, HOME_START = 10.45, HOME_COUNT = 15, HOME_STEPS = [1.65, 1.36, 0.95, 0.52, 0.2], terracePad = (side, i) => 0.19 + malinjaRise(HOME_START + (i + 1) * HOME_PITCH) + (side < 0 ? HOME_STEPS[i] ?? 0 : 0);
function flowerpot(k, r, s, h, scale = 1) {
 const { rod, face, rng } = k, w = 0.157 * scale; rod([r, h, s], [r, h + 0.289 * scale, s], w * 0.7, 10706240, 1, 6, w); for (let j = 0; j < (k.lite ? 5 : 9); j++) {
  const a = j * 2.399, rise = (0.44 + rng() * 0.35) * scale, length = (0.2 + rng() * 0.15) * scale, c = Math.cos(a), d = Math.sin(a), dx = c * length, dz = d * length;
  face([6517049, 7506250, 4942134][j % 3], [[r, h + 0.191 * scale, s], [r + dx * 0.52 - d * 0.082, h + rise, s + dz * 0.52 + c * 0.082], [r + dx, h + rise - 0.08, s + dz], [r + dx * 0.52 + d * 0.08, h + rise, s + dz * 0.52 - c * 0.08]], 1, [0.45, 0.97, 1.24, 0.94]);
 }
}
function retaining(k, s, pad, start) {
 const { box, face, rod, rng } = k, wall = -6.58, base = malinjaRise(s - HOME_PITCH / 2), a = s - HOME_PITCH / 2;
 box(wall - 0.16, (pad + base - 0.11) * 0.5, s, 0.31, pad - base + 0.11, HOME_PITCH - 5e-3, 7630693); const tiers = Math.max(2, Math.round((pad - base) / 0.234)), depth = (pad - base) / tiers;
 for (let j = 0; j < tiers; j++) {
  const count = 14 + j % 2, h = base + depth * j; for (let n = 0; n < count; n++) {
   const z = a + n * HOME_PITCH / count + 7e-3, w = HOME_PITCH / count - 0.016, q = wall + 9e-3 + rng() * 0.018;
   face([12168082, 12496532, 10458239, 14075821, 11381653, 13088926][Math.floor(rng() * 6)], [
    [q, h + 0.03, z], [q, h + 0.01, z + w * 0.72], [q, h + 0.08, z + w], [q, h + depth - 0.045, z + w * 0.96], [q, h + depth - 0.011, z + w * 0.25], [q, h + depth * 0.78, z + 0.015]
   ], 1, 0.87 + rng() * 0.16);
  }
 }
 box(wall - 0.16, pad + 0.032, s, 0.39, 0.095, HOME_PITCH - 6e-3, 11642518); for (const y of [0.22, 0.55, 0.82]) box(wall - 0.12, pad + y, s, 0.055, 0.055, HOME_PITCH - 2e-3, 4354430, 2);
 for (let i = 0; i < 4; i++) box(wall - 0.1, pad + 0.42, a + 0.15 + i * 1.53, 0.065, 0.866, 0.065, 5603206, 2); if (start) {
  box(-10.21, pad * 0.5, a - 0.015, 7.23, pad, 0.19, 8616297); for (let j = 0; j < 7; j++) for (let i = 0; i < 14; i++) {
   const r = -6.64 - i * 0.51 - j % 2 * 0.12, h = j * (pad - 0.02) / 7;
   face([11509894, 14010284, 10985347, 13419443][(i + j * 3) % 4], [[r, h + 0.01, a - 0.115], [r - 0.462, h + 0.02, a - 0.115], [r - 0.498, h + 0.155, a - 0.117], [r - 0.21, h + 0.25, a - 0.117], [r - 0.02, h + 0.21, a - 0.115]], 1, 0.77 + rng() * 0.28);
  }
 }
 if (!k.lite) for (let i = 0; i < 4; i++) flowerpot(k, wall - 0.54, s - 2.2 + i * 1.34, pad + 0.01, 0.67 + rng() * 0.41);
}
function home(k, side, i) {
 const s = HOME_START + (i + 0.5) * HOME_PITCH, h = terracePad(side, i), wide = HOME_PITCH, { box, face, block } = k, key = i * 7 + (side === 1 ? 2 : 0), high = side === 1 ? [2, 3, 7, 8, 12].includes(i) : [6, 8, 10, 11].includes(i), off = i === 0 ? 0 : i % 3 === 2 ? 0.23 : 0, front = 11.7 + off, back = 20.7, x = (front + back) / 2, top = high ? 6.43 : 3.44, roof = tile[(i + +(side > 0) * 2) % 7], color = plaster[key % 8], soffit = shade[(5 * key + 3) % 8], raised = side < 0 && i < 5, detail = i < 11 && !k.lite, b = (r, y, z, w, t, d, c, m = 1, g = 1) => box(side * r, h + y, s + z, w, t, d, c, m, g), p = (r, y, z) => [side * r, h + y, s + z], plane = (c, coords, g = 1, m = 1) => face(c, coords.map((q) => p(...q)), m, g);
 block(side * 13.87, s, 14.74, wide + 2e-3), b(raised ? 14.105 : 13.97, (-h - 1.25) / 2, 0, raised ? 14.67 : 14.94, h + 1.25, wide - 6e-3, 10063744), b(9.175, 0.018, 0, 5.3, 0.057, wide - 8e-3, 11906721), b(x, top * 0.5, 0, back - front, top, wide - 0.012, color), b(x, top - 0.09, 0, back - front + 0.37, 0.24, wide - 0.012, cream);
 for (const [r, y] of [[front - 0.61, top - 0.05], [back + 0.43, top - 0.02]]) {
  const z = wide * 0.5 - 3e-3, peak = top + 1.28; plane(roof, [[r, y, -z], [x, peak, -z], [x, peak, z], [r, y, z]], r < x ? 1 : 0.81);
  for (const a of [-z, z]) plane(color, [[r, y, a], [x, peak, a], [x, y, a]], 0.93); if (b(r, y - 0.056, 0, 0.125, 0.164, wide - 0.014, 6704708), detail)
   for (let j = 1; j <= 9; j++) {
    const v = j / 10, w = r + (x - r) * v, y0 = y + (peak - y) * v;
    plane(roof, [[w, y0 + 0.016, -z], [w + 0.086 * Math.sign(x - r), y0 + 0.041, -z], [w + 0.086 * Math.sign(x - r), y0 + 0.041, z], [w, y0 + 0.016, z]], j % 3 === 0 ? 0.72 : 0.83);
   }
 }
 b(x, top + 1.29, 0, 0.185, 0.123, wide - 0.01, roof), b(front - 0.64, top - 0.21, 0, 0.135, 0.147, wide - 0.031, 5593176), b(front - 0.11, top * 0.46, -2.85, 0.108, top * 0.91, 0.108, zinc, 2), b(front - 0.33, top - 0.334, -2.85, 0.56, 0.084, 0.096, zinc, 2), b(front - 0.024, 1.25, -1.42, 0.064, 2.36, 1.13, i % 2 ? 6049856 : 5258802), b(front - 0.067, 1.44, 1.07, 0.086, 1.36, 2.77, glass, 2), b(front - 0.156, 0.743, 1.07, 0.235, 0.114, 3, cream), b(front - 0.15, 2.71, 0.02, 0.131, 0.217, wide - 0.34, 6446933);
 for (let j = 0; j < (detail ? 12 : 4); j++) { const z = -0.29 + j * 2.72 / (detail ? 11 : 3); b(front - 0.121, 1.434, z, 0.035, 1.367, 0.034, detail ? 10266019 : 7701118, 2); }
 if (high) {
  for (const j of [-1, 1]) {
   const z = j * 1.36; b(front - 0.061, 4.685, z, 0.155, 1.55, 2.12, glass, 2), b(front - 0.18, 3.856, z, 0.355, 0.127, 2.35, cream);
   for (const q of [-0.95, 0, 0.95]) b(front - 0.16, 4.68, z + q, 0.069, 1.55, 0.079, porcelain, 2); b(front - 0.144, 5.26, z, 0.081, 0.062, 2.11, cream);
  }
  if (i % 3 !== 1 && (b(front - 0.331, 5.46, 2.14, 0.56, 0.525, 0.79, 11842217), b(front - 0.622, 5.46, 2.14, 0.03, 0.399, 0.55, 6911092, 2), detail))
   for (let j = -2; j < 3; j++) b(front - 0.649, 5.46 + j * 0.072, 2.14, 0.043, 0.026, 0.532, 11712947, 2);
 }
 const tip = i % 5 === 4 ? 8.17 : 6.82, lo = 2.49 + i % 3 * 0.058, hi = 3.045 + i % 2 * 0.045, cover = i % 4 === 0 ? roof : soffit;
 plane(cover, [[front + 0.02, hi, -2.987], [tip, lo, -2.987], [tip, lo, 2.987], [front + 0.02, hi, 2.987]]), b(tip, lo - 0.081, 0, 0.112, 0.178, 5.976, cover); for (const z of [-2.79, 2.79])
  b(tip + 0.13, lo * 0.495, z, 0.117, lo, 0.119, 7042415, 2), b(9.26, 0.597, z, 5.17, 1.16, 0.123, i % 3 === 0 ? 10381137 : color), k.rod(p(tip + 0.095, lo - 0.13, z), p(front, hi - 0.12, z), 0.064, 7370606, 2, 4);
 if (detail) for (let j = 0; j <= 14; j++) {
  const z = -2.91 + j * 0.416; plane(cover, [[front, hi + 0.025, z], [tip, lo + 0.025, z], [tip, lo + 0.025, z + 0.046], [front, hi + 0.025, z + 0.046]], 0.75);
 }
 if (raised) retaining(k, s, h, i === 0);
 else {
  const grille = i % 4 === 1 ? 7831414 : i % 3 ? 4016714 : 5984585; for (const z of [-2.78, 2.78])
   b(6.69, 0.805, z, 0.272, 1.664, 0.285, color), b(6.69, 1.685, z, 0.314, 0.084, 0.332, cream);
  for (const y of [0.18, 1.29, 1.466]) b(6.69, y, 0, 0.074, 0.066, 5.43, grille, 2); i % 3 === 2 && b(6.68, 0.425, 0, 0.091, 0.544, 5.24, grille, 2); const bars = detail ? 26 : 13;
  for (let j = 0; j <= bars; j++) { const z = -2.58 + j * 5.16 / bars; plane(grille, [[6.637, 0.151, z], [6.637, 1.508, z], [6.637, 1.508, z + 0.044], [6.637, 0.151, z + 0.044]], 1, 2); }
  b(6.64, 0.81, 0, 0.105, 1.423, 0.088, grille, 2), detail && i % 2 && flowerpot(k, side * 7.16, s - 2.13, h + 0.045, 1.18);
 }
 if (i === 0 || i === HOME_COUNT - 1) {
  const sign = i === 0 ? -1 : 1, z = sign * (wide * 0.5 + 5e-3); b(15.77, 1.704, z, 0.831, 3.37, 0.16, 10176825); for (const r of [13.63, 18.43]) {
   b(r, 1.642, z, 2.49, 1.302, 0.097, glass, 2), b(r, 2.489, z + sign * 0.222, 2.85, 0.145, 0.61, roof);
   for (let j = -4; j <= 4; j++) b(r + j * 0.263, 1.642, z + sign * 0.062, 0.031, 1.36, 0.041, zinc, 2);
  }
  b(13.655, 0.24, z + sign * 0.22, 14.07, 0.504, 0.154, side === 1 ? 5333314 : 9929578); for (let j = 0; j <= 12; j++) b(6.97 + j * 1.085, 0.977, z + sign * 0.225, 0.048, 1.59, 0.051, zinc, 2);
  for (let j = 0; j < 6; j++) b(13.655, 0.535 + j * 0.218, z + sign * 0.225, 14.07, 0.022, 0.029, zinc, 2);
 }
}
function addTerraces(k) { for (const side of [-1, 1]) for (let i = 0; i < HOME_COUNT; i++) home(k, side, i); return HOME_COUNT * 2; }
function addCornerGreen(k, r, s, h, size = 1) {
 const { rng, rod, face } = k; for (let j = 0; j < 10; j++) {
  const a = j * 2.398, c = Math.cos(a), d = Math.sin(a), len = (0.36 + rng() * 0.76) * size, up = (0.72 + rng() * 0.72) * size, p = (w, y, t) => [r + c * w - d * t, h + y, s + d * w + c * t], mid = p(len * 0.7, up, 0), end = p(len, up * 0.71, 0), stem = p(0, 0, 0);
  rod(stem, mid, 0.014 * size, 6058808, 1, 3); for (const side of [-1, 1]) {
   const w = side * size * 0.152, q = p(len * 0.64, up * 0.95, w);
   face(5928505, [stem, p(len * 0.35, up * 0.66, w * 0.9), q, mid], 1, [0.6, 0.85, 1.1, 0.88]), face(j % 3 ? 7904325 : 5401906, [mid, q, end], 1, [0.94, 1.07, 1.2]);
  }
 }
}
function addPots(k, r, s, h, scale) { flowerpot(k, r, s, h, scale); }
export { HOME_COUNT, HOME_PITCH, HOME_START, HOME_STEPS, addCornerGreen, addPots, addTerraces, terracePad };
