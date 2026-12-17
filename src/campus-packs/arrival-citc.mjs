import { makeCitcKit } from "./citc-kit.mjs";
import { constructCitc, openCitcEntry, openCitcEnvelope } from "./citc-architecture.mjs";
import { furnishCitc } from "./citc-fixtures.mjs";
const silver = 12173758, pewter = 6844780, white = 15657693, marble = 13882573, teal = 6454906, graphite = 3161408, red = 15033657, ochre = 13202247, green = 4609611, ebony = 3224880, W = 18.34;
function drive(k) {
 const { box, pillar, beam, tiles, label, doors, block, part, inLayer, top, vine } = k, A = 2.74, L = A - 9, R = A + 9, back = W - 0.15, far = 36.26, mid = (back + far) * 0.5, span = far - back;
 box(A, 5.07, back + 3.266, 18.42, 0.259, 6.811, white), box(A, 5.126, 34.614, 18.42, 0.466, 3.308, white), box(A, 5.105, 36.281, 18.452, 0.533, 0.175, marble), box(A, 4.863, 36.246, 18.452, 0.047, 0.197, 12434355);
 for (const u of [L - 0.037, R + 0.037]) box(u, 5.087, mid, 0.217, 0.57, span, white); for (let i = 0; i <= 9; i++) {
  const u = L + i * 2;
  box(u, 4.857, mid, 0.119, 0.269, span, 15131609), box(u, 5.21, 28.998, 0.078, 0.093, 8.095, 13028296), i !== 9 && (box(u + 1, 5.175, 28.998, 1.936, 0.039, 8.065, 11914432, 0, "skylight"), box(u + 1, 4.966, (back + 24.962) / 2, 0.05, 0.073, 6.731, silver));
 }
 for (let j = 0; j < 10; j++) box(A, 5.184, 24.961 + j * 0.896, 18.127, 0.092, 0.065, marble); for (const [u, v] of [[-4.296, 24.243], [5.06, 25.001], [10.95, 24.214]])
  pillar(u, v, 0.461, 0.467, 4.863, 6844272, "covered drive column"), box(u, 4.623, v, 0.705, 0.493, 0.854, 8028288), box(u, 4.367, v, 0.484, 0.283, 0.492, 7041908), box(u, 1.034, v + 0.243, 0.295, 0.103, 0.044, 15324043), box(u, 4.683, (35.875 + v) * 0.5, 0.221, 0.295, 35.875 - v, 13093058), beam([u, 4.179, v], [u, 4.669, v + 2.175], 0.149, 13620173, "box");
 for (const u of [L - 0.989, A - 3.314, A + 4.225, R - 0.63])
  pillar(u, 19.037, 0.378, 0.397, 4.97, 8554368, "covered entrance pier"), beam([u, 3.51, 19.016], [u, 4.844, 20.25], 0.144, marble, "box");
 for (const j of [1, 3, 5, 7]) { const u = L + j * 2; box(u, 4.716, 22.965, 0.315, 0.052, 1.157, 5989733), inLayer("now", () => box(u, 4.681, 22.965, 0.279, 0.031, 1.061, 16773583, 0, "lamp")); }
 box(A, 5.567, 20.391, 13.873, 0.339, 4.489, marble), box(A, 6.23, 20.639, 13.083, 0.858, 0.319, 14144970); for (let j = 0; j < 6; j++) box(A, 5.88 + j * 0.132, 20.821, 13.095, 0.044, 0.081, 9147537);
 box(A, 7.16, 18.777, 13.049, 3.991, 1.54, 14474968), box(A, 7.249, 19.565, 11.95, 1.81, 0.116, teal, 0, "glass");
 for (let i = 0; i <= 18; i++) box(A - 5.994 + i * 0.666, 7.232, 19.67, 0.052, 1.84, 0.09, silver);
 box(A, 7.135, 19.672, 12.09, 0.045, 0.095, silver), label("cyber", A, 8.664, 19.584, 11.575, 0.683), typeof k.a.support == "function" ? openCitcEntry(k) : (doors(A + 0.187, W + 0.141, 5.992, 3.164, 8, 4287853, 8949641), block(A + 0.187, W + 0.239, 6.15, 0.444, "CITC closed doors")), box(A + 0.187, 3.746, W + 0.201, 6.648, 0.761, 0.209, 3425093), label("gate", A + 0.187, 3.737, W + 0.331, 4.028, 0.571), box(A + 3.719, 1.783, W + 0.221, 0.864, 3.484, 0.218, red), block(A + 3.719, W + 0.187, 0.884, 0.334, "CITC orange jamb"), box(A - 3.329, 1.79, W + 0.191, 0.721, 3.47, 0.241, red), block(A - 3.329, W + 0.191, 0.743, 0.412, "CITC orange jamb");
 for (let i = 0; i < 14; i++) for (const u of [8.728, -2.136])
  box(u, 0.31 + i * 0.274, W + 0.097, 3.41, 0.075, 0.105, 8689038);
 tiles(5.18, 22.374, 11.134, 8.005, 13, 10, [12565932, 12237230, 12763055, 12170407], 9078135, 0.089); for (let i = 0; i < 3; i++) top(A, 21.68 + i * 0.147, 6.118, 0.046, 8354413, 0.109);
 for (const u of [10.518, 11.047, -1.085, -2.146, 5.084, 6.594]) vine(u, 5.271, 36.413, 1.1 + Math.abs(u) % 1);
}
function planter(k, u, v) { const { box, pot } = k; for (let j = 0; j < 3; j++) pot(u - 0.65 + j * 0.648, v, 0.799 + j % 2 * 0.087, 0.113); }
function table(k, u, v, n, wire = !1) {
 const { box, beam, part, block, inLayer, lite } = k, depth = n * 0.66, woods = [11636593, 13743766, 11571826, 13942175, 12623483, 13943459, 13020558, 12955281, 13547668, 14732465, 14204830, 12362377, 15587249], tabletop = 13411963, frame = wire ? 15066840 : 2961710;
 block(u, v, 1.819, depth + 0.059, "FM Caf\xE9 table and seats"), k.top(u, v, 1.514, depth * 0.89, 9260595, 0.109, "wall", [0, 0, 1, 1], [1.18, 0.92, 0.91, 1.13]), box(u, 0.83, v, 0.748, 0.064, depth, tabletop);
 for (let i = 0; i < 8 * n; i++) {
  const z = v - depth * 0.5 + (i + 0.5) * 0.0825, idx = (i * 11 + 3 + Math.round(-u * 3.38)) % woods.length; if (box(u, 0.866, z, 0.751, 0.014, 0.0817, woods[idx]), !lite && i % 2 === 0) {
   const t = 0.148 * Math.sin(i * 5.16); k.top(u + t, z + 0.023, 0.376, 5e-3, 10980978, 0.874), k.top(u - t, z - 0.022, 0.341, 3e-3, 15192762, 0.874);
  }
 }
 for (const s of [-1, 1]) {
  box(u, 0.462, v + s * (depth * 0.5 - 0.201), 0.098, 0.682, 0.109, ebony), box(u, 0.13, v + s * (depth * 0.5 - 0.201), 0.587, 0.048, 0.412, ebony); for (let j = 0; j < n; j++) {
   const z = v - depth / 2 + (j + 0.5) * 0.66, x = u + s * 0.681; box(x, 0.555, z, 0.4, 0.052, 0.391, wire ? 14869465 : tabletop); for (const side of [-1, 1]) {
    for (const sign of [-1, 1])
     lite && side === sign || beam([x + sign * 0.186, 0.092, z + side * 0.171], [x + sign * 0.151, 0.534, z + side * 0.149], 0.034, frame, "box");
    wire || box(x, 0.226, z + side * 0.173, 0.34, 0.033, 0.031, frame);
   }
   if (wire) {
    box(x + s * 0.237, 0.884, z, 0.034, 0.053, 0.448, frame); for (let i = -2; i <= 2; i++)
     beam([x + s * 0.165, 0.538, z + i * 0.07], [x + s * 0.232, 0.887, z + i * 0.102], 0.023, frame, "box"), i < 2 && !lite && beam([x + s * 0.169, 0.552, z + i * 0.07], [x + s * 0.227, 0.88, z + (i + 1) * 0.102], 0.019, frame, "box");
   }
  }
 }
 inLayer("now", () => {
  const x = u + 0.126; part("taper", x, 0.956, v, 0.13, 0.155, 0.13, 15853516);
  for (const j of [-1, 0, 1]) part("bud", x + j * 0.051, 1.076, v, 0.085, 0.154, 0.075, 5801294, 0.5, "leaf", j * 0.55, 0.52 * j);
 }), inLayer("after", () => {
  for (let i = 0; i < 4; i++) box(u + Math.sin(i * 7) * 0.26, 0.88, v + 0.42 * Math.cos(i * 5), 0.067, 9e-3, 0.152, 10122314, i * 0.891);
 });
}
function fm(k) {
 const { pillar, pot, rail, box, solid, block, doors, tiles, label, part, beam, inLayer, vine, top } = k, left = -11.06, right = -0.97, width = right - left, mid = (left + right) / 2, near = 24.414;
 tiles(mid, 21.515, width + 0.204, 6.215, 19, 11, [12872771, 11757381, 12148022, 12019258], 6501922, 0.098), box(mid, 0.063, near, width + 0.302, 0.093, 0.207, 11375997), box(mid, 3.376, 21.48, width + 0.314, 0.193, 6.374, green);
 for (let j = 0; j <= 5; j++) box(left + j * width / 5, 3.234, 21.595, 0.074, 0.139, 6.171, 3753793);
 for (let i = 0; i < 4; i++) { const u = [left + 0.11, -7.822, -4.296, -1.08][i]; i !== 2 && pillar(u, near - 0.149, 0.102, 0.115, 3.281, green, "terrace beam"); }
 doors(mid, W + 0.139, width - 0.71, 2.79, 19, 4280915, 6777962); for (const u of [mid - 0.62, mid + 0.62])
  box(u, 1.528, W + 0.204, 0.042, 0.535, 0.047, 12633541, 0, "metal"), box(u, 1.19, W + 0.21, 0.034, 0.055, 0.051, 13817812, 0, "metal");
 for (const u of [mid - 3.14, mid - 1.69, mid + 1.68, mid + 3.17])
  label("fm", u, 1.57, W + 0.203, 0.21, 0.21);
 inLayer("now", () => {
  for (const u of [-9.4, -6.25, -3.35])
   box(u, 3.198, 20.741, 1.57, 0.051, 0.075, 4409414), box(u, 3.164, 20.741, 1.471, 0.021, 0.044, 15265771, 0, "lamp");
 }), block(mid, W + 0.26, width - 0.48, 0.418, "FM Caf\xE9 closed folding wall"); for (const [u, w, h] of [[-10.545, 3.449, 0.62], [-7.003, 3.438, 0.88], [-3.069, 4.264, 0.502]]) {
  box(u, 3.122 - h * 0.5, 18.828, w, h, 0.068, 10463849), box(u, 3.128 - h, 18.851, w, 0.045, 0.093, 14868925);
  for (let j = 0; j < 7; j++) box(u - w / 2 + (j + 0.6) * w / 7, 3.122 - h * 0.5, 18.87, 0.026, h - 0.066, 0.016, 10923379);
 }
 for (const [u, w, h] of [[left + 0.19, 2.131, 1.06], [left + 0.19, 2.901, 0.744]]) {
  const v2 = w < 2.2 ? 19.831 : 22.349; box(u, 3.165 - h * 0.5, v2, 0.044, h, w, 8622431), box(u, 3.187 - h, v2, 0.074, 0.059, w, 12106641);
  for (let i = 0; i < 10; i++) box(u + 0.022, 3.162 - h * 0.5, v2 + (i - 4.5) * w / 10, 0.012, h - 0.09, 0.027, 10004331);
 }
 rail(left, 18.574, left, near, 0.948, 4, 15329503, "terrace end rail"), rail(left, near, -6.914, near, 0.941, 3, 15329503, "terrace fascia"), rail(-4.697, near, right, near, 0.941, 2, 15329503, "terrace fascia"), rail(right, 18.794, right, 22.125, 0.941, 2, 15329503, "terrace return"), planter(k, -9.483, 23.813), pot(-7.94, 23.827, 0.86, 0.116), pot(-1.504, 22.032, 0.749, 0.114), table(k, -9.884, 21.33, 3, !0), table(k, -7.783, 21.36, 3, !0), table(k, -4.508, 21.355, 3), table(k, -2.424, 21.16, 2);
 const a = -1.177, v = 23.196; part("coin", a, 2.491, v, 0.827, 0.157, 0.827, 5261372, Math.PI / 2, "metal", Math.PI / 2); for (const s of [-1, 1])
  label("fm", a + s * 0.088, 2.491, v, 0.815, 0.815, s * Math.PI / 2), beam([a, 2.829, v + s * 0.211], [a, 3.341, v + s * 0.211], 0.021, 4407092);
 const m = -10.512;
 box(m, 0.638, 19.248, 0.624, 0.766, 0.06, 10056773, -0.165), block(m, 19.249, 0.681, 0.566, "FM Caf\xE9 chalkboard", -0.165), label("menu", m - 0.015, 0.656, 19.303, 0.568, 0.649, -0.165);
 for (const x of [m - 0.276, m + 0.276]) for (const s of [-1, 1])
  beam([x, 0.103, 19.252 + s * 0.238], [x, 1.086, 19.257], 0.041, 10845524, "box");
 for (const u of [-9.937, -6.206, -2.931]) {
  part("pole", u, 3.046, 21.994, 0.067, 0.446, 0.067, graphite), part("pole", u, 2.862, 21.994, 0.258, 0.12, 0.258, graphite);
  for (let j = 0; j < 4; j++) { const t = u + j * Math.PI / 2; box(u + 0.372 * Math.cos(t), 2.851, 21.994 - 0.372 * Math.sin(t), 0.574, 0.03, 0.101, 3817793, t, "wall", 0.23); }
  part("pole", u, 3.137, 20.093, 0.186, 0.236, 0.186, 3356211), inLayer("now", () => part("pole", u, 3.013, 20.093, 0.146, 0.021, 0.146, 16769447, 0, "lamp"));
 }
 for (const u of [-8.92, -3.69, -1.837])
  part("pole", u, 3.151, 22.987, 0.193, 0.241, 0.193, graphite), inLayer("now", () => part("pole", u, 3.027, 22.987, 0.159, 0.018, 0.159, 16772541, 0, "lamp"));
 for (const u of [-10.76, -10.29, -9.993, -8.55, -4.695, -4.5, -3.92, -2.851]) vine(u, 3.486, 24.708, 1.21 + Math.abs(u) % 1);
}
function southCanopy(k) {
 const { beam, ground, crown, part, lite } = k, groups = [
  [-133.1, 148.5, 9.33], [-126.46, 150.3, 10.1], [-119.89, 147.1, 7.66], [-114.12, 145.8, 9.2], [-108.71, 147.56, 7.8], [-104.04, 149.1, 11.31], [-99.29, 147.6, 6.71], [-95.06, 159.3, 8.1],
  [-87.68, 158.4, 9.17], [-84.15, 147.46, 8.06], [-80.79, 149.91, 7.32], [-77.31, 147.72, 10.19]
 ]; for (let j = 0; j < groups.length; j++) {
  if ((j === 5 || j >= 6) && k.a.gate2Street === !0) continue; const [x, z, h] = groups[j], [u, v] = ground(x, z), lean = 0.321 * Math.sin(j * 6.11), crotch = [u - 0.34, h * 0.41, v + lean];
  beam([u, -0.06, v], crotch, 0.109 + h * 0.026, 5784375, "box"); const limbs = lite ? 4 : 6; for (let i = 0; i < limbs; i++) {
   const t = i * 2.399 + j * 0.77, r = i / (limbs - 1) * 0.285 * h, px = u + Math.cos(t) * r, py = h - r * 0.669 + 0.26 * Math.sin(t), pz = v + Math.sin(t) * r, bend = [u + (px - u) * 0.72, py * 0.745, v + (pz - v) * 0.52];
   beam(crotch, bend, 0.141, 6771517, "box"), beam(bend, [px, py, pz], 0.082, 5850933, "box"), crown(px, py, pz, h * 0.632, h * 0.572, h * 0.654, [5468979, 5864258, 6587702, 4349231, 4088885][(i + 3 * j) % 5], t);
  }
  for (let a = -2; a <= 2; a += lite ? 2 : 1) {
   if (k.a.gate2Street === !0 && j >= 1 && j <= 4) continue; const d = Math.cos(j * 1.6 + a * 3.7);
   crown(u + 0.214 * d, 0.723 + 0.34 * d, v + 1.31 * a, 1.84, 1.716 + 0.21 * d, lite ? 3.793 : 2.66, 6848570, j + a, !lite);
  }
 }
}
function buildCITC(k) {
 const { box, solid, face, block, top, tiles, label, pot, inLayer, beam, lite } = k, indoor = typeof k.a.support == "function";
 if (indoor ? k.onPad(k.anchor, () => openCitcEnvelope(k)) : (solid(0, 4.348, -1.041, 30.702, 8.696, 38.762, 11383212, "Cyber Centre closed core"), box(0.015, 8.716, -0.981, 30.903, 0.306, 38.885, marble)), solid(-15.63, 2.896, -5.648, 2.532, 5.79, 18.362, 10593183, "Cyber Centre south return"), box(-15.63, 5.823, -5.648, 2.813, 0.174, 18.848, 12829367), indoor || box(1.39, 8.94, -0.671, 11.373, 0.237, 34.117, 7243138, 0, "glass"), !indoor) for (let i = 0; i < 23; i++) box(1.39, 9.086, -16.443 + i * 1.49, 11.472, 0.096, 0.059, silver);
 solid(13.91, 5.552, 6.071, 3.406, 11.105, 11.719, 7434092, "CITC north stair volume"), box(13.917, 10.047, 15.126, 4.693, 1.706, 6.457, 11512996), box(13.902, 11.098, 6.074, 3.525, 0.188, 11.835, marble), box(13.546, 4.49, 18.529, 3.733, 8.984, 0.485, 7634044), block(13.546, 18.533, 3.754, 0.482, "north orange portal"), box(13.636, 4.629, 18.843, 3.244, 8.508, 0.22, 7312789, 0, "glass"), box(11.871, 4.585, 18.88, 0.267, 9.17, 0.604, red), block(11.871, 18.888, 0.279, 0.599, "orange portal upright"), box(13.503, 9.138, 18.99, 3.712, 0.333, 0.986, red);
 for (let j = 0; j < 7; j++) box(13.612, 0.406 + j * 1.367, 18.985, 3.248, 0.055, 0.08, marble); for (let j = 0; j < 4; j++) box(12.248 + j * 0.914, 4.661, 18.993, 0.066, 8.826, 0.093, white);
 for (const s of [-1, 1]) {
  const u = s * 15.443; for (const y of [2.86, 6.115]) {
   box(u, y, -4.149, 0.174, 1.652, 29.786, 6450544, 0, "glass"); for (let i = 0; i <= 17; i += lite ? 2 : 1) box(u + s * 0.108, y, -18.861 + i * 1.723, 0.108, 1.927, 0.125, silver);
   for (const j of [-1, 0, 1]) box(u + s * 0.156, y + j * 0.484, -4.157, 0.092, 0.082, 29.77, 9016978);
  }
  for (const y of [2.053, 7.098]) box(u, y, -4.154, 0.436, 0.174, 29.898, white); box(u + s * 0.126, 4.162, -1.84, 0.412, 1.182, 34.31, 13027777);
 }
 for (let i = 0; i <= 4; i++) {
  const u = -13.871 + i * 6.887; box(u, 4.192, -20.602, 1.83, 8.43, 0.737, 6647405), block(u, -20.587, 1.823, 0.743, "service return");
  for (let j = 0; j < 15; j += lite ? 2 : 1) box(u, 1.114 + j * 0.406, -20.994, 1.59, 0.087, 0.054, 3620412);
 }
 for (const y of [3.497, 7.095]) box(0, y, -20.611, 30.63, 0.198, 0.895, marble); inLayer("close", () => {
  for (let i = 0; i < 10; i++) for (const row of [0, 1]) {
   const x = -11.242 + i * 0.922, y = 1.019 + row * 0.814; box(x, y, -20.611, 0.845, 0.635, 0.521, 12105387), box(x, y, -20.889, 0.766, 0.512, 0.064, 5529697);
   for (let j = -2; j <= 2; j += lite ? 2 : 1) box(x, y + j * 0.089, -20.931, 0.746, 0.024, 0.045, 12105387);
  }
 }), block(-7.245, -20.674, 9.372, 0.613, "external condenser housings"), box(-7.098, 2.716, -20.906, 9.796, 0.129, 1.466, 11711661); for (let i = 0; i < 2; i++) {
  const y = 4.61 + i * 2.193; box(-8.541, y, 18.464, 12.877, 1.592, 0.122, 6385520, 0, "glass");
  for (let j = 0; j < 20; j += lite ? 2 : 1) box(-14.873 + j * 0.654, y, 18.556, 0.071, 1.626, 0.086, silver); box(-8.541, y - 0.834, 18.595, 12.881, 0.091, 0.214, marble);
 }
 top(0, 21.734, 30.313, 6.824, 10132367, 0.072), tiles(0.36, 25.318, 24.702, 1.811, 21, 2, [11184286, 11448228], 8815992, 0.074), indoor ? k.onPad(k.anchor, () => drive(k)) : drive(k), fm(k), southCanopy(k);
 const site = k.finish(); if (indoor) {
  const interiors = makeCitcKit(k); constructCitc(interiors), furnishCitc(interiors), site.citc = interiors.finish();
  for (const p of ["draws", "triangles", "instances"]) site.stats[p] += site.citc.stats[p]; Object.assign(site.stats.levels, site.citc.stats.levels), site.collision.push(...site.citc.collision);
 }
 return site;
}
export { buildCITC };
