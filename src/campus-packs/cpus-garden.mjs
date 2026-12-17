import { sides, tau } from "../teaching-courts/bay-kit.mjs";
import { sequence } from "../teaching-courts/surfaces.mjs";
const point = (x, y, z, r, t) => [x + r * Math.cos(t), y, z + r * Math.sin(t)];
function makeTuft(lite, broad = !1) {
 return ({ face }) => {
  const random = sequence(broad ? 4021 : 98211), n = lite ? 12 : 18; for (let j = 0; j < n; j++) {
   const a = j * 2.39996, t = 0.16 + random() * 0.323, h = (0.93 - t) * (0.78 + random() * 0.32), w = broad ? 0.083 : 0.031, h0 = point(0, 0.01, 0, 0.031, a), l = point(...point(0, h * 0.86, 0, t * 0.43, a), w, a + Math.PI * 0.5), r = point(...point(0, h * 0.86, 0, t * 0.43, a), w, a - Math.PI * 0.5), m = point(0, h * 0.966, 0, t * 0.43, a), tip = point(0, h * (1.22 - t * 1.64), 0, t * 1.42, a), green = broad ? ["#5a7e40", "#446538", "#4e7341"] : ["#9abc49", "#7eaa43", "#c4d466", "#81aa3e"], c = green[j % green.length];
   if (face([h0, l, m], c, "leaf", "scene", [0.29, 0.95, 1.12]), face([h0, m, r], c, "leaf", "scene", [0.28, 0.92, 0.62]), face([l, tip, m], c, "leaf", "scene", [0.94, 1.31, 1.13]), face([m, tip, r], c, "leaf", "scene", [0.94, 1.21, 0.68]), !lite && !broad && j % 3 !== 0) {
    const lr = point(...l, 8e-3, a + Math.PI * 0.5); face([h0, lr, l], "#d0d38a", "leaf", "scene", [0.47, 1.03, 0.85]), face([l, lr, tip], "#c9d779", "leaf");
   }
  }
 };
}
function makeCrown(lite, flowers) {
 return ({ face }) => {
  const r = sequence(flowers ? 839 : 370); for (let i = 0; i < (lite ? 7 : 10); i++) {
   const ang = i * 2.401, len = 0.165 + r() * 0.191, tip = point(0, 0.042 + r() * 0.12, 0, len, ang), base = [0, 0, 0], mid = point(0, 0.064, 0, len * 0.635, ang), left = point(...mid, 0.054, ang + 1.571), right = point(...mid, 0.054, ang - 1.571);
   if (face([base, left, tip], "#729441", "leaf", "scene", [0.43, 0.87, 1.31]), face([base, tip, right], "#7d9948", "leaf", "scene", [0.41, 1.16, 0.88]), !flowers || i % 2 === 1) continue;
   const bud = point(0, 0.126 + r() * 0.031, 0, 0.058, ang); for (let j = 0; j < 4; j++) {
    const a = j * tau / 4 + 0.24, l = point(...bud, 0.033, a), q = point(...bud, 0.033, a + 1.13), center = [bud[0], bud[1] - 0.017, bud[2]];
    face([center, l, q], j % 2 ? "#ca425b" : "#ea8f90", "leaf", "scene", [0.59, 1.12, 1.18]);
   }
  }
 };
}
function frangipani(k, x, z, scale, turn, flowering) {
 const r = sequence(45857 + Math.round(100 * x)), base = [x, 0.05, z], fork = [x + 0.11, 0.935 * scale, z + 0.03];
 k.block(x + 0.048, z, 0.164, 0.156), k.contact(x, z, 0.81, 0.57, 0.074), k.beam(base, fork, 0.077 * scale, "#60554a", "stone"); for (let n = 0; n < 3; n++) {
  const a = turn + n * 2.094, mid = point(...fork, (n === 2 ? 0.25 : 0.33) * scale, a + 0.18 * r());
  mid[1] = fork[1] + (0.475 + n * 0.092) * scale, k.beam(fork, mid, 0.054 * scale, "#827660", "stone"); for (const sign of sides) {
   const tip = point(...mid, (0.254 + r() * 0.19) * scale, a + sign * 0.487); tip[1] = mid[1] + (0.294 + r() * 0.428) * scale, k.beam(mid, tip, 0.037 * scale, "#928375", "stone");
   for (const s of sides) {
    const p = point(...tip, 0.177 * scale, a + (0.83 + 0.231 * r()) * s); p[1] += (s < 0 ? 0.082 : 0.204) * scale, k.beam(tip, p, 0.019 * scale, "#89745e", "stone");
    const bloom = flowering && s > 0 && n !== 2; k.repeated(bloom ? "H pink frangipani" : "H green frangipani", makeCrown(k.lite, bloom), ...p, a, 0.91 * scale);
   }
  }
 }
}
function rock(k, x, z, rx, rz, h, angle, r, y = 0.044) {
 const p = [], q = [], gray = ["#78766a", "#838276", "#827d72", "#6b6961", "#928975"], color = gray[Math.floor(r() * gray.length)]; for (let j = 0; j < 7; j++) {
  const t = j * tau / 7 + angle, dx = Math.sin(t) * rx * (0.865 + r() * 0.178), dz = Math.cos(t) * rz * (0.856 + r() * 0.203);
  p.push([x + dx, y, z + dz]), q.push([x + dx * 0.81, y + h * (0.7 + 0.255 * r()), z + dz * 0.8]);
 }
 for (let j = 0; j < 7; j++) {
  const next = (j + 1) % 7;
  k.face([p[j], p[next], q[next], q[j]], color, "stone", "scene", [0.38, 0.39, 0.83, 0.96]), k.face([q[j], q[next], [x + rx * 0.14, y + h, z]], color, "stone", "scene", [0.92, 0.84, 1.17]);
 }
}
function pool(k) {
 const r = sequence(9912);
 k.block(-5.27, -0.32, 5.41, 2.67), k.contact(-5.27, -0.32, 6.45, 3.31, 0.067), k.plane("U", -5.27, 0.098, -0.32, 4.37, 1.75, "#303f39", "metal", "scene", [0.85, 0.46, 0.64, 1.06]), k.plane("U", -5.27, 0.107, -0.32, 4.31, 1.728, "#7a9785", "glass");
 for (let i = 0; i < 18; i++) { const t = (i + 0.11) * tau / 18; rock(k, -5.27 + 2.17 * Math.cos(t), -0.32 + 0.901 * Math.sin(t), 0.444 + r() * 0.31, 0.324 + r() * 0.245, 0.18 + r() * 0.25, t, r); }
 for (let j = 0; j < 3; j++)
  rock(k, -7.25 - j * 0.152, -0.454 - j * 0.055, 1.1 - j * 0.15, 0.929 - j * 0.08, 0.614 - j * 0.047, j * 0.84, r, 0.075 + j * 0.444);
 for (const sign of sides)
  rock(k, -7.57, 0.673 * sign - 0.198, 0.507, 0.452, 0.718, 2.81 * sign, r), rock(k, -7.28, 0.708 * sign - 0.19, 0.437, 0.266, 0.457, 1.56 * sign, r, 0.562);
 for (let j = 0; j < 3; j++) {
  const z0 = -0.56 + (j - 1) * 0.083, pts = [[-6.869, 1.201, z0], [-6.514, 0.944, z0 + 8e-3], [-6.472, 0.57, z0 - 0.018], [-6.213, 0.416, z0 + 0.011], [-6.208, 0.124, z0 + 8e-3]];
  for (let i = 1; i < pts.length; i++) k.beam(pts[i - 1], pts[i], j === 1 ? 0.027 : 0.014, "#a6b5a0", "glass", "present");
 }
 for (let j = 0; j < (k.lite ? 2 : 4); j++) {
  const radius = 0.145 + j * 0.093; for (let i = 0; i < 12; i++) {
   if (i % 3 === j % 7) continue; const a = i * tau / 12, b = a + 0.483; k.beam(point(-6.37, 0.113, -0.442, radius, a), point(-6.37, 0.113, -0.442, radius, b), 0.011, "#758273", "metal");
  }
 }
}
function plantCourt(k) {
 const r = sequence(6008); k.plane("U", 0, 0.053, 0, 30.25, 4.69, "#82934e", "stone", "scene", [0.63, 0.83, 1.04, 0.68]); for (const x of [-0.153, 0.781, 1.68])
  k.box(x, 0.061, 0.03, 0.815, 0.061, 0.799, "#a29b80", "stone", "scene", 0.033 * (r() - 0.5));
 for (const z of [-1.102, 1.118]) k.box(0.744, 0.061, z, 0.797, 0.061, 0.906, "#a79c86", "stone"); pool(k); const tuft = makeTuft(k.lite, !1), broad = makeTuft(k.lite, !0);
 for (const [x, z, n, spread, h] of [
  [-5.2, -1.531, 11, 5.19, 1.162], [-5.177, 1.07, 10, 4.84, 1.15], [-2.43, -0.258, 4, 0.329, 0.725], [4.067, -0.87, 8, 2.713, 1.21], [5.627, 0.141, 7, 2.854, 0.951], [7.635, -0.819, 5, 1.78, 1.26],
  [-7.935, 0.269, 4, 0.68, 1.46]
 ]) {
  k.contact(x, z, spread + 1.2, 1.473, 0.068); for (let j = 0; j < n; j++) {
   const leaf = j % 4 === 1, u = x + (j / (n - 1) - 0.5) * spread, v = z + (r() - 0.5) * 0.33;
   k.repeated(leaf ? "H dark lily" : "H variegated grass", leaf ? broad : tuft, u, 0.062, v, r() * tau, h * (0.842 + r() * 0.348));
  }
 }
 for (const [x, z, q] of [[-7.28, -0.21, 0.95], [-7.38, 0.12, 1.12], [-7.67, -1.16, 1.04], [-7.2, 0.43, 0.916], [-7.21, -1.06, 0.847]])
  k.repeated("H dark lily", broad, x, q * 0.875, z, r() * tau, 0.652 + r() * 0.22);
 for (let i = 0; i < (k.lite ? 5 : 13); i++) {
  const x = -7.5 + i % 5 * 1.083 + r() * 0.33, z = i % 2 ? 1.204 : -1.533; k.repeated("H variegated grass", tuft, x, 0.176 + r() * 0.24, z, r() * tau, 0.575 + r() * 0.283);
 }
 k.block(5.561, -0.53, 6.531, 1.92); for (const [x, z, q, turn, flowers] of [[-1.66, -1.51, 1.13, 1, !0], [2.62, 1.53, 1.036, 2.3, !1], [7.678, -1.24, 0.875, 4.5, !0]])
  frangipani(k, x, z, q, turn, flowers);
 for (const [x, z] of [[3.88, 1.727], [-1.36, 1.719]]) {
  k.block(x, z, 1.42, 0.457), k.contact(x, z, 1.99, 0.751, 0.073), k.box(x, 0.474, z, 1.432, 0.119, 0.475, "#918d83", "stone");
  for (const s of sides) k.box(x + 0.54 * s, 0.239, z, 0.147, 0.389, 0.388, "#817a6b", "stone");
 }
 for (let i = 0; i < (k.lite ? 49 : 112); i++) {
  const x = -9.12 + r() * 18.15, z = (i % 2 ? -1 : 1) * (1.845 + r() * 0.381), angle = r() * tau, p = point(x, 0.064, z, 0.107, angle), q = point(x, 0.082, z, 0.041, angle + 1.571);
  k.face( [p, q, point(x, 0.064, z, 0.081, angle + Math.PI), point(x, 0.081, z, 0.031, angle - 1.571)], i % 3 ? "#795335" : "#aa8342", "leaf", "after" );
 }
}
export { plantCourt };
