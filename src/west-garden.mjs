import { grove, vine } from "./teaching-courts/fixtures.mjs";
export const pavilionRise = .17;
const tau = 2 * Math.PI, signs = [-1, 1], tint = ["#9e4335", "#ba5d44", "#ad4a37", "#9b453d", "#c86e50"], steel = "#3e3631", shade = "#64443b", white = "#dfddce", sides = (x, z, u, v, a) => [x + Math.cos(a) * u + Math.sin(a) * v, z - Math.sin(a) * u + Math.cos(a) * v];
function roof(k, x, y, z) {
 for (let j = 0; j < 4; j++) {
  const a = j * Math.PI * 0.5, pt = (u, v, lift = 0) => { const [xx, zz] = sides(x, z, u, 2.41 - v, a); return [xx, y + v * 1.006 / 2.41 + lift, zz]; };
  k.face([pt(-2.41, 0), pt(2.41, 0), pt(0, 2.41)], tint[j], "paint", "scene", [0.92, 0.82, 1.15]), k.face([pt(2.41, 0, -0.041), pt(-2.41, 0, -0.041), pt(0, 2.41, -0.041)], shade), k.beam(pt(-2.41, 0, -0.045), pt(2.41, 0, -0.045), 0.102, "#73382f", "paint", "scene", 0.084);
  const count = k.lite ? 18 : 24, dx = 2 * 2.41 / count; for (let n = 0; n < count; n++) {
   const u = -2.41 + (n + 0.5) * dx, t = 2.41 - Math.abs(u), shoulder = dx * 0.29, top = Math.min(t - 0.023, 2.41 - 0.019), accents = tint[(n * 7 + j) % tint.length]; for (const sign of signs) {
    const u1 = u + sign * shoulder, q = [pt(u, -0.031, 0.079), pt(u1, -0.026, 0.014), pt(u1, Math.min(2.41 - Math.abs(u1) - 5e-3, 2.41 - 0.013), 0.013), pt(u, top, 0.079)];
    k.face(sign === 1 ? q : q.reverse(), accents, "paint", "scene", sign === 1 ? 0.83 : 1.16); const cap = [pt(u, -0.031, 0.079), pt(u1, -0.026, 0.014), pt(u, -0.025, 8e-3)];
    k.face(sign === 1 ? cap.reverse() : cap, "#6b352b");
   }
  }
  for (let n = 1; n <= 6; n++) {
   const t = n * 2.41 / 7, span = 2.41 - t;
   k.beam(pt(-span, t, 0.013), pt(span, t, 0.013), 0.021, "#80362c"), k.lite || k.beam(pt(-span, t + 0.014, 0.021), pt(span, t + 0.014, 0.021), 9e-3, "#cd8260");
  }
  const corner = pt(2.41, 0, 0.084), peak = pt(0, 2.41, 0.082);
  k.beam(corner, peak, 0.151, "#a74837", "paint", "scene", 0.162), k.beam(pt(2.41, 0, 0.154), pt(0, 2.41, 0.154), 0.063, "#d38b65"), k.beam(pt(-2.41, 0, -0.12), pt(0, 2.41, -0.12), 0.084, steel);
  for (let u = -1.56; u <= 1.57; u += 0.52)
   k.beam(pt(u, 0.014, -0.099), pt(u, 2.41 - Math.abs(u), -0.099), 0.053, steel);
  for (let t = 0.49; t < 2.2; t += 0.52) k.beam(pt(-(2.41 - t), t, -0.16), pt(2.41 - t, t, -0.16), 0.063, steel);
  j % 2 === 0 && (k.beam(pt(-0.68, 0.596, -0.235), pt(0.68, 0.596, -0.235), 0.091, steel), k.beam(pt(-0.58, 0.596, -0.278), pt(0.58, 0.596, -0.278), 0.055, "#fff2cb", "glow", "present"));
 }
 k.ring(x, y + 1.006 + 0.142, z, 0.154, 0.104, "#ab5440", "paint", 10, 0.105);
}
function pavilion(k, g, p) {
 const { x, y, z, w, d } = p; k.box(x, g + 0.033, z, w - 0.112, 0.142, d - 0.112, "#deccb1", "stone"), k.box(x, y - 0.044, z, w, 0.088, d, "#ece4d5", "tile"); for (const side of signs) {
  for (const [u, v, a, b] of [[0.05, w / 2 + 0.31, w + 0.69, 0.555], [w / 2 + 0.31, 0, 0.555, d]])
   k.box(x + side * u, g - 0.0245, z + side * v, a, 0.057, b, "#645d52", "cement");
  k.plane("U", x, g + 7e-3, z + side * (w / 2 + 0.187), w + 0.662, 0.323, "#ac9d84", "stone"), k.plane("U", x + side * (w / 2 + 0.187), g + 8e-3, z, 0.323, d, "#ac9d84", "stone");
  for (const sideZ of signs) {
   const px = x + side * 1.813, pz = z + sideZ * 1.813, base = [px, y + 0.03, pz];
   k.box(px, y + 0.037, pz, 0.212, 0.075, 0.212, steel, "metal"), k.beam(base, [x + side * 1.89, y + 2.467, z + sideZ * 1.103], 0.073, steel, "metal"), k.beam(base, [x + side * 1.103, y + 2.467, z + sideZ * 1.89], 0.073, steel, "metal"), k.block(px - side * 0.145, pz - sideZ * 0.145, 0.561, 0.561), k.contact(px, pz, 0.757, 0.757, y + 4e-3);
  }
  k.box(x + side * 1.731, y + 2.416, z, 0.091, 0.14, 3.52, steel, "metal"), k.box(x, y + 2.416, z + side * 1.731, 3.52, 0.14, 0.091, steel, "metal"); for (let i = 0; i < (k.lite ? 9 : 22); i++) {
   const u = (k.rand() - 0.5) * 5.11, r = 0.058 + k.rand() * 0.058;
   k.ring(x + u, g + 0.021, z + side * 2.68, r, 0.059, "#726c56", "stone", 6, 0.031), k.ring(x + side * 2.68, g + 0.014, z + u, r, 0.048, "#5e6159", "stone", 6, 0.034);
  }
 }
 roof(k, x, y + 2.29, z); for (const [px, pz] of [[x + 0.45, z + 0.1], [x - 0.26, z - 0.65], [x - 0.68, z + 1.96]])
  vine(k, px, y + 2.448, pz, 1.196, "S");
 k.contact(x, z, 5.12, 5.12, y + 4e-3);
}
function table(k, x, g, z, ink) {
 k.ring(x, g + 0.012, z, 1.289, 0.023, "#adac9a", "stone", 24), k.ring(x, g + 0.779, z, 0.574, 0.078, "#dfdbcf", "stone", 24), k.ring(x, g + 0.708, z, 0.175, 0.081, ink, "paint", 10, 0.245);
 for (let j = 0; j < 4; j++) {
  const a = j * tau / 4 + 0.24, pt = (r, y) => [x + Math.cos(a) * r, g + y, z + Math.sin(a) * r];
  k.beam(pt(0.342, 0.024), pt(0.091, 0.402), 0.125, ink), k.beam(pt(0.091, 0.402), pt(0.358, 0.736), 0.122, ink);
 }
 for (let j = 0; j < 6; j++) {
  const angle = j * tau / 6 + 0.135, u = Math.cos(angle), v = Math.sin(angle), xx = x + 0.937 * u, zz = z + 0.937 * v; k.ring(xx, g + 0.46, zz, 0.182, 0.052, "#e1dfd4", "stone", 12);
  for (const t of signs)
   k.beam([xx + v * 0.108 * t, g + 0.024, zz - u * 0.108 * t], [xx - v * 0.091 * t, g + 0.435, zz + u * 0.091 * t], 0.066, ink), k.beam([xx + u * 0.092 * t, g + 0.025, zz + v * 0.092 * t], [xx - u * 0.082 * t, g + 0.428, zz - v * 0.082 * t], 0.058, ink);
  k.contact(xx, zz, 0.62, 0.62, g + 0.025);
 }
 k.block(x, z, 2.102, 2.04), k.contact(x, z, 2.012, 2.012, g + 0.026);
}
function palm(k, x, g, z, s) {
 const foot = [x, g, z], crown = [x + 0.16 * s, g + 3.036 * s, z - 0.185 * s];
 k.beam(foot, crown, 0.151 * s, "#716353", "stone", "scene", 0.136 * s), k.block(x + 0.064, z - 0.075, 0.237 * s, 0.228 * s);
 for (let n = 0; n < 13; n++) { const t = n / 13; k.ring(x + t * 0.16 * s, g + t * 3.036 * s, z - 0.185 * t * s, 0.112 * s, 0.052 * s, "#968771", "stone", 7, 0.09 * s); }
 for (let j = 0; j < (k.lite ? 8 : 12); j++) {
  const angle = j * 2.4, c = Math.cos(angle), q = Math.sin(angle), reach = s * (1.38 + k.rand() * 0.77), lift = s * (0.924 + k.rand() * 0.61), drop = s * (0.516 + k.rand() * 0.72), p = (t, off, dy = 0) => [
   crown[0] + reach * t * c - q * off, crown[1] + lift * Math.sin(t * 2.536) - drop * t * t + dy, crown[2] + reach * t * q + c * off
  ], amount = k.lite ? 7 : 13; for (let n = 0; n < amount; n++) {
   const t = n / amount, u = (n + 1) / amount, a = p(t, 0), b = p(u, 0), hue = ["#647a3d", "#788043", "#4c6834", "#547744"][j % 4]; for (const side of signs) {
    const off = side * (0.061 + 0.258 * Math.sin(Math.PI * t)) * (k.lite ? 1.17 : 1);
    if (k.face([a, b, p(u, off, -0.098), p(t, off * 0.83, -0.047)], hue, "leaf", "scene", [0.51, 0.79, 0.97, 0.76]), !k.lite) {
     const end = p(u + 0.059, off * 1.42, -0.28 - 0.04 * k.rand()); k.face([p(t, off * 0.791, -0.043), end, p(u, off * 0.86, -0.109)], hue, "leaf", "scene", [0.65, 0.88, 1.14]);
    }
   }
  }
 }
}
function edging(k, g) {
 for (const [x, z, w, d, n, h] of [
  [-191.4, 11.227, 2.38, 0.983, 7, 1.64], [-188.41, 11.214, 2.82, 0.94, 9, 1.54], [-192.48, 16.03, 0.52, 6.65, 10, 1.75], [-192.394, 21.605, 0.61, 3.089, 6, 1.6],
  [-188.736, 23.352, 5.527, 0.718, 10, 1.42], [-181.91, 23.46, 2.323, 0.553, 5, 1.36]
 ]) {
  k.box(x, g + 0.151, z, w, 0.314, d, "#dcb99a", "brick"), k.box(x, g + 0.321, z, w + 0.069, 0.063, d + 0.069, "#978672", "stone"), k.plane("U", x, g + 0.357, z, w - 0.095, d - 0.092, "#584c38"), k.block(x, z, w + 0.044, d + 0.047);
  for (let i = 0; i < n; i++) {
   const t = (i + 0.5) / n - 0.5, a = x + (w > d ? t * w : 0.105 * (k.rand() - 0.5)), b = z + (d >= w ? t * d : 0.125 * (k.rand() - 0.5));
   grove(k, a, g + 0.346, b, 0.38 + k.rand() * 0.377, "scene", h), i % 3 === 0 && grove(k, a, g + 0.38, b, 0.434, "after", 1.915);
  }
 }
 for (const [x, z, h] of [[-187.98, 11.26, 1.032], [-192.38, 20.28, 0.912], [-182.183, 23.394, 1.063]]) palm(k, x, g, z, h); for (let i = 0; i < 11; i++) {
  const z = 16.816 + i * 0.613; for (const side of signs) {
   const x = -184.62 + side * 0.354, yr = g + 0.014; k.box(x, g + 3e-3, z, 0.654, 0.022, 0.558, "#b4ae9d", "stone"), k.plane("U", x, yr + 2e-3, z, 0.59, 0.486, "#c6c2b2", "stone");
   for (const edge of signs) k.plane("U", x + edge * 0.278, yr + 4e-3, z, 9e-3, 0.47, "#9c9989");
  }
 }
 for (let j = 0; j < 6; j++) for (const sign of signs) { const x = -187.07 + j * 0.387, z = 15.973 + sign * 0.268; k.box(x, g + 2e-3, z, 0.343, 0.021, 0.461, "#b7ae98", "stone"); }
 for (let i = 0; i < (k.lite ? 140 : 440); i++) {
  const x = -192.7 + k.rand() * 12.39, z = 10.83 + k.rand() * 12.925; if (z < 16.59 && x > -186.2 || x > -182.43 && z < 20.28 || Math.abs(x + 184.62) < 0.72) continue;
  const size = 0.021 + k.rand() * 0.043; k.plane("U", x, g + 2e-3, z, size, size * 0.76, i % 3 === 0 ? "#766f5e" : "#beb6a0");
 }
 for (let i = 0; i < (k.lite ? 40 : 126); i++) {
  const x = -192.4 + k.rand() * 11.052, z = 16.951 + k.rand() * 6.696, y = g + 0.024 + (x < -187.4 && x > -191.54 && z < 18.04 ? pavilionRise : 0), u = 0.129 * k.rand() + 0.05, v = 0.052 * k.rand() + 0.027;
  k.face([[x - u, y, z], [x, y + 0.013, z + v], [x + u * 0.6, y, z], [x - 0.015, y + 0.012, z - v]], i % 2 ? "#a39141" : "#795030", "leaf", "after");
 }
}
function courtyardObjects(k, g) {
 table(k, -190.196, g, 21.045, "#b45135"), k.box(-191.23, g + 0.435, 12.373, 2.068, 0.104, 0.408, "#8f9982", "stone");
 for (const side of signs) k.box(-191.23 + side * 0.699, g + 0.189, 12.373, 0.153, 0.399, 0.32, "#928c77", "stone"); k.block(-191.23, 12.373, 2.12, 0.432); const u = -188.193, v = 22.304;
 k.ring(u, g + 0.205, v, 0.217, 0.41, "#415f46", "paint", 14, 0.241), k.ring(u, g + 0.433, v, 0.241, 0.157, "#454439", "paint", 14, 0.241), k.ring(u, g + 0.7, v, 0.246, 0.389, "#dcac39", "paint", 14, 0.226), k.ring(u, g + 0.929, v, 0.226, 0.061, "#d9aa3c", "paint", 14, 0.157), k.plane("S", u, g + 0.729, v + 0.238, 0.183, 0.109, "#373a31"), k.block(u, v, 0.478, 0.476);
 const bx = -192.415, bz = 12.677; k.ring(bx, g + 1.051, bz, 0.058, 2.101, "#a6aaa2", "metal", 8, 0.047); for (let j = 0; j < 7; j++) {
  const a = -Math.PI * 0.5 + j * Math.PI / 7, b = a + Math.PI / 7;
  k.ring(bx, g + 2.214 + (Math.sin(a) + Math.sin(b)) * 0.081, bz, Math.max(5e-3, 0.162 * Math.cos(a)), 0.162 * (Math.sin(b) - Math.sin(a)), white, "stone", 12, Math.max(5e-3, 0.162 * Math.cos(b)), "scene", !1);
 }
 k.block(bx, bz, 0.11, 0.11);
}
function gardenCourt(k, g, p) {
 pavilion(k, g, p), edging(k, g), courtyardObjects(k, g); for (const [x, z] of [[-188.13, 10.64], [-189.95, 10.64], [-190.33, 10.64], [-191.91, 10.64]]) vine(k, x, 0.02, z, 1.025, "S");
}
export { gardenCourt };
