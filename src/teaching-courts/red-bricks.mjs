import { redBricksRoof, installWestOutline, roofMetal, parapet, solarRows } from "./red-bricks-plan.mjs";
import { sides, tau } from "./bay-kit.mjs";
import { ceilingLamp, ceilingFan, chair, grove, vine, fallen, notices } from "./fixtures.mjs";
const floor = 0.112, aisleSlab = Object.freeze({ w: 14.974, d: 24.971 });
function redBricksFloorSupport([x, z]) { return { id: "red-bricks-dining", x, z, ...aisleSlab, y: floor, gradeAnchor: [x, z], priority: 12 }; }
const ivory = "#f5f3ee", white = "#fffdf9", conduit = "#d2d4cb", steel = "#b4bec0", brick = "#eee3da", iron = "#3b3d40", timber = "#8c6347", cabinets = "#6c675c", charcoal = "#26282c", band = ["#f9c6c2", "#fbd6be", "#fbedb3", "#f4f2c2", "#d8efd1", "#cdebe4", "#f5f4f8", "#c8e3f6", "#a8d2ee"], aprons = ["#dfe2e6", "#4bb8e8", "#f2c633"], seatNavy = "#1e4273", seatMustard = "#d9a426";
function signMark(g) {
 g.save();
 g.fillStyle = "#faf7f0", g.fillRect(0, 0, 512, 128);
 g.fillStyle = "#c81e2b", g.fillRect(0, 0, 512, 7), g.fillRect(0, 121, 512, 7);
 g.textAlign = "center", g.textBaseline = "middle";
 g.fillStyle = "#20242a", g.font = "900 44px Arial", g.fillText("THE", 92, 42, 108), g.fillText("RED", 92, 87, 108);
 g.font = "900 78px Arial", g.lineWidth = 5, g.strokeStyle = "#2e201c", g.strokeText("BRICKS", 308, 53, 286);
 g.lineWidth = 2, g.strokeStyle = "#f5e4cd", g.strokeText("BRICKS", 308, 53, 286);
 g.fillStyle = "#c81e2b", g.fillText("BRICKS", 308, 53, 286);
 g.font = "italic bold 30px Georgia,serif", g.fillStyle = "#222428", g.fillText("cafeteria", 308, 99, 175);
 g.restore();
}
function bilabilaMark(g) {
 g.save();
 g.fillStyle = "#f5c518", g.fillRect(0, 0, 512, 128);
 g.fillStyle = "#181a1d", g.fillRect(0, 0, 512, 6), g.fillRect(0, 122, 512, 6);
 g.textAlign = "center", g.textBaseline = "middle";
 const sx = 4 / (4.1 / 0.58);
 g.translate(256, 64), g.scale(sx, 1);
 g.fillStyle = "#d92b2b", g.font = "800 28px Arial", g.fillText("KEDAI SERBANEKA", 0, -35, 380);
 g.fillStyle = "#181a1d", g.font = "900 72px Arial", g.fillText("bilabila", -76, 17, 400);
 g.fillStyle = "#d92b2b", g.font = "900 48px Arial", g.fillText("mart", 184, 22, 180);
 g.restore();
}
function dayPassMark(g) {
 g.save();
 g.fillStyle = "#f5c518", g.fillRect(0, 0, 512, 128);
 g.textAlign = "center", g.textBaseline = "middle";
 g.fillStyle = "#181a1d", g.font = "900 54px Arial", g.fillText("DAY PASS 8", 256, 62, 380);
 g.restore();
}
function hoursMark(g) {
 // Official Red Bricks hours (tarc.edu.my DSA): Mon-Fri 7:30-17:00, Sat 8:00-16:00.
 g.save();
 g.fillStyle = "#faf7f0", g.fillRect(0, 0, 512, 128);
 g.fillStyle = "#c81e2b", g.fillRect(0, 0, 512, 7), g.fillRect(0, 121, 512, 7);
 g.textAlign = "center", g.textBaseline = "middle";
 g.fillStyle = "#20242a", g.font = "900 30px Arial", g.fillText("OPENING HOURS", 256, 34, 452);
 g.font = "700 23px Arial", g.fillText("MON\u2013FRI 7:30 AM \u2013 5:00 PM", 256, 70, 456), g.fillText("SAT 8:00 AM \u2013 4:00 PM", 256, 100, 456);
 g.restore();
}
// DSA Block G entrance photograph (first image under Red Bricks):
// https://www.tarc.edu.my/files/dsa/85E6AB1D-E151-444B-A06F-6F46C999A4E5.jpg
// Three short, dark fittings project above the entrance lettering. The silhouette
// is visible, not the wiring, throw or dimensions: approximate visual meshes only.
function entranceFittings(k) {
 for (const x of [-1.65, -.22, 1.21]) {
  k.box(x, 3.648, -12.603, .065, .112, .033, "#5c5652", "metal");
  k.beam([x,3.663,-12.61], [x,3.699,-12.803], .028, "#4d4c49", "metal");
  k.beam([x,3.731,-12.768], [x,3.644,-12.865], .085, "#414345", "metal", "scene", .053);
 }
}
function ceiling(k) {
 const { box, plane } = k; box(0, 3.813, 0, redBricksRoof.w, 0.236, redBricksRoof.d, parapet, "brick"), box(0, 4.027, 0, 15.582, 0.178, 25.616, roofMetal, "metal"), box(0, 3.681, 0, 14.86, 0.063, 24.68, "#eeece6");
 solarRows(k, 0, 4.116, 0, 3.14, 18);
 for (let i = 0; i < 16; i++) {
  const x = (i - 7.5) * 0.902, c = band[Math.min(8, Math.max(0, Math.floor((i - 3) * 0.775)))];
  for (let j = 0; j < 26; j++) { const z = (j - 12.5) * 0.938; plane("D", x, 3.634, z, 0.888, 0.924, j % 2 === 0 ? "#f8f6f0" : c); }
 }
 for (const x of [-5.75, -2.47, 2.446, 5.9]) for (let j = 0; j < 6; j++) ceilingLamp(k, x, 3.571, -9.353 + j * 3.74, 1.042, 0.594);
 for (const x of [-0.52, 3.922]) for (const z of [-9.11, -4.926, 0, 4.926, 9.11]) ceilingFan(k, x, 3.63, z, 0.6);
}
function entranceVeranda(k) {
 // Fold the sheet down towards the lawn. Cantilever it from the fascia
 // so the signed entrance and the two serving aisles remain unobstructed.
 const silver = "#cbd5e1", folds = k.lite ? 48 : 96;
 const edge = (i, front) => [-3.56 + 7.98 * i / folds, (front ? 2.61 : 2.77) + (i % 2) * .041, front ? -14.02 : -12.42];
 for (let i = 0; i < folds; i++) {
  const strip = [edge(i, false), edge(i + 1, false), edge(i + 1, true), edge(i, true)];
  k.face(strip, silver, "metal");
  k.face(strip.slice().reverse(), silver, "metal", "scene", .78);
 }
 for (const x of [-3.47, -.22, 4.33])
  k.beam([x, 2.74, -12.4], [x, 2.58, -14.02], .07, steel, "metal");
 k.box(.43, 2.605, -14.04, 8.03, .115, .09, silver, "metal");
 k.box(-.22, 2.5, -14.105, 2.16, .42, .064, "#1d4ed8", "metal");
 k.sign("N", -.22, 2.5, -14.14, 2.1, .39, "KANTIN 1", "#ffffff", "#1d4ed8");

 // Recess the station on the west verge, beyond the dining aisle sweep.
 const x = -3.02, base = .065;
 k.box(x, -.048, -14.04, .88, .226, 2.16, "#b8b5ad", "stone");
 k.box(x - .39, .111, -14.04, .1, .092, 2.16, "#aaa89e", "stone");
 for (const [i, color] of ["#2563eb", "#92400e", "#ea580c"].entries()) {
  const z = -13.36 - i * .68;
  k.solid(x, base + .44, z, .54, .88, .55, color, "paint");
  k.box(x, base + .93, z, .6, .1, .61, color, "metal");
  k.plane("U", x, base + .982, z, .18, .37, charcoal);
  k.plane("E", x + .272, base + .62, z, .35, .14, white);
 }
 // Cross the level lawn strip between the north and east footways.
 for (let i = 0; i < 13; i++)
  k.box(1.85 + i * .65, -.021, -13.27, .6, .12, .6, "#b8b5ad", "stone");
}

