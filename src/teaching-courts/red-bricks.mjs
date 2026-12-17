import { sides, tau } from "./bay-kit.mjs";
import { ceilingLamp, ceilingFan, chair, grove, vine, fallen, notices } from "./fixtures.mjs";
const floor = 0.112, aisleSlab = Object.freeze({ w: 14.974, d: 24.971 });
function redBricksFloorSupport([x, z]) { return { id: "red-bricks-dining", x, z, ...aisleSlab, y: floor, gradeAnchor: [x, z], priority: 12 }; }
const ivory = "#eeeae0", white = "#fffdf7", conduit = "#c7c9bc", steel = "#a7b4b7", brick = "#ebe0d7", iron = "#424345", timber = "#8c6347", cabinets = "#615d52", charcoal = "#242425", band = ["#f3bdc4", "#ef9eaf", "#f4bbb4", "#f4dab5", "#f7e2a2", "#ddecbe", "#bee0c7", "#c9e4df", "#b7d6e5"], aprons = ["#e7b92b", "#457aa0", "#e78756", "#8db04c"], seatBlue = "#255991", seatGold = "#efb22c";
function signMark(g) {
 g.save(), g.translate(92, 0), g.fillStyle = "#20242a", g.font = "900 50px Arial", g.fillText("THE", 0, 38, 107), g.fillText("RED", 0, 82, 107), g.translate(221, 58), g.font = "900 90px Arial", g.lineWidth = 6, g.strokeStyle = "#362824", g.strokeText("BRICKS", 0, -1, 310), g.lineWidth = 2.3, g.strokeStyle = "#f3dec5", g.strokeText("BRICKS", 0, -1, 310), g.fillStyle = "#ac1828", g.fillText("BRICKS", 0, -1, 310), g.font = "italic bold 31px Georgia,serif", g.fillStyle = "#222222", g.fillText("cafeteria", 102, 50, 160), g.restore();
}
function ceiling(k) {
 const { box, plane } = k; box(0, 3.813, 0, 15.715, 0.236, 25.631, "#c6c3b6", "stone"), box(0, 4.027, 0, 15.582, 0.178, 25.616, "#965143", "metal"), box(0, 3.681, 0, 14.86, 0.063, 24.68, "#c5c8c2");
 for (let i = 0; i < 16; i++) {
  const x = (i - 7.5) * 0.902, c = band[Math.min(8, Math.max(0, Math.floor((i - 3) * 0.775)))];
  for (let j = 0; j < 26; j++) { const z = (j - 12.5) * 0.938; plane("D", x, 3.634, z, 0.895, 0.93, j % 2 === 0 ? "#f3efe7" : c); }
 }
 for (const x of [-5.75, -2.47, 2.446, 5.9]) for (let j = 0; j < 6; j++) ceilingLamp(k, x, 3.571, -9.353 + j * 3.74, 1.042, 0.594);
 for (const x of [-0.52, 3.922]) for (const z of [-9.11, -4.926, 0, 4.926, 9.11]) ceilingFan(k, x, 3.63, z, 0.6);
}
function structure(k) {
 const { box, solid, plane, sign, block, contact } = k; box(0, 0.049, 0, 15, 0.122, 25, "#b7aea0", "stone"), plane("U", 0, floor, 0, aisleSlab.w, aisleSlab.d, "#eee9de", "tile");
 for (const z of [-11.53, -7.28, -2.886, 2.886, 7.28, 11.53]) {
  plane("U", 0, floor + 2e-3, z, 14.836, 0.151, "#7d7973", "tile"); for (const x of [0.862, 7.175])
   solid(x, 1.863, z, 0.322, 3.54, 0.325, white, "stone"), box(x, 0.176, z, 0.384, 0.172, 0.388, "#aeaa9a", "stone"), contact(x, z, 0.925, 1.015, floor + 6e-3);
  Math.abs(z) > 11 && box(-0.032, 3.383, z, 14.954, 0.566, 0.382, white, "stone");
 }
 for (let j = -18; j <= 18; j++) plane("U", -1.661, floor + 5e-3, j * 0.602, 3.6, 0.061, "#aaa198"); for (const x of [-3.53, 0.212]) plane("U", x, floor + 6e-3, 0, 0.061, 23.121, "#a79e94");
 for (const s of sides) { box(-0.27, 3.238, s * 12.378, 9.35, 0.885, 0.426, ivory, "stone"); for (const x of [-3.75, 0.862, 4.168]) box(x, 3.483, s * 11.91, 0.228, 0.409, 0.961, ivory, "stone"); }
 sign("N", -0.22, 3.24, -12.603, 3.637, 0.783, "THE RED BRICKS cafeteria", "#bd2536", null, signMark), sign("S", -0.22, 3.24, 12.603, 3.637, 0.783, "THE RED BRICKS cafeteria", "#bd2536", null, signMark), sign("E", 7.537, 3.312, 0, 3.008, 0.623, "THE RED BRICKS cafeteria", "#bd2536", null, signMark);
 for (const z of [-12.426, 12.426])
  box(-0.012, 3.864, z, 15.368, 0.478, 0.144, brick, "brick"), box(-0.012, 4.126, z, 15.42, 0.07, 0.213, "#e2dacf");
 for (const s of sides)
  box(s * 7.365, 3.375, 0, 0.315, 0.773, 24.862, white, "stone"), box(s * 7.39, 3.878, 0, 0.263, 0.393, 25.018, brick, "brick"), box(s * 7.428, 4.136, 0, 0.377, 0.113, 25.19, "#bdb5ae");
 box(0.864, 3.58, 0, 0.314, 0.258, 23.272, ivory), solid(-7.27, 1.791, 0, 0.359, 3.54, 24.93, brick, "brick"); for (const s of sides) {
  const z = s * 12.28;
  solid(-5.555, 1.82, z, 3.8, 3.5, 0.31, brick, "brick"), notices(k, s > 0 ? "S" : "N", -5.53, 1.754, z + s * 0.164, 2.551, 1.309, "BLOCK G"), box(-5.53, 2.568, z + s * 0.246, 2.698, 0.081, 0.345, "#d9cfbe");
 }
 for (const z of [-7.28, 7.28])
  k.ring(0.851, 0.472, z + 0.364, 0.091, 0.612, "#ba3938", "paint", 10), k.ring(0.851, 0.859, z + 0.364, 0.074, 0.147, "#6b4c3a", "paint", 7, 0.042), box(0.851, 0.948, z + 0.364, 0.17, 0.041, 0.056, charcoal), block(0.851, z + 0.353, 0.213, 0.206);
 for (const z of [-11.53, 7.28]) {
  const v = z === -11.53 ? -0.168 : 0.168; plane(v < 0 ? "N" : "S", 0.862, 2.091, z + v, 0.241, 0.31, "#f0ecc8"), plane(v < 0 ? "N" : "S", 0.862, 2.207, z + v * 1.02, 0.193, 0.042, "#944238");
 }
}
function lightbox(k, x, z, line) {
 k.box(x, 2.846, z, 0.148, 0.524, 4.42, "#ede9dc"), k.sign("E", x + 0.081, 2.819, z, line === "MIXED RICE" ? 2.48 : 3.595, 0.365, line, "#342829", null, "heading");
}
function roller(k, x, z, w) {
 k.box(x, 1.721, z, 0.109, 2.95, w, "#786e64", "metal"); for (let i = 0; i < 27; i++)
  k.plane("E", x + 0.06, 0.327 + i * 0.099, z, w - 0.114, 0.021, "#bab7ac"), k.plane("E", x + 0.061, 0.299 + i * 0.099, z, w - 0.114, 9e-3, "#584e45");
 k.box(x + 0.106, 0.263, z, 0.142, 0.17, w - 0.07, "#71675f"), k.box(x + 0.103, 0.635, z, 0.05, 0.062, 0.38, "#c0b3a8");
}
function serving(k, z, line, closed = !1) {
 const { box, plane, beam } = k;
 if (lightbox(k, -3.774, z, line), box(-6.487, 1.463, z, 0.705, 2.948, 4.57, "#e6e1d5", "tile"), box(-4.125, 0.593, z, 0.875, 0.923, 4.51, "#efece4", "tile"), box(-4.125, 1.091, z, 0.951, 0.075, 4.512, charcoal, "metal"), closed) roller(k, -4.482, z, 4.52);
 else {
  const bins = k.lite ? 4 : 6; for (let i = 0; i < bins; i++) {
   const zz = z + (i - (bins - 1) * 0.5) * 0.54;
   box(-4.146, 1.153, zz, 0.56, 0.07, 0.524, steel, "metal"), plane("U", -4.146, 1.191, zz, 0.473, 0.453, "#727c77"), i % 2 === 0 && plane("U", -4.166, 1.198, zz, 0.411, 0.39, "#cbcaba", "metal");
  }
  for (let n = -1; n <= 1; n++) {
   const zz = z + 1.89 * n; beam([-3.712, 1.121, zz], [-3.995, 1.923, zz], 0.05, steel, "metal"), beam([-4.548, 1.122, zz], [-4.513, 1.925, zz], 0.04, steel, "metal");
  }
  k.placard(-3.84, 1.535, z, [0, 0, -3.777], [-0.283, 0.793, 0], "#c0d4d4", "glass");
  for (const s of sides) { const a = z + s * 1.882; k.face([[-3.709, 1.13, a], [-3.994, 1.92, a], [-4.518, 1.92, a], [-4.546, 1.13, a]], "#cfe4e6", "glass"); }
  for (const x of [-3.995, -4.516]) box(x, 1.915, z, 0.084, 0.046, 3.857, steel, "metal");
  box(-4.236, 1.925, z, 0.529, 0.022, 3.821, "#cfe4e8", "glass"), box(-5.891, 0.957, z, 0.681, 0.063, 4.037, steel, "metal"), box(-5.904, 1.725, z, 0.39, 0.046, 3.815, steel, "metal");
  for (let j = -2; j <= 1; j++)
   for (let c = 0; c < 3; c++) k.ring(-5.823, 1.819 + c * 0.056, z + j * 0.45, 0.079, 0.068, c === 1 ? "#cdceb8" : "#e7ebd9", "paint", 8, 0.139);
  for (const s of sides) notices(k, "E", -6.116, 2.359, z + 1.335 * s, 0.931, 0.721, "MENU");
 }
 for (let j = 0; j < 3; j++) box(-3.628 + j * 0.061, 0.825, z, 0.035, 0.034, 4.49, steel, "metal");
 for (const j of [-1.724, 0, 1.724]) beam([-3.692, 0.653, z + j], [-3.498, 0.811, z + j], 0.027, steel, "metal");
}
function bakery(k) {
 const { box, plane, sign, ring } = k, z = -8.365; box(-4.25, 1.654, z, 0.846, 3.112, 5.84, "#684127", "wood"), box(-3.807, 1.387, z + 0.67, 0.131, 2.356, 4.231, "#927451", "wood");
 for (const s of sides) box(-3.647, 1.546, z + 0.67 + 2.057 * s, 0.346, 2.847, 0.072, "#775234", "wood"); for (let i = 0; i < 4; i++) {
  const y = 0.536 + i * 0.426; box(-3.583, y, z + 0.67, 0.422, 0.068, 4.042, "#e7bf8b", "wood"), box(-3.616, y + 0.355, z + 0.67, 0.12, 0.024, 4.022, "#ffda8a", "glow", "present");
  for (let j = 0; j < 7; j++) {
   if ((j * 2 + i) % 4 === 2) continue; const zz = z - 0.933 + j * 0.532; ring(-3.577, y + 0.095, zz, 0.127, 0.103, i === 3 ? "#c47833" : "#dda459", "paint", 7, 0.086, "present");
  }
 }
 for (let i = 0; i < 4; i++)
  plane("E", -3.731, 0.734 + i * 0.426, z + 0.67, 3.969, 0.341, "#ffd693", "glow", "present"), box(-3.367, 0.577 + i * 0.426, z + 0.67, 0.024, 0.037, 4.006, "#ac7d40", "metal");
 plane("E", -3.357, 1.516, z + 0.67, 4.048, 2.468, "#b9d1d5", "glass"); for (let i = -1; i <= 1; i++) box(-3.361, 1.514, z + 0.658 + i * 1.323, 0.027, 2.471, 0.022, steel);
 box(-3.65, 0.335, z + 0.673, 0.733, 0.414, 4.165, timber, "wood"), box(-3.65, 2.883, z + 0.673, 0.74, 0.329, 4.264, timber, "wood"), box(-3.49, 1.675, z - 2.086, 0.403, 3.12, 1.228, "#dac7b5", "wood"), sign("E", -3.281, 2.27, z - 2.086, 1.027, 0.956, "88 \u9762\u5305\u5C4B", "#e6f4ff", "#343c43", (g) => {
  g.save(), g.scale(1, 0.25), g.font = "bold 227px Arial", g.fillText("88", 256, 147), g.lineWidth = 13, g.lineJoin = "round", g.strokeStyle = "#e6f4ff";
  const pen = (x2, points) => { g.beginPath(); for (const [u, v] of points) g.lineTo(x2 + u * 1.22, 280 + v * 1.46); g.stroke(); }; let x = 37;
  pen(x, [[0, 0], [101, 0]]), pen(x, [[45, 0], [36, 23]]), pen(x, [[6, 106], [6, 23], [96, 23], [96, 106], [6, 106]]); for (const a of [31, 71]) pen(x, [[a, 25], [a, 106]]);
  for (const b of [49, 77]) pen(x, [[31, b], [71, b]]);
  x = 194, pen(x, [[22, -6], [16, 10], [0, 33]]), pen(x, [[14, 12], [91, 12], [91, 75], [74, 85]]), pen(x, [[17, 34], [64, 34], [64, 60], [19, 60]]), pen(x, [[19, 34], [19, 98], [31, 105], [95, 105], [103, 87]]), x = 352, pen(x, [[0, 108], [10, 82], [14, 1], [99, 1], [99, 22], [13, 22]]), pen(x, [[25, 37], [103, 37]]), pen(x, [[48, 38], [28, 61], [91, 57]]), pen(x, [[77, 42], [101, 67]]), pen(x, [[65, 61], [65, 107]]), pen(x, [[30, 81], [96, 81]]), pen(x, [[13, 107], [109, 107]]), g.restore();
 }), plane("E", -3.276, 1.277, z - 2.086, 0.511, 0.704, "#dfd1a2"); for (let i = 0; i < 4; i++) plane("E", -3.268, 1.423 - 0.081 * i, z - 2.084, 0.409, 0.012, "#7c5441");
}
function market(k) {
 const { box, block } = k; block(-5.19, 0.036, 3.81, 23.047); for (const z of [-11.4, -5.213, -0.543, 4.089, 8.715, 11.631])
  box(-5.427, 1.658, z, 3.56, 3.147, 0.17, white, "tile"), box(-3.643, 1.611, z, 0.287, 3.032, 0.229, white, "stone");
 box(-3.82, 3.325, 0.034, 0.462, 0.561, 23.145, white, "stone"), bakery(k), serving(k, -2.885, "MASAKAN MALAYSIA", !0), serving(k, 1.765, "MIXED RICE"), roller(k, -3.721, 6.394, 4.451), roller(k, -3.721, 10.17, 2.651), box(-5.075, 1.877, 8.017, 2.41, 3.07, 7.186, cabinets), notices(k, "E", -3.646, 1.765, 9.997, 1.292, 0.755, "BLOCK G");
}
function seating(k) {
 const { box, contact, block } = k; for (let row = 0; row < 2; row++) for (const s of sides) {
  const x = 2.226 + row * 3.197, start = 1.762; for (let j = 0; j < 4; j++) {
   const z = s * (start + 0.978 + j * 2.018), c = aprons[(j + (s > 0 ? 1 : 0) + row * 2) % 4]; box(x, 0.875, z, 0.835, 0.073, 2.008, c), box(x, 0.817, z, 0.759, 0.06, 1.956, "#4b4c45");
   for (const u of sides) for (const v of sides) box(x + u * 0.326, 0.462, z + v * 0.874, 0.042, 0.703, 0.046, iron); for (const u of sides) box(x + u * 0.327, 0.326, z, 0.036, 0.039, 1.755, iron);
   block(x, z, 2.21, 2.013), contact(x, z, 3.406, 2.681, floor + 6e-3); for (let i = 0; i < 3; i++) for (const side of sides) {
    const dz = z + (i - 1) * 0.633, move = 0.048 + 0.105 * k.rand(), hue = (i + 3 * j + row * 7 + (side === 1 ? 1 : 4)) % 6 === 0 ? seatGold : seatBlue;
    chair(k, x + side * (0.673 + move), floor, dz, (side === 1 ? Math.PI : 0) + (k.rand() - 0.5) * 0.151, "stack", hue);
   }
  }
 }
 for (const [x, z] of [[2.151, 2.978], [5.31, -5.075], [2.364, -8.476]])
  k.ring(x, 0.992, z, 0.043, 0.161, "#b5c4bc", "paint", 8, 0.056, "present"), k.box(x, 1.127, z, 0.014, 0.112, 0.015, "#e5d7ba", "paint", "present"), box(x - 0.19, 0.917, z + 0.235, 0.201, 6e-3, 0.292, "#f5e3c0", "paint", "after", 0.543);
}
function screen(k) {
 const { box, plane, block, face } = k; for (const s of sides) {
  const z0 = s * 7.594; box(7.469, 0.238, z0, 0.436, 0.447, 8.71, "#bcad97", "stone"), plane("U", 7.473, 0.465, z0, 0.435, 8.661, "#4b4034"), block(7.462, z0, 0.58, 8.81);
  for (let i = 0; i < (k.lite ? 6 : 13); i++) {
   const z = s * (3.912 + 7.2 * k.rand()), x = 7.71 + k.rand() * 0.31, yaw = tau * k.rand(), drift = 0.13 + k.rand() * 0.42, height = 3.1 + k.rand() * 2.9, p = (u, v, r = 0) => [x + Math.cos(yaw) * drift * u + v, z + Math.sin(yaw) * drift * u + r], pp = (u, v, r = 0) => [p(u, v, r)[0], u * height + 0.139, p(u, v, r)[1]], bright = i % 3 ? "#857e45" : "#566638";
   k.beam(pp(0, 0), pp(1, 0), 0.049, bright, "paint", "scene", 0.043); for (let j = 1; j <= 7; j++) {
    const u = j / 8; if (k.lite || k.beam(pp(u, 0), pp(u + 4e-3, 0), 0.065, "#66613c", "paint", "scene", 0.056), !(j < 2))
     for (const a of sides) {
      const v = 0.13 + k.rand() * 0.294, root = pp(u, 0, 0), mid = pp(u + 0.062, -v * 0.69, a * 0.267), end = pp(u + 0.044, -v, a * 0.399), c = j % 2 ? "#657e43" : "#79924d";
      face([root, [mid[0], mid[1] + 0.051, mid[2]], end, [mid[0], mid[1] - 0.029, mid[2]]], c, "leaf", "scene", [0.35, 0.76, 1, 0.86]);
     }
   }
  }
  for (let i = 0; i < 10; i++) grove(k, 7.37, 0.443, s * (3.676 + 0.854 * i), 0.321, "scene", 1.42);
  for (const z of [4.321, 6.631, 9.207, 10.412]) vine(k, 7.127, 3.322, z * s, 1.538 + k.rand() * 1.78, "W");
  fallen(k, 0.105, 0.123, 3.115 * s, 2.884, 18), fallen(k, 5.51, 0.124, 0.974 * s, 1.861, 11);
 }
}
function installRedBricks(kit, at) { const k = kit.district("The Red Bricks \xB7 Block G", at, 918362); structure(k), ceiling(k), market(k), seating(k), screen(k), k.finish(); }
export { installRedBricks, redBricksFloorSupport };
