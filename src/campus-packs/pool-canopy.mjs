const POOL_CANOPY = Object.freeze({
 eave: 3.58, rise: 2.62, halfSpan: 6.275, footX: 6.072, base: 0.284, frames: Object.freeze([-8.5, -6.94, -5.38, -3.82, -2.26, -0.7, 0.86]), overhang: 0.38, westX: -13.546,
 westFeet: Object.freeze([-8.31, -4.51, -0.7])
});
function drawPoolCanopy({ hard, rod, expose, lite = !1 }) {
 const { eave, rise, halfSpan: H, footX, base, frames, overhang } = POOL_CANOPY, R = (H * H + rise * rise) / (2 * rise), edge = Math.asin(H / R), n = lite ? 12 : 20, step = 2 * edge / n, z0 = frames[0] - overhang, z1 = frames.at(-1) + overhang, mid = (z0 + z1) * 0.5, L = z1 - z0, steel = "#a4b2b9", pale = "#d6dee0", shadow = "#657d8d", blue = "#1e5389", dark = "#123d68", point = (z, i, drop = 0) => {
  const a2 = i * step - edge; return [R * Math.sin(a2), eave + rise - R * (1 - Math.cos(a2)) - drop, z];
 }; for (let j = 0; j < n; j++) {
  const [ax, ay] = point(mid, j), [bx, by] = point(mid, j + 1), tilt = Math.atan2(by - ay, bx - ax);
  if (hard((ax + bx) * 0.5, (ay + by) * 0.5, mid, Math.hypot(bx - ax, by - ay) + 0.021, 0.087, L + j % 2 * 3e-3, j % 2 ? "#bdc9ce" : "#c4cfd3", tilt), !lite)
   for (const t of [0.25, 0.5, 0.75]) hard(ax + (bx - ax) * t, ay + (by - ay) * t + 0.041, mid, 0.031, 0.041, L - 8e-3, steel, tilt);
 }
 for (let j = 0; j <= n; j++) { const [x, y] = point(mid, j); hard(x, y - 0.084, mid, 0.077, 0.106, L + 0.012, j % 2 ? steel : shadow, edge - j * step); }
 frames.forEach((z, k) => {
  const end = k === 0 || k === frames.length - 1; for (let i = 0; i < n; i++) {
   const a2 = point(z, i, 0.148), b2 = point(z, i + 1, 0.148), c2 = point(z, i, 0.553), d2 = point(z, i + 1, 0.553);
   rod(c2, d2, end ? 0.093 : 0.076, end ? pale : steel), end && rod(a2, b2, 0.079, pale), (end || !lite) && rod(i % 2 ? c2 : a2, i % 2 ? b2 : d2, 0.047, end ? steel : shadow);
  }
  for (const side of [-1, 1]) {
   const x = side * footX, h = eave - 0.077;
   hard(x, (h + 0.07) * 0.5, z, 0.18, h - 0.07, 0.18, blue), hard(x, 0.212, z, base, 0.276, base, dark), hard(x, 0.395, z, 0.203, 0.09, 0.203, "#739eb8"), hard(x, h - 0.09, z, 0.46, 0.166, 0.225, shadow), rod([x, h - 0.86, z], point(z, side < 0 ? 1 : n - 1, 0.55), 0.114, blue), expose(x, z, base, base);
  }
 }); for (const sign of [-1, 1]) {
  const x = sign * H;
  hard(x, eave - 0.075, mid, 0.135, 0.189, L + 0.081, pale), hard(x, eave - 0.213, mid, 0.097, 0.103, L + 0.013, shadow), hard(x + sign * 0.115, eave - 0.11, mid, 0.11, 0.11, L + 0.081, shadow), hard(sign * footX, eave - 0.499, mid, 0.177, 0.134, L - 0.444, dark);
  for (let k = 1; k < frames.length; k++) hard(sign * footX, eave - 0.586, (frames[k - 1] + frames[k]) * 0.5, 0.074, 0.04, 1.18, "#eef3f5");
 }
 const { westX, westFeet } = POOL_CANOPY, a = westX - 0.215, b = -footX - 0.044, c = -8.64, d = 0.074, w = b - a, depth = d - c, lz0 = frames[0] - 0.09, lz1 = westFeet.at(-1) + 0.09; hard((a + b) * 0.5, 2.755, (c + d) * 0.5, w, 0.108, depth, "#e3e6de"), hard(-6.12, 2.556, (lz0 + lz1) * 0.5, 0.14, 0.152, lz1 - lz0, shadow);
 for (const x of [a + 0.05, b - 0.05]) hard(x, 2.653, (c + d) * 0.5, 0.105, 0.153, depth + 0.014, shadow); for (const z of westFeet)
  hard(westX, 1.359, z, 0.153, 2.574, 0.153, blue), hard(westX, 0.198, z, base, 0.248, base, dark), hard((a + b) * 0.5, 2.556, z, w - 0.061, 0.152, 0.118, steel), expose(westX, z, base, base);
 for (let j = 0; j <= 8; j++) hard((a + b) * 0.5, 2.824, c + 0.044 + j * (depth - 0.088) / 8, w + 8e-3, 0.038, 0.082, j % 2 ? pale : "#afc0c1"); const sx = 11.61; for (const side of [-1, 1]) {
  const x = sx + side * 1.417; hard(x, 2.646, 0, 0.139, 0.144, 10.069, "#35675d"); for (const z of [-4.8, 0, 4.8])
   hard(x, 1.331, z, 0.119, 2.527, 0.116, "#36685d"), hard(x, 0.23, z, 0.22, 0.338, 0.22, "#617985"), rod([x, 2.25, z], [x - side * 0.642, 2.58, z], 0.081, "#628a78"), expose(x, z, 0.22, 0.22);
 }
 for (const z of [-4.8, 0, 4.8]) hard(sx, 2.538, z, 3.39, 0.116, 0.104, "#467565");
}
export { POOL_CANOPY, drawPoolCanopy };