function structure(k) {
 const { box, solid, plane, sign, block, contact } = k; box(0, 0.049, 0, 15, 0.122, 25, "#c2b9aa", "stone"), plane("U", 0, floor, 0, aisleSlab.w, aisleSlab.d, "#f5f2ea", "tile");
 for (const z of [-11.53, -7.28, -2.886, 2.886, 7.28, 11.53]) {
  plane("U", 0, floor + 2e-3, z, 14.836, 0.22, "#4f5358", "tile"); for (const x of [0.862, 7.175])
   solid(x, 1.863, z, 0.322, 3.54, 0.325, white, "stone"), box(x, 0.176, z, 0.384, 0.172, 0.388, "#bab5a6", "stone"), contact(x, z, 0.925, 1.015, floor + 6e-3);
  Math.abs(z) > 11 && box(-0.032, 3.383, z, 14.954, 0.566, 0.382, white, "stone");
 }
 for (const x of [-3.53, 0.212, 6.95]) plane("U", x, floor + 5e-3, 0, 0.19, 23.25, "#4d5257", "tile");
 for (const [tx, tz] of [[-2.4, -9.2], [-1.2, -5.6], [-2.0, -1.6], [-1.0, 2.4], [-2.6, 5.8], [-0.8, 9.4], [1.8, -6.2], [3.6, -2.2], [4.4, 3.8], [2.4, 7.6], [5.2, -9.6]])
  plane("U", tx, floor + 4e-3, tz, 0.88, 0.88, "#d8d8d3", "tile");
 for (const s of sides) { box(-0.27, 3.238, s * 12.378, 9.35, 0.885, 0.426, ivory, "stone"); for (const x of [-3.75, 0.862, 4.168]) box(x, 3.483, s * 11.91, 0.228, 0.409, 0.961, ivory, "stone"); }
 sign("N", -0.22, 3.24, -12.603, 3.637, 0.783, "THE RED BRICKS cafeteria", "#c81e2b", "#faf7f0", signMark), sign("S", -0.22, 3.24, 12.603, 3.637, 0.783, "THE RED BRICKS cafeteria", "#c81e2b", "#faf7f0", signMark), sign("E", 7.537, 3.312, 0, 3.008, 0.623, "THE RED BRICKS cafeteria", "#c81e2b", "#faf7f0", signMark);
 entranceFittings(k);
 entranceVeranda(k);
 sign("N", 3.0, 3.24, -12.603, 2.5, 0.6, "OPENING HOURS", "#20242a", "#faf7f0", hoursMark);
 for (const z of [-12.426, 12.426])
  box(-0.012, 3.864, z, 15.368, 0.478, 0.144, parapet, "brick"), box(-0.012, 4.126, z, 15.42, 0.07, 0.213, "#e8e0d6");
 for (const s of sides)
  box(s * 7.365, 3.375, 0, 0.315, 0.773, 24.862, white, "stone"), box(s * 7.39, 3.878, 0, 0.263, 0.393, 25.018, parapet, "brick"), box(s * 7.428, 4.136, 0, 0.377, 0.113, 25.19, "#c4bcb5");
 box(0.864, 3.58, 0, 0.314, 0.258, 23.272, ivory), k.beam([7.02, 3.34, -11.55], [7.02, 3.34, 11.55], 0.065, "#c82328", "metal"), solid(-7.27, 1.791, 0, 0.359, 3.54, 24.93, brick, "brick"); for (const s of sides) {
  const z = s * 12.28;
  solid(-5.555, 1.82, z, 3.8, 3.5, 0.31, brick, "brick"), notices(k, s > 0 ? "S" : "N", -5.53, 1.754, z + s * 0.164, 2.551, 1.309, ""), box(-5.53, 2.568, z + s * 0.246, 2.698, 0.081, 0.345, "#dfd5c5");
 }
 for (const z of [-7.28, 7.28])
  k.ring(0.851, 0.472, z + 0.364, 0.091, 0.612, "#ba3938", "paint", 10), k.ring(0.851, 0.859, z + 0.364, 0.074, 0.147, "#6b4c3a", "paint", 7, 0.042), box(0.851, 0.948, z + 0.364, 0.17, 0.041, 0.056, charcoal), block(0.851, z + 0.353, 0.213, 0.206);
 for (const [bx, bz, c] of [[6.2, 8.3, "#d62828"], [6.2, 8.92, "#1e6db8"], [6.2, 9.54, "#2e8c40"], [6.2, 10.16, "#d62828"], [6.2, 10.78, "#2e8c40"]])
  box(bx, floor + 0.44, bz, 0.46, 0.88, 0.48, c, "paint"), box(bx, floor + 0.9, bz, 0.5, 0.08, 0.52, "#24282c", "metal"), block(bx, bz, 0.48, 0.5);
 box(6.92, 2.55, 2.886, 0.34, 0.64, 0.42, "#1c1f24", "metal"), box(6.74, 2.55, 2.886, 0.02, 0.5, 0.3, "#31363d", "metal");
 for (const z of [-11.53, 7.28]) {
  const v = z === -11.53 ? -0.168 : 0.168; plane(v < 0 ? "N" : "S", 0.862, 2.091, z + v, 0.241, 0.31, "#f0ecc8"), plane(v < 0 ? "N" : "S", 0.862, 2.207, z + v * 1.02, 0.193, 0.042, "#944238");
 }
}
function lightbox(k, x, z, line) {
 k.box(x, 2.846, z, 0.148, 0.524, 4.42, "#ede9dc"), k.sign("E", x + 0.081, 2.819, z, line === "MIXED RICE" ? 2.48 : 3.595, 0.365, line, "#342829", null, "heading");
}
function roller(k, x, z, w) {
 k.box(x, 1.721, z, 0.109, 2.95, w, "#aeb3b5", "metal"); for (let i = 0; i < 27; i++)
  k.plane("E", x + 0.06, 0.327 + i * 0.099, z, w - 0.114, 0.021, "#dde1e4"), k.plane("E", x + 0.061, 0.299 + i * 0.099, z, w - 0.114, 9e-3, "#7a8085");
 k.box(x + 0.106, 0.263, z, 0.142, 0.17, w - 0.07, "#93989c"), k.box(x + 0.103, 0.635, z, 0.05, 0.062, 0.38, "#cfd3d6");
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
  const y = 0.536 + i * 0.426; box(-3.583, y, z + 0.67, 0.422, 0.068, 4.042, "#e8c493", "wood"), box(-3.616, y + 0.355, z + 0.67, 0.12, 0.024, 4.022, "#ffefc4", "glow", "present");
  for (let j = 0; j < 7; j++) {
   if ((j * 2 + i) % 4 === 2) continue; const zz = z - 0.933 + j * 0.532;
   box(-3.55, y + 0.052, zz, 0.28, 0.018, 0.34, "#8e9396", "metal", "present");
   ring(-3.577, y + 0.115, zz, 0.118, 0.096, ["#d48c3e", "#c2712c", "#ecc17a", "#a6622b"][(i + j) % 4], "paint", 8, 0.088, "present");
  }
 }
 for (let i = 0; i < 4; i++)
  plane("E", -3.731, 0.734 + i * 0.426, z + 0.67, 3.969, 0.341, "#f3ead8", "tile", "present"), box(-3.367, 0.577 + i * 0.426, z + 0.67, 0.024, 0.037, 4.006, "#ac7d40", "metal");
 plane("E", -3.357, 1.516, z + 0.67, 4.048, 2.468, "#b9d1d5", "glass"); for (let i = -1; i <= 1; i++) box(-3.361, 1.514, z + 0.658 + i * 1.323, 0.027, 2.471, 0.022, steel);
 box(-3.65, 0.335, z + 0.673, 0.733, 0.414, 4.165, timber, "wood"), box(-3.65, 2.883, z + 0.673, 0.74, 0.329, 4.264, timber, "wood"), box(-3.49, 1.675, z - 2.086, 0.403, 3.12, 1.228, "#dac7b5", "wood"), sign("E", -3.281, 2.27, z - 2.086, 1.027, 0.956, "88 \u9762\u5305\u5C4B", "#e6f4ff", "#343c43", (g) => {
  g.save(), g.scale(1, 0.25), g.font = "bold 227px Arial", g.fillText("88", 256, 147), g.lineWidth = 13, g.lineJoin = "round", g.strokeStyle = "#e6f4ff";
  const pen = (x2, points) => { g.beginPath(); for (const [u, v] of points) g.lineTo(x2 + u * 1.22, 280 + v * 1.46); g.stroke(); }; let x = 37;
  pen(x, [[0, 0], [101, 0]]), pen(x, [[45, 0], [36, 23]]), pen(x, [[6, 106], [6, 23], [96, 23], [96, 106], [6, 106]]); for (const a of [31, 71]) pen(x, [[a, 25], [a, 106]]);
  for (const b of [49, 77]) pen(x, [[31, b], [71, b]]);
  x = 194, pen(x, [[22, -6], [16, 10], [0, 33]]), pen(x, [[14, 12], [91, 12], [91, 75], [74, 85]]), pen(x, [[17, 34], [64, 34], [64, 60], [19, 60]]), pen(x, [[19, 34], [19, 98], [31, 105], [95, 105], [103, 87]]), x = 352, pen(x, [[0, 108], [10, 82], [14, 1], [99, 1], [99, 22], [13, 22]]), pen(x, [[25, 37], [103, 37]]), pen(x, [[48, 38], [28, 61], [91, 57]]), pen(x, [[77, 42], [101, 67]]), pen(x, [[65, 61], [65, 107]]), pen(x, [[30, 81], [96, 81]]), pen(x, [[13, 107], [109, 107]]), g.restore();
 }), sign("E", -3.274, 1.32, z - 2.086, 0.96, 0.26, "FRESH BUNS", "#6b3f20", "#f4ecd8", "heading");
}
function bilabilaMart(k) {
 const { box, plane, sign } = k, goods = ["#e53935", "#1e88e5", "#43a047", "#fb8c00", "#fdd835", "#f4f5f0"];
 // Bright yellow 2026 bilabila mart fascia spanning the south wing (z=4.14..11.56).
 box(-3.65, 3.0, 7.85, 0.26, 0.64, 7.42, "#f5c518", "paint");
 sign("E", -3.512, 3.0, 7.85, 4.1, 0.58, "bilabila mart", "#181a1d", "#f5c518", bilabilaMark);
 // Unit plate G/S11 (the mart's real suite code on the Red Bricks fascia).
 sign("E", -3.512, 3.0, 10.7, 1.35, 0.42, "G/S11", "#181a1d", "#f5c518");
 // Clean lit white interior cavity & back wall.
 box(-5.85, 1.56, 7.85, 0.28, 3.04, 7.36, "#f6f6f2", "tile");
 box(-4.72, 2.66, 7.85, 2.15, 0.08, 7.28, "#f0f2f4", "glow", "present");
 // Tall glass-door cold-drink chiller (south bay) & 3-tier stocked snack gondolas.
 box(-5.32, 1.24, 9.95, 0.58, 2.16, 2.38, "#e6edf2", "metal");
 plane("E", -5.01, 1.24, 9.95, 2.2, 1.98, "#e8f7ff", "glow", "present");
 for (let r = 0; r < 4; r++) {
  const sy = 0.52 + r * 0.44;
  box(-4.98, sy, 9.95, 0.08, 0.04, 2.22, steel, "metal");
  for (let j = 0; j < 7; j++) box(-4.95, sy + 0.13, 9.02 + j * 0.31, 0.09, 0.2, 0.14, goods[(r * 2 + j) % goods.length], "paint", "present");
 }
 for (let r = 0; r < 4; r++) {
  const sy = 0.5 + r * 0.42;
  box(-4.58, sy, 6.18, 0.42, 0.045, 3.65, "#f0f1ed", "metal");
  for (let j = 0; j < (k.lite ? 6 : 10); j++) {
   const zz = 4.65 + j * (k.lite ? 0.55 : 0.32), gh = 0.14 + (j % 3) * 0.055;
   box(-4.52, sy + 0.025 + gh * 0.5, zz, 0.18, gh, 0.16, goods[(r * 3 + j) % goods.length], "paint", "present");
  }
 }
 // Frameless glazed storefront with crisp aluminum mullions.
 box(-3.72, 0.14, 7.85, 0.12, 0.22, 7.36, "#c6c9cb", "metal");
 for (const mz of [4.22, 5.55, 6.88, 8.21, 9.54, 11.46]) box(-3.72, 1.4, mz, 0.048, 2.52, 0.05, steel, "metal");
 for (const [gz, gw] of [[5.55, 2.62], [9.84, 3.2]]) plane("E", -3.725, 1.42, gz, gw, 2.48, "#cfe6ec", "glass");
 // Yellow DAY PASS 8 kiosk right outside north edge of storefront (clear of N-S aisle).
 box(-3.36, 0.72, 4.78, 0.34, 1.38, 0.44, "#f5c518", "paint");
 box(-3.18, 1.04, 4.78, 0.02, 0.44, 0.34, "#16202a", "glow", "present");
 sign("E", -3.175, 1.335, 4.78, 0.36, 0.1, "DAY PASS 8", "#181a1d", "#f5c518", dayPassMark);
}
function market(k) {
 const { box, block } = k; block(-5.19, 0.036, 3.81, 23.047); for (const z of [-11.4, -5.213, -0.543, 4.089, 11.631])
  box(-5.427, 1.658, z, 3.56, 3.147, 0.17, white, "tile"), box(-3.643, 1.611, z, 0.287, 3.032, 0.229, z === 4.089 ? "#f5c518" : white, "stone");
 box(-3.82, 3.325, 0.034, 0.462, 0.561, 23.145, white, "stone"), bakery(k), serving(k, -2.885, "MASAKAN MALAYSIA", !0), serving(k, 1.765, "MIXED RICE"), bilabilaMart(k);
 box(-5.58, 2.38, 7.65, 0.22, 0.28, 0.88, "#f4f4f0", "metal"), box(-5.64, 2.24, 7.22, 0.055, 0.048, 1.15, "#e2e2dc", "metal");
}
function seating(k) {
 const { box, contact, block } = k; for (let row = 0; row < 2; row++) for (const s of sides) {
  const x = 2.226 + row * 3.197, start = 1.762; for (let j = 0; j < 4; j++) {
   const z = s * (start + 0.978 + j * 2.018), c = aprons[(j + row + (s > 0 ? 1 : 0)) % 3]; box(x, 0.875, z, 0.835, 0.073, 2.008, c), box(x, 0.817, z, 0.759, 0.06, 1.956, "#4b4c45");
   box(x, 0.935, z, 0.055, 0.048, 0.14, "#f5f1e6", "paint");
   for (const u of sides) for (const v of sides) box(x + u * 0.326, 0.462, z + v * 0.874, 0.042, 0.703, 0.046, iron); for (const u of sides) box(x + u * 0.327, 0.326, z, 0.036, 0.039, 1.755, iron);
   block(x, z, 2.21, 2.013), contact(x, z, 3.406, 2.681, floor + 6e-3); for (let i = 0; i < 3; i++) for (const side of sides) {
    const dz = z + (i - 1) * 0.633, move = 0.048 + 0.105 * k.rand(), hue = (i + 3 * j + row * 7 + (side === 1 ? 1 : 4)) % 3 === 0 ? seatMustard : seatNavy;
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
function installRedBricks(kit, at) { const k = kit.district("The Red Bricks \xB7 Block G", at, 918362); structure(k), ceiling(k), installWestOutline(k), market(k), seating(k), screen(k), k.finish(); }
export { installRedBricks, redBricksFloorSupport };
