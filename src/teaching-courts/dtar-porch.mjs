const DTAR_LIFT = 0.6, DTAR_PORCH = { front: -20.11, lowerEnd: -17.24, upperStart: -15.92, back: -12.63, half: 12.935, tread: 0.33, upper: 0.126 }, DTAR_PLANTER = { z: 10.83, postOffset: 1.75 }, P = DTAR_PORCH, zWidth = 2 * P.half;
function dtarLevels() {
 const result = [{ name: "porch-lower", from: P.front, to: P.lowerEnd, height: P.upper - 0.6 }];
 for (let i = 0; i < 4; i++) result.push({ name: "porch-step-" + (i + 1), from: P.lowerEnd + i * P.tread, to: P.lowerEnd + (i + 1) * P.tread, height: P.upper - 0.6 + (i + 1) * 0.6 / 4 });
 return result.push({ name: "porch-upper", from: P.upperStart, to: P.back, height: P.upper }), result;
}
function makeDtarSteps(k) {
 const railZ = DTAR_PLANTER.z - DTAR_PLANTER.postOffset, start = P.lowerEnd - 0.1, end = P.upperStart + 0.12, railY = (x) => P.upper - 0.6 + 1.03 + 0.6 * (x - start) / (end - start);
 for (const { name, from, to, height } of dtarLevels()) {
  const w = to - from, x = (to + from) / 2, bottom = -0.69;
  if (k.box(x, (bottom + height) / 2, 0, w, height - bottom, zWidth, "#a39c92", "stone"), k.plane("U", x, height + 2e-3, 0, w, zWidth, "#d4ccbc", "tile"), name.startsWith("porch-step")) {
   k.plane("U", from + 0.014, height + 5e-3, 0, 0.027, zWidth - 0.1, "#868278", "stone");
   for (const s of [-1, 1]) k.box(x, (height + railY(x)) / 2, s * railZ, 0.045, railY(x) - height, 0.055, "#9faaa8", "metal");
  }
  for (const z of [-8.65, -4.16, -2.11, 2.11, 4.16, 8.65]) k.plane("U", x, height + 5e-3, z, w - 2e-3, 0.22, "#b98976", "tile");
 }
 for (const z of [-railZ, railZ])
  k.beam([start, railY(start), z], [end, railY(end), z], 0.048, "#b5bfba", "metal");
}
function dtarPlanterContact(k, z) {
 const depth = 2 * (P.half - Math.abs(z) - 0.06); for (const { from, to, height } of dtarLevels()) {
  const a = Math.max(from, -17.9), b = Math.min(to, -17.9 + 2.5);
  b > a && k.plane("U", (a + b) / 2, height + 9e-3, z, b - a, depth, "#ffffff", "shadow", "scene", 1, [(a - -17.9) / 2.5, 0, (b - -17.9) / 2.5, 1]);
 }
}
function dtarLeafKit(k) {
 const levels = dtarLevels(); return { lite: k.lite, rand: k.rand, face(points, ...style) {
  const xs = points.map((p) => p[0]), lo = Math.min(...xs), hi = Math.max(...xs), mid = (lo + hi) / 2, level = levels.find((r) => mid >= r.from && mid <= r.to), dx = Math.max(level.from + 0.035 - lo, Math.min(0, level.to - 0.02 - hi));
  k.face(points.map(([x, y, z]) => [x + dx, y + level.height, z]), ...style);
 } };
}
const sideRows = [
 { name: "threshold", from: 12.73, to: 13.45, height: 0.135 },
 ...Array.from({ length: 5 }, (_, i) => ({ name: "step-" + (i + 1), from: 13.45 + 0.31 * i, to: 13.45 + 0.31 * (i + 1), height: 0.135 - 0.125 * (i + 1) }))
];
function makeDtarSideApron(k, s) {
 for (const { from, to, height } of sideRows) {
  const z = s * (from + to) / 2, bottom = -0.7;
  k.box(8.63, (height + bottom) / 2, z, 3.1, height - bottom, to - from, "#b1aba0", "stone"), k.plane("U", 8.63, height + 4e-3, z, 3.1, to - from, "#cac2b4", "tile");
 }
}
function dtarSupports([x, z]) {
 const gradeAnchor = [x, z], rows = dtarLevels().map(({ name, from, to, height }) => ({ id: "dtar-" + name, x: x + (from + to) / 2, z, w: to - from, d: zWidth - 0.06, y: height + 2e-3 + 0.6, gradeAnchor, priority: 14 }));
 rows.push({ id: "dtar-hall-floor", x: x + 1.05, z, w: 28.02, d: 25.53, y: 0.135 + 0.6, gradeAnchor, priority: 12 }); for (const sign of [-1, 1]) for (const { name, from, to, height } of sideRows)
  rows.push({ id: "dtar-exit-" + (sign > 0 ? "south" : "north") + "-" + name, x: x + 8.63, z: z + sign * (from + to) / 2, w: 3.1, d: to - from, y: height + 4e-3 + 0.6, gradeAnchor, priority: 14 });
 return rows.map((s) => ({ ...s, replacesGround: !0 }));
}
export { DTAR_LIFT, DTAR_PLANTER, DTAR_PORCH, dtarLeafKit, dtarLevels, dtarPlanterContact, dtarSupports, makeDtarSideApron, makeDtarSteps };
