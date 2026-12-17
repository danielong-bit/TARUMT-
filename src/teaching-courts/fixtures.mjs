import { sides, tau } from "./bay-kit.mjs";
const light = "#f9faf6", frame = "#454444", seatPalette = ["#1772b1", "#203f83", "#274887", "#182f6f", "#eeae19"];
function chair(k, x, y, z, yaw, style = "stack", hue = seatPalette[0]) {
 const wide = style === "banquet", writing = style === "lecture", key = "Seat " + style + " " + hue; k.repeated(key, ({ box, face }) => {
  const leg = wide ? "#a89c85" : frame, top = wide ? 0.96 : 0.86, path = [[0.45, 0.165, -0.175], [0.59, 0.204, -0.207], [top - 0.055, 0.218, -0.252], [top - 0.015, 0.18, -0.258], [top, 0.116, -0.261]], side = (i, d) => [path[i][2] + d, path[i][0], path[i][1]], neg = ([x2, y2, z2]) => [x2, y2, -z2];
  for (let i = 0; i + 1 < path.length; i++) {
   const p2 = side(i, 0.012), q2 = side(i + 1, 0.012), u = side(i, -0.018), v = side(i + 1, -0.018);
   face([neg(p2), neg(q2), q2, p2], hue, "paint", "scene", [0.78, 0.99, 0.99, 0.78]), face([u, v, neg(v), neg(u)], hue, "paint", "scene", [0.68, 0.86, 0.86, 0.68]), face([p2, q2, v, u], hue, "paint", "scene", 0.74), face([neg(u), neg(v), neg(q2), neg(p2)], hue, "paint", "scene", 0.84);
  }
  const p = side(path.length - 1, 0.012), q = side(path.length - 1, -0.018); if (face([neg(p), neg(q), q, p], hue), box(0.016, 0.455, 0, 0.426, wide ? 0.065 : 0.045, 0.416, hue), wide && !k.lite) {
   for (const s of sides) {
    const bottom = side(1, -0.019), top2 = side(3, -0.018), rim = [bottom, top2, [top2[0] - 6e-3, top2[1], top2[2] - 0.014], [bottom[0] - 6e-3, bottom[1], bottom[2] - 0.014]];
    face(s === 1 ? rim : rim.map(neg).reverse(), "#b69d7b", "paint", "scene", [0.76, 1.1, 0.95, 0.54]);
   }
   const a = side(3, -0.019), b = side(4, -0.018); face([a, b, neg(b), neg(a)], "#ac756c", "paint", "scene", [0.6, 0.76, 0.83, 0.62]);
  }
  for (const sx of sides) for (const sz of sides) {
   const a = (x2) => [sx * (0.165 + 0.037 * x2), 0.437 - 0.432 * x2, sz * (0.168 + 0.016 * x2)], b = (x2, i) => {
    const p2 = a(x2), t = i * tau / 3; return [p2[0] + Math.sin(t) * 0.014, p2[1], p2[2] + Math.cos(t) * 0.014];
   }; for (let i = 0; i < 3; i++) face([b(1, i), b(1, i + 1), b(0, i + 1), b(0, i)], leg);
  }
  writing && (box(0.02, 0.594, -0.214, 0.028, 0.32, 0.035, "#24242a"), box(0.112, 0.752, -0.139, 0.341, 0.036, 0.266, "#36373c"));
 }, x, y, z, yaw);
}
function ceilingLamp(k, x, y, z, w = 1.2, d = 0.56) {
 if (k.box(x, y, z, w, 0.066, d, "#c6c5bc"), k.plane("D", x, y - 0.034, z, w - 0.055, d - 0.055, "#737971"), k.plane("D", x, y - 0.036, z, w - 0.058, d - 0.058, "#f9fcff", "glow", "present"), !k.lite)
  for (const s of [-0.33, -0.166, 0, 0.166, 0.33]) k.plane("D", x + s * w, y - 0.041, z, 0.011, d - 0.04, "#adb6af");
}
function ceilingFan(k, x, y, z, r = 0.69) {
 k.ring(x, y - 0.14, z, 0.025, 0.28, "#a1a098", "paint", 6), k.ring(x, y - 0.28, z, 0.107, 0.118, "#f0ead8", "paint", 9, 0.14); for (let i = 0; i < 3; i++) {
  const a = i * tau / 3, c = Math.cos(a), s = Math.sin(a), end = (u, v, h) => [x + u * c - v * s, y - 0.277 + h, z + s * u + c * v], pts = [end(0.09, -0.041, 0), end(0.09, 0.041, 0.018), end(r, 0.076, 0.037), end(r, -0.076, -0.015)];
  k.face(pts, "#bdbeb2"), k.face(pts.reverse(), "#e0dcd0");
 }
}
function aircon(k, x, y, z, normal = 1, s = 0.8) {
 k.box(x, y, z, s, s * 0.68, s * 0.37, "#dbd8cc", "paint"); const t = z + normal * s * 0.189, side = normal === 1 ? "S" : "N"; k.plane(side, x - 0.12 * s, y, t, 0.67 * s, 0.56 * s, "#4f5150");
 for (let i = 0; i < 7; i++) k.plane(side, x - 0.12 * s, y + (i - 3) * 0.077 * s, t + normal * 4e-3, 0.67 * s, 0.017 * s, "#b7b4a9");
 k.plane(side, x + 0.33 * s, y + 0.15 * s, t, 0.16 * s, 0.056 * s, "#6c92a3"); for (const n of sides) k.box(x + n * s * 0.35, y - s * 0.38, z, 0.054, 0.07, s * 0.48, "#797c76", "paint");
}
function grove(k, x, y, z, r = 0.5, era = "scene", tall = 1) {
 const colors = ["#52682e", "#8c9a42", "#5b7e39", "#628448", "#6b8446"], n = k.lite ? 7 : 13; for (let i = 0; i < n; i++) {
  const theta = tau * i / n + k.rand() * 0.52, l = r * (0.68 + k.rand() * 0.48), h = r * tall * (0.62 + k.rand() * 0.5), lobe = (a, b2, v) => [x + Math.sin(theta) * a * l + Math.cos(theta) * b2 * l, y + h * v, z + Math.cos(theta) * a * l - Math.sin(theta) * b2 * l], color = colors[i % colors.length], b = lobe(0.02, 0, 0), p = lobe(0.58, -0.156, 0.83), q = lobe(0.58, 0.166, 0.82), m = lobe(0.54, 0, 0.94), e = lobe(1, 0.01, 0.71);
  k.face([b, p, m], color, "leaf", era, [0.29, 0.83, 1]), k.face([b, m, q], color, "leaf", era, [0.3, 1, 0.71]), k.face([m, p, e], color, "leaf", era, [1, 0.83, 0.76]), k.face([m, e, q], color, "leaf", era, [0.99, 0.88, 0.67]);
 }
}
function vine(k, x, y, z, len = 2.1, direction = "N") {
 const sx = direction === "S" || direction === "N" ? 1 : 0, sz = 1 - sx, sign = direction === "N" || direction === "W" ? -1 : 1, sample = (s, d, v) => [x + sx * d + sign * sz * v, y - s, z + sz * d + sign * sx * v], steps = Math.ceil(len / (k.lite ? 0.21 : 0.14));
 let p = sample(0, 0, 0.011); for (let i = 1; i <= steps; i++) {
  const s = len * i / steps, u = 0.07 * Math.sin(i * 0.63) + s * 0.022, q = sample(s, u, 0.049 + Math.cos(i * 0.82) * 0.03);
  k.face([p, q, [q[0] + sx * 0.017, q[1], q[2] + sz * 0.017], [p[0] + sx * 0.018, p[1], p[2] + sz * 0.018]], "#535526", "leaf", "after");
  const c = ["#60783e", "#6f8a4b", "#8b9c58", "#415b38"][i % 4], e = i % 2 ? -1 : 1, r = 0.068 + k.rand() * 0.114, a = sample(s + 0.025, u + 0.66 * e * r, r * 0.55), b = sample(s + 0.87 * r, u + 0.41 * e * r, r), t = sample(s + 1.43 * r, u + 1.17 * e * r, r * 0.79);
  k.face([q, a, t], c, "leaf", "after", [0.52, 0.87, 0.66]), k.face([q, t, b], c, "leaf", "after", [0.58, 0.72, 1]), p = q;
 }
}
function stoneTable(k, x, z, color = "#5b7963") {
 k.repeated("Terrazzo table / " + color, ({ ring, beam }) => {
  ring(0, 0.038, 0, 1.37, 0.065, "#9e9b89", "paint", 18), ring(0, 0.805, 0, 0.546, 0.085, "#dcd8c5", "paint", 18), ring(0, 0.404, 0, 0.109, 0.708, color, "paint", 7, 0.149);
  for (let i = 0; i < 6; i++) {
   const dx = Math.cos(i * tau / 6), dz = Math.sin(i * tau / 6); ring(dx * 0.915, 0.496, dz * 0.915, 0.188, 0.068, "#d7d2c0", "paint", 10);
   for (const s of sides) beam([dx * 0.915 + dz * s * 0.09, 0.065, dz * 0.915 - dx * s * 0.09], [dx * 0.915 + dz * s * 0.055, 0.463, dz * 0.915 - dx * s * 0.055], 0.064, color);
  }
 }, x, 0.021, z, k.rand() * 0.52), k.block(x, z, 1.96, 1.96), k.contact(x, z, 2.65, 2.65, 0.097);
}
function notices(k, side, x, y, z, w = 1.2, h = 0.82, word = "STUDIO") {
 k.sign(side, x, y, z, w, h, word, "#f5eeda", "#6a6551", (g) => {
  g.fillStyle = "#ddd6bc", g.fillRect(7, 4, 498, 120), g.fillStyle = "#514b44", g.fillRect(13, 7, 486, 114); for (let i = 0; i < 5; i++) {
   if (g.save(), g.translate(66 + i * 94, 66), g.rotate((i % 3 - 1) * 0.053), g.fillStyle = ["#eeeae2", "#c2d6dc", "#f1d9a8", "#ebe6da", "#cfc5ad"][i], g.fillRect(-36, -48, 75, 94), g.fillStyle = ["#725047", "#233445", "#55694f"][i % 3], g.fillRect(-31, -38, 64, 8), i === 2)
    g.font = "bold 15px Arial", g.fillText(word, 1, -16, 62), g.strokeRect(-29, 0, 60, 35), g.strokeRect(-20, 1, 18, 27), g.strokeRect(-6, 5, 17, 17);
   else for (let j = 0; j < 9; j++) g.fillRect(-30, -20 + j * 7, 46 + Math.sin(i + j) * 12, 1.6); g.restore();
  }
 });
}
function fallen(k, x, y, z, r = 1, density = 10) {
 for (let i = 0; i < (k.lite ? density * 0.6 : density); i++) {
  const a = k.rand() * tau, dx = x + r * (k.rand() - 0.5), dz = z + r * (k.rand() - 0.5), l = 0.06 + k.rand() * 0.15, p = (u, v, o) => [dx + (Math.cos(a) * u + Math.sin(a) * v) * l, y + o, dz + (Math.sin(a) * u - Math.cos(a) * v) * l];
  k.face([p(-0.58, 0, 4e-3), p(-0.07, -0.17, 1e-3), p(0.62, 0, 8e-3), p(0.13, 0.22, 2e-3)], i % 3 ? "#956034" : "#67412a", "leaf", "after");
 }
}
export { aircon, ceilingFan, ceilingLamp, chair, fallen, grove, notices, stoneTable, vine };
