import { sides, tau } from "./bay-kit.mjs";
import { ceilingLamp, ceilingFan, fallen } from "./fixtures.mjs";
const steel = "#a1a59b", white = "#f5f3e8", ice = "#ebede9", mint = "#badbc9", darkMint = "#8eb7a6", dust = "#9b998a", grey = "#56605c", window = "#badbd6", board = "#e3e9df", floor = 0.126, name = { C002: "BUILDING WORKSHOP", C004: "STRUCTURAL ANALYSIS", C005: "BUILDING SERVICES" }, normal = { E: "W", W: "E", N: "S", S: "N" };
function local(k, sx, sz) {
 const pos = ([x, y, z]) => [x * sx, y, z * sz], side = (n) => "EW".includes(n) ? sx > 0 ? n : normal[n] : "NS".includes(n) ? sz > 0 ? n : normal[n] : n; return {
  lite: k.lite, rand: k.rand, box: (x, y, z, w, h, d, c, m, e, a = 0) => k.box(x * sx, y, z * sz, w, h, d, c, m, e, sx * sz * a),
  block: (x, z, w, d, a = 0) => k.block(x * sx, z * sz, w, d, sx * sz * a), sign: (n, x, y, z, ...args) => k.sign(side(n), x * sx, y, z * sz, ...args),
  plane: (n, x, y, z, ...args) => k.plane(side(n), x * sx, y, z * sz, ...args), ring: (x, y, z, ...args) => k.ring(x * sx, y, z * sz, ...args),
  beam: (p, q, ...args) => k.beam(pos(p), pos(q), ...args), face: (points, ...args) => k.face((sx !== sz ? points.slice().reverse() : points).map(pos), ...args),
  contact: (x, z, ...args) => k.contact(x * sx, z * sz, ...args),
  repeated: (id, make, x, y, z, yaw, s, ink) => k.repeated(id, make, x * sx, y, z * sz, (sx < 0 ? Math.PI : 0) + sx * sz * (yaw || 0), s, ink)
 };
}
function doublePane(k, start, end, z, top = 2.831, bottom = 1.373, n = 6) {
 const { box, plane } = k, x = (start + end) / 2, w = end - start, h = top - bottom, y = bottom + h * 0.5; box(x, y, z, w, h, 0.036, window, "glass");
 for (let i = 0; i <= n; i++) box(start + w * i / n, y, z, 0.047, h + 0.045, 0.055, grey); for (const dy of [bottom, (top + bottom) / 2, top]) box(x, dy, z, w, 0.046, 0.058, grey);
 box(x, bottom - 0.042, z, w + 0.071, 0.063, 0.213, "#dce5d6"), plane("N", x, top - 0.089, z - 0.032, w, 0.124, "#a6c9c6", "glass");
}
function shell(k, room) {
 const { box, plane, block, sign } = k, workshop = room === "C002", ceramic = room === "C005";
 if (plane("U", 7.84, floor, 8.5, 11.868, 6.86, workshop ? "#b7bab1" : ceramic ? "#efeee6" : "#f5f1e8", workshop ? "cement" : "tile"), ceramic) for (let i = 0; i < 24; i++) for (let j = 0; j < 14; j++)
  (i + j) % 2 === 0 && plane("U", 2.16 + i * 0.48, floor + 15e-4, 5.32 + j * 0.48, 0.477, 0.477, "#919699", "tile");
 for (const [a, b] of [[1.89, 6.79], [8.91, 13.84]]) {
  const x = (a + b) / 2, w = b - a;
  if (block(x, 5.099, w, 0.207), box(x, 1.74, 5.099, w, 3.435, 0.19, mint, "stone"), plane("N", x, 1.77, 4.996, w, 3.338, white, "stone"), box(x, 0.184, 5.099, w, 0.131, 0.238, "#90897d"), a === 1.89) {
   plane("N", x, 2.31, 4.977, w - 0.59, 0.378, "#405957", "metal", "scene", [0.72, 0.66, 1, 1.41]); for (const j of [-1, 0, 1]) box(x + 1.09 * j, 2.317, 4.958, 0.039, 0.4, 0.036, "#d1d6d2");
   box(x, 2.584, 4.887, w - 0.31, 0.076, 0.263, white);
  }
 }
 box(7.85, 2.978, 5.099, 2.121, 0.957, 0.191, mint), plane("N", 7.85, 2.977, 4.996, 2.124, 0.95, white, "stone");
 for (const x of [6.816, 8.884]) box(x, 1.296, 5.099, 0.067, 2.46, 0.275, "#575f56", "metal");
 box(7.85, 2.535, 5.099, 2.12, 0.089, 0.248, grey), sign("N", 7.85, 2.873, 4.971, 1.676, 0.447, room + " \xB7 " + name[room], "#fbf9ee", "#2c504a", (g) => {
  g.font = "bold 71px Arial", g.fillText(room, 256, 46, 362), g.font = "bold 31px Arial", g.fillText(name[room], 256, 99, 463);
 }), sign("S", 7.85, 2.726, 5.208, 0.647, 0.19, "KELUAR", "#eef4e7", "#338558"); for (const [a, b] of [[5.097, 7.431], [9.222, 11.978]]) {
  const z = (a + b) * 0.5, d = b - a;
  box(1.919, 1.76, z, 0.179, 3.43, d, mint, "stone"), plane("W", 1.823, 1.729, z, d, 3.411, white, "stone"), block(1.914, z, 0.206, d), box(1.916, 0.205, z, 0.222, 0.139, d, grey);
 }
 box(1.918, 2.965, 8.327, 0.179, 0.97, 1.827, white, "stone"); for (const z of [7.458, 9.212])
  box(1.918, 1.32, z, 0.231, 2.396, 0.047, grey, "metal"), box(2.381, 1.321, z, 0.89, 2.387, 0.039, "#838d83"), plane(z < 8.2 ? "S" : "N", 2.381, 1.639, z + (z < 8.2 ? 0.027 : -0.027), 0.731, 1.26, "#5e7978", "metal"), block(2.381, z, 0.887, 0.05);
 box(7.85, 0.703, 11.889, 11.982, 1.346, 0.208, mint, "stone"), box(7.85, 3.11, 11.889, 11.982, 0.661, 0.208, mint, "stone"), block(7.85, 11.889, 12.018, 0.231);
 for (const x of [2.27, 7.862, 13.421]) box(x, 2.08, 11.889, 0.794, 1.414, 0.201, mint, "stone");
 doublePane(k, 2.655, 7.483, 11.856), doublePane(k, 8.241, 13.039, 11.856), box(7.86, 2.944, 12.208, 11.999, 0.1, 0.621, white, "stone"), box(7.86, 1.317, 12.077, 11.996, 0.082, 0.301, "#d8d2c2"), box(13.754, 1.766, 8.508, 0.229, 3.496, 6.991, "#ecd3c2", "brick"), plane("W", 13.633, 1.752, 8.499, 6.914, 3.473, mint, "stone"), block(13.754, 8.508, 0.237, 6.991);
 for (const x of [2.098, 6.63, 9.965, 13.238])
  box(x, 3.284, 8.56, 0.213, 0.401, 6.779, "#cedfd3"), box(x, 1.681, 11.781, 0.22, 3.284, 0.212, "#c1ded1");
 box(7.85, 2.989, 11.701, 11.537, 0.033, 0.041, darkMint), box(7.85, 3.019, 5.271, 11.813, 0.034, 0.037, "#d6e1d7");
 for (const z of [6.771, 10.39]) for (const x of [3.859, 7.96, 11.588]) ceilingLamp(k, x, 3.351, z, 1.289, 0.539); if (workshop) for (const x of [5.387, 10.832]) ceilingFan(k, x, 3.369, 8.293, 0.648);
 else for (const x of [4.371, 11.378])
  box(x, 2.988, 11.461, 1.403, 0.307, 0.417, "#f0eae0"), plane("N", x, 2.925, 11.243, 1.224, 0.112, "#3e514d"), box(x, 2.956, 11.233, 1.229, 0.023, 0.051, "#e1e0d3");
 for (const x of [4.361, 11.591]) k.contact(x, 11.696, 6.691, 0.835, 0.133); for (const z of [6.126, 10.299]) k.contact(13.451, z, 1.037, 4.043, 0.133);
 for (const x of [5.11, 11.39]) fallen(k, x, 0.141, 5.924, 1.352, 7);
}
function boardPanel(k, x, y, z, w, h, a = "S") {
 const side = a === "S" ? 1 : -1;
 k.box(x, y, z, w, h, 0.055, "#7d867e"), k.plane(a, x, y, z + side * 0.032, w - 0.059, h - 0.072, board), k.box(x, y - h / 2, z + side * 0.064, w, 0.04, 0.143, "#999f95"), k.box(x + 0.17, y - h / 2 + 0.03, z + side * 0.108, 0.178, 0.023, 0.023, "#315680");
}
function rack(k, x, z) {
 const { box, beam, block, contact } = k, shelf = "#d1c8ac"; for (const u of sides) for (const v of sides) box(x + u * 0.638, 1.49, z + v * 0.519, 0.049, 2.76, 0.045, shelf, "metal");
 for (let i = 0; i < 5; i++) box(x, 0.372 + i * 0.548, z, 1.287, 0.062, 1.064, shelf, "metal"); for (const side of sides) for (let i = 0; i < 4; i++) {
  const sx = x + side * 0.638, b = 0.376 + 0.548 * i, j = i % 2 === 0 ? 1 : -1; beam([sx, b, z + 0.49 * j], [sx, b + 0.547, z - 0.49 * j], 0.036, "#beaf94", "metal");
 }
 block(x, z, 1.302, 1.066), contact(x, z, 2.691, 1.875, 0.133);
 for (let i = 0; i < 8; i++) box(x - 0.286 + i % 3 * 0.296, 0.443 + Math.floor(i / 3) * 0.09, z + i % 2 * 0.012, 0.241, 0.077, 0.816, "#8c705f"); for (let i = 0; i < 3; i++)
  k.ring(x + 0.347 - i * 0.369, 1.671, z, 0.113, 0.307, ["#9e7562", "#d7b364", "#e6e1d0"][i], "paint", 9, 0.149), box(x - 0.159, 0.995 + i * 0.081, z, 0.749, 0.077, 0.693, i % 2 ? "#7c7770" : "#9a9381"), box(x - 0.432, 0.446 + i * 0.062, z - 0.402, 0.272, 0.062, 0.118, "#78726b");
 for (let i = 0; i < 4; i++) box(x + (i - 1.5) * 0.273, 2.229, z, 0.254, 0.346, 0.675, i % 2 ? "#827d74" : "#8b8e7d"); box(x + 0.025, 2.73, z, 0.78, 0.241, 0.626, "#64675f");
}
function wheelbarrow(k, x, z) {
 const tire = "#383833", metal = "#929789", quad = (u, v, y) => [x + 0.44 * u, y, z + 0.269 * v], lip = (u, v) => [x + 0.511 * u, 0.754, z + 0.343 * v], low = (u, v) => quad(u * 0.732, v * 0.812, 0.43);
 for (const s of sides) {
  const q = [lip(s, -1), lip(s, 1), low(s, 1), low(s, -1)], r = [lip(-1, s), lip(1, s), low(1, s), low(-1, s)]; for (const p of [q, r])
   k.face(p, metal), k.face(p.reverse(), "#79796e");
  k.beam(lip(-1, s), lip(1, s), 0.024, metal, "metal"), k.beam([x - 0.904, 0.612, z + 0.168 * s], [x + 0.563, 0.327, z + 0.135 * s], 0.033, "#72786d", "metal"), k.beam([x - 0.333, 0.533, z + 0.167 * s], [x - 0.274, 0.136, z + 0.211 * s], 0.026, metal, "metal"), k.beam([x - 0.274, 0.136, z + 0.211 * s], [x + 0.026, 0.451, z + 0.169 * s], 0.026, metal, "metal");
 }
 k.plane("U", x, 0.441, z, 0.651, 0.44, dust); const pt = (i, r, d) => [x + 0.562 + Math.cos(i * tau / 14) * r, 0.312 + Math.sin(i * tau / 14) * r, z + d]; for (let i = 0; i < 14; i++) {
  for (const v of sides) {
   const f = [pt(i, 0.18, v * 0.045), pt(i + 1, 0.18, v * 0.045), pt(i + 1, 0.098, v * 0.045), pt(i, 0.098, v * 0.045)];
   k.face(v > 0 ? f : f.reverse(), tire), k.face([pt(i, 0.098, v * 0.043), pt(i + 1, 0.098, v * 0.043), [x + 0.562, 0.312, z + v * 0.043]], steel, "leaf");
  }
  k.face([pt(i, 0.178, -0.045), pt(i + 1, 0.178, -0.045), pt(i + 1, 0.178, 0.045), pt(i, 0.178, 0.045)], tire);
 }
 k.contact(x, z, 2.049, 1.206, 0.133), k.block(x - 0.073, z, 1.683, 0.686);
}
function buildingWorkshop(k) {
 const { box, plane, sign, beam, block, ring } = k; for (const x of [8.427, 10.126]) rack(k, x, 10.818); for (const x of [8.014, 8.324, 8.634]) box(x, 0.214, 9.843, 0.128, 0.153, 0.79, "#907345");
 for (let i = 0; i < 4; i++) box(8.325, 0.305, 9.556 + i * 0.189, 0.89, 0.045, 0.176, "#ba9663");
 box(8.287, 0.398, 9.822, 0.648, 0.143, 0.449, "#bfb090", "paint", "scene", -0.148), box(8.287, 0.481, 9.822, 0.193, 0.021, 0.384, "#567561", "paint", "scene", -0.148), block(8.317, 9.852, 0.911, 0.825);
 for (let i = 0; i < 4; i++) box(12.801, 0.455, 7.199 + i * 1.034, 1.635, 0.641, 0.124, "#afa896", "stone");
 box(12.033, 0.248, 8.764, 0.138, 0.282, 3.296, "#b1a895", "stone"), block(12.806, 8.729, 1.68, 3.35); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
  const v = (i * 17 + j * 5) % 7; box(12.346 + i % 3 * 0.288, 0.181 + j * 0.117, 7.451 + Math.floor(i / 3) * 0.28, 0.245, 0.109, 0.227, ["#8f5641", "#a65943", "#aa7e64"][v % 3]);
 }
 for (let i = 0; i < 6; i++) beam([12.179, 0.189, 8.518 + i * 0.108], [13.438, 0.965, 8.502 + i * 0.108], 0.063, i % 2 ? "#aa865f" : "#a07752", "paint", "scene", 0.089);
 box(12.823, 0.428, 9.83, 1.39, 0.611, 0.782, "#7d7973", "stone"), box(12.331, 0.469, 10.975, 1.703, 0.676, 1.062, "#9c988e", "stone"), block(12.331, 10.99, 1.731, 1.064), wheelbarrow(k, 11.826, 6.288), boardPanel(k, 11.642, 1.826, 5.232, 2.923, 1.164);
 for (const x of [3.408, 4.984]) { box(x, 1.421, 5.266, 1.429, 1.179, 0.077, "#8c8273", "stone"); for (const s of sides) box(x + s * 0.678, 1.059, 5.31, 0.069, 1.923, 0.081, "#8f6d4d"); }
 sign("S", 4.194, 2.569, 5.256, 1.181, 0.308, "UTAMAKAN KESELAMATAN", "#f4f7df", "#28734e", (g) => {
  g.font = "bold 39px Arial", g.fillText("SAFETY        FIRST", 256, 40, 484), g.fillRect(235, 30, 54, 15), g.fillRect(254, 11, 16, 52), g.font = "bold 29px Arial", g.fillText("UTAMAKAN KESELAMATAN", 256, 92, 479);
 }); for (let i = 0; i < 3; i++) {
  const x = 2.63 + i * 0.615;
  ring(x, 0.363, 5.794, 0.229, 0.454, "#3e403e", "paint", 12, 0.279), ring(x, 0.582, 5.794, 0.285, 0.049, "#2f3533", "paint", 12), box(x, 0.624, 5.794, 0.218, 0.039, 0.077, "#292c2e");
 }
 block(3.245, 5.803, 1.847, 0.63), box(4.059, 1.035, 11.241, 1.96, 0.122, 0.764, "#a5aaa3", "metal"), box(4.057, 0.875, 11.279, 0.706, 0.201, 0.499, "#929b91", "metal"), plane("U", 4.072, 1.098, 11.241, 0.621, 0.391, "#66766e");
 for (const x of [3.266, 4.879]) for (const z of [10.964, 11.555]) box(x, 0.594, z, 0.037, 0.883, 0.033, steel, "metal");
 box(4.04, 0.552, 11.311, 0.056, 0.784, 0.06, "#d5dcd2"), box(3.88, 1.242, 11.538, 0.043, 0.346, 0.047, steel, "metal"), box(3.88, 1.412, 11.451, 0.043, 0.047, 0.207, steel, "metal"), block(4.062, 11.243, 1.997, 0.774);
 for (const x of [5.498, 5.922, 6.319]) ring(x, 0.333, 11.187, 0.15, 0.421, x < 5.78 ? "#d7bc55" : "#d5dbcf", "paint", 10, 0.19); block(5.9, 11.187, 1.226, 0.425);
}
function stool(k, x, z) {
 k.repeated("Circular timber lab stool", ({ box, ring, beam }) => {
  ring(0, 0.583, 0, 0.176, 0.046, "#c4975b", "paint", 12), ring(0, 0.305, 0, 0.036, 0.518, "#2f3033", "paint", 6); for (let i = 0; i < 4; i++) {
   const angle = i * tau / 4, dx = Math.cos(angle), dz = Math.sin(angle);
   beam([0, 0.179, 0], [0.21 * dx, 0.016, 0.21 * dz], 0.027, "#333333"), box(0.21 * dx, 0.018, 0.21 * dz, 0.044, 0.044, 0.044, "#2d3030");
  }
  for (let i = 0; i < 8; i++) { const p = (a2) => [Math.cos(a2) * 0.143, 0.169, Math.sin(a2) * 0.143], a = i * tau / 8, b = (i + 1) * tau / 8, P = p(a), Q = p(b); beam(P, Q, 0.011, "#292e2f"); }
 }, x, 0.126, z);
}
function sampleBench(k, x, z, kind) {
 k.box(x, 1.038, z, 2.515, 0.079, 0.979, "#e4dccd", "wood"), k.box(x, 0.424, z, 2.321, 0.052, 0.875, "#c69e71");
 for (const u of sides) for (const v of sides) k.box(x + u * 1.155, 0.571, z + v * 0.418, 0.054, 0.861, 0.064, "#33373a"); for (const s of sides) stool(k, x + s * 0.712, z - 0.666);
 if (k.contact(x, z, 3.911, 2.574, 0.133), k.block(x, z - 0.169, 2.561, 1.511), kind === "truss") {
  k.box(x, 1.139, z, 1.943, 0.107, 0.391, steel, "metal"); for (const s of sides) k.box(x + s * 0.931, 1.59, z, 0.052, 0.953, 0.064, steel, "metal");
  for (const y of [1.328, 1.834]) k.box(x, y, z, 1.897, 0.036, 0.048, "#b26043");
  for (let j = 0; j < 5; j++) k.beam([x - 0.913 + j * 0.365, j % 2 === 0 ? 1.328 : 1.834, z], [x - 0.913 + (j + 1) * 0.365, j % 2 === 0 ? 1.834 : 1.328, z], 0.025, "#e2ded4", "metal");
  k.box(x, 2.059, z, 1.955, 0.061, 0.057, steel, "metal");
 } else if (kind === "span") {
  k.box(x, 1.148, z, 1.734, 0.125, 0.376, steel, "metal"); for (const dx of [-0.76, 0.026, 0.781]) k.box(x + dx, 1.529, z, 0.055, 0.761, 0.053, steel, "metal");
  k.box(x, 1.882, z, 1.688, 0.043, 0.041, "#a44e4b"); for (let j = 0; j < 11; j++) {
   const a = j / 11, p = (t) => [x - 0.74 + t * 1.517, 1.712 - 1.076 * t * (1 - t), z];
   k.beam(p(a), p(a + 1 / 11), 0.013, "#6f7775", "metal"), k.box(x - 0.739 + 1.517 * a, (1.887 + p(a)[1]) * 0.5, z, 0.012, 1.883 - p(a)[1], 0.012, "#647172");
  }
 } else if (kind === "model") {
  k.box(x, 1.461, z, 1.263, 0.777, 0.17, "#7d817d", "metal"), k.plane("N", x, 1.464, z - 0.092, 1.18, 0.681, "#9ba8a4"), k.plane("N", x - 0.291, 1.62, z - 0.101, 0.393, 0.227, "#e4ddc5");
  for (let j = 0; j < 3; j++) k.box(x - 0.362 + j * 0.14, 1.345, z - 0.144, 0.091, 0.084, 0.107, ice);
  for (const sx of [0.109, 0.397]) k.box(x + sx, 1.286, z - 0.156, 0.211, 0.282, 0.158, "#637373", "metal");
  for (const sx of [0.103, 0.404]) k.box(x + sx, 1.671, z - 0.113, 0.137, 0.139, 0.091, "#af413b");
 } else if (kind === "frame") {
  for (let i = 0; i < 3; i++) {
   const z1 = z + (i - 1) * 0.224; for (const s of sides) k.box(x + 0.514 * s, 1.515, z1, 0.047, 0.827, 0.043, steel, "metal"); k.box(x, 1.918, z1, 1.072, 0.032, 0.046, steel, "metal");
  }
  k.box(x, 1.161, z, 1.134, 0.184, 0.58, grey, "metal");
 }
}
function classroom(k, service) {
 const { box, plane, block } = k;
 for (const [x, z, kind] of [[4.879, 10.597, service ? "model" : "span"], [10.817, 10.597, service ? "frame" : "truss"], [11.581, 6.553, null], [4.646, 6.41, null]]) sampleBench(k, x, z, kind);
 boardPanel(k, 4.729, 1.861, 5.264, 2.762, 1.204), boardPanel(k, 11.316, 1.868, 5.264, 2.984, 1.209); for (const z of [6.352, 10.697]) {
  box(13.24, 1.244, z, 0.763, 2.212, 1.342, "#b5b2a3"), plane("W", 12.849, 1.467, z, 0.53, 0.918, "#706f63"); for (const side of sides) {
   const zz = z + side * 0.308;
   plane("W", 12.851, 1.466, zz, 0.56, 1.655, "#44514c", "metal", "scene", [0.42, 0.49, 1.56, 1.18]), box(12.837, 1.337, z + side * 0.041, 0.026, 0.175, 0.021, "#dbdace", "metal");
  }
  for (const y of [0.951, 1.424, 1.961]) box(12.83, y, z, 0.024, 0.019, 1.161, "#919789"); block(13.24, z, 0.764, 1.342);
 }
 service && (k.beam([7.812, 3.385, 8.477], [7.812, 2.968, 8.477], 0.031, "#aaa9a6"), box(7.812, 2.966, 8.477, 0.343, 0.143, 0.262, "#c9cbc1"), plane("N", 7.944, 2.974, 8.34, 0.057, 0.053, "#65726e"));
}
function installLabs(k) {
 for (const [room, sx, sz] of [["C002", 1, -1], ["C004", -1, 1], ["C005", 1, 1]]) {
  const unit = local(k, sx, sz); shell(unit, room), room === "C002" ? buildingWorkshop(unit) : classroom(unit, room === "C005");
 }
}
export { installLabs };
