import { teachingFurniture } from "./sc-writing-room.mjs";
const floor = 4.21, ceil = 7.45, inner = -19.21, outer = -21.19, front = 3.6, turnDepth = 1.72, stone = "#b9b6aa", chalk = "#e7e3d8", metal = "#4d565c", aluminium = "#a6b2b4", mid = (a, b) => (a + b) * 0.5, SC_TUTORIAL_VISIT = Object.freeze({
 key: "sc-tutorial", site: "Casuarina Caf\xE9", detail: "Illustrative tutorial room", label: "SC \xB7 Tutorial example", supportId: "sc-tutorial-room", x: 267.956, z: -49.259, yaw: -Math.PI / 2,
 pitch: 0.14
});
function withScTutorial(nodes, field) {
 return !field?.ids?.includes(SC_TUTORIAL_VISIT.supportId) || nodes.some((n) => n.key === SC_TUTORIAL_VISIT.key) ? nodes : Object.freeze([...nodes, SC_TUTORIAL_VISIT]);
}
const study = Object.freeze({ id: "sc-tutorial-room", displayName: "SC \xB7 Tutorial example", status: "map-only" }), gallery = Object.freeze({ id: "sc-tutorial-way", displayName: "SC \xB7 Illustrative upper walk", status: "map-only" });
function scTutorialCaption(id) { return id === SC_TUTORIAL_VISIT.supportId ? study : id?.startsWith("sc-tutorial-") ? gallery : null; }
function cafeLevel(b, a) {
 const block = (x, z, w, d, yaw = 0) => a.block( ...b.point(x, z), w, d, yaw, { minY: -0.15, maxY: floor - 0.04, gradeAnchor: b.point(0, 0) } );
 return { ...b, block, wall: (x, y, z, w, h, d, hex, yaw = 0) => { b.put(x, y, z, w, h, d, hex, yaw), block(x, z, w, d, yaw); } };
}
function stair(b, support, block) {
 const rise = (floor - 0.075) / 24, half = 0.075 + 12 * rise, pitch = front / 12, west = -22.18, seam = -20.2, east = -18.22, span = 1.98, landing = (id, x0, x1, z0, z1, y, depth) => {
  const x = mid(x0, x1), z = mid(z0, z1), w = x1 - x0, d = z1 - z0; b.put(x, y - depth / 2, z, w, depth, d, stone), support(id, x, z, w, d, y);
 };
 landing("toe", west, seam, front, 5.46, 0.075, 0.15), landing("turn", west, east, -turnDepth, 0, half, 0.177), landing("bridge", seam, -18.18, front, 5.31, floor, 0.23), b.put(-18.2, 3.986, 1.8, 0.045, 0.22, 3.6, stone), block(outer, front / 2, span, front, -0.12, 0.075);
 for (let i = 0; i < 24; i++) {
  const up = i >= 12, x = up ? inner : outer, z = (up ? i - 11.5 : 11.5 - i) * pitch, y = 0.075 + (i + 1) * rise, h = up ? 0.205 : y + 0.052;
  b.put(x, y - h * 0.5, z, span, h, pitch, stone), b.put(x, y + 3e-3, z + (up ? -1 : 1) * (pitch * 0.5 - 0.031), 1.846, 6e-3, 0.049, "#6d7270"), support("step-" + (i + 1), x, z, span, pitch, y);
 }
 b.put( inner, mid(half, floor) - 0.109, front / 2, span - 0.04, 0.166, Math.hypot(front, floor - half), stone, 0, -Math.atan2(floor - half, front) ); const guard = (x0, z0, y0, x1, z1, y1, minY) => {
  const dx = x1 - x0, dz = z1 - z0, length = Math.hypot(dx, dz), at = (t, h) => [x0 + t * dx, y0 + t * (y1 - y0) + h, z0 + t * dz];
  for (const ht of [0.33, 0.647, 0.96]) b.beam(at(0, ht), at(1, ht), ht === 0.96 ? 0.061 : 0.033, aluminium); const posts = Math.ceil(length / 0.91);
  for (let j = 0; j <= posts; j++) b.beam(at(j / posts, -0.09), at(j / posts, 0.961), 0.041, metal);
  block(mid(x0, x1), mid(z0, z1), Math.abs(dx) + 0.055, Math.abs(dz) + 0.055, minY, Math.max(y0, y1) + 0.98);
 }; for (const x of [west + 0.048, seam - 0.047]) guard(x, front, 0.075 + 0.09, x, 0, half + 0.09, -0.1);
 for (const x of [seam + 0.047, east - 0.048]) guard(x, 0, half + 0.09, x, front, floor + 0.09, half - 0.156);
 for (const x of [west + 0.048, east - 0.048]) guard(x, -turnDepth + 0.042, half + 0.09, x, 0, half + 0.09, half - 0.155);
 guard(west + 0.048, -turnDepth + 0.042, half + 0.09, east - 0.048, -turnDepth + 0.042, half + 0.09, half - 0.155), guard(seam + 0.047, front, floor + 0.09, seam + 0.047, 5.266, floor + 0.09, 3.87), guard(seam + 0.047, 5.266, floor + 0.09, -17.912, 5.266, floor + 0.09, 3.87), block(seam, front * 0.5, 0.12, front, -0.1, floor + 1.06);
 for (const [x, z, h] of [[seam + 0.055, 5.21, floor - 0.21], [west + 0.11, -1.59, half - 0.17], [east - 0.11, -1.59, half - 0.17]])
  b.put(x, h * 0.5 - 0.024, z, 0.183, h + 0.048, 0.183, stone), block(x, z, 0.183, 0.183, -0.1, h);
 for (const x of [west + 0.06, seam - 0.06])
  b.put(x, 1.476, 3.736, 0.062, 2.917, 0.062, metal), block(x, 3.736, 0.062, 0.062, -0.1, 3);
 b.put(outer, 2.733, 3.736, 1.928, 0.508, 0.08, metal), b.word("TUTORIAL ROOM    \u2191|Illustrative", outer, 2.733, 3.78, 1.91, 0.486, "#2b5255", "#f6f4e8", 0, "faculty");
}
function scTutorial(T, b, a) {
 const gradeAnchor = b.point(0, 0), support = (id, u, v, w, d, y) => {
  const [x, z] = b.point(u, v); a.support({ id: "sc-tutorial-" + id, x, z, w, d, y, priority: 24 + y, gradeAnchor });
 }, block = (x, z, w, d, minY = 4.04, maxY = 7.454) => a.block(...b.point(x, z), w, d, 0, { minY, maxY, gradeAnchor });
 stair(b, support, block), support("gallery", -0.16, 4.375, 36.04, 1.87, floor), support("room", -13.33, -0.69, 9.06, 8.26, floor), block(0, 5.34, 35.87, 0.246, 4.02, 5.22);
 for (let i = -4; i <= 4; i++) i !== 0 && block(i * 4.4, 5.23, 0.43, 0.53);
 block(4.53, -0.69, 26.66, 8.26), block(17.819, 4.4, 0.071, 1.982, 4, 5.28), b.put(17.819, 4.716, 4.4, 0.071, 1.026, 1.982, "#96897b"), b.put(17.819, 5.229, 4.4, 0.13, 0.075, 1.982, chalk);
 const west = -17.86, east = -8.8, north = -4.82, south = 3.44, roomW = east - west, roomD = south - north, cx = mid(west, east), cz = mid(north, south), top = ceil - floor;
 b.put(cx, ceil - 0.025, cz, roomW, 0.05, roomD, chalk), b.put(west + 0.069, floor + top / 2, cz, 0.138, top, roomD, chalk), block(west + 0.069, cz, 0.138, roomD);
 const doorX = -10.028, doorW = 1.414;
 block(cx, north + 0.074, roomW, 0.148), block(mid(west, doorX - doorW / 2), south - 0.074, doorX - doorW / 2 - west, 0.148), block(mid(east, doorX + doorW / 2), south - 0.074, east - doorX - doorW / 2, 0.148);
 const white = "#f1efe3", rose = "#d6bec0", grey = "#ada9a0", cedar = "#98705b"; for (const side of [-1, 1]) {
  const z = side === 1 ? south - 0.074 : north + 0.074, end = side === 1 ? doorX - doorW / 2 : east, x = mid(west, end), w = end - west;
  b.put(x, 4.737, z, w, 1.054, 0.148, chalk), b.put(x, 7.226, z, w, 0.448, 0.148, chalk), b.put(x, 4.701, z - side * 0.079, w, 0.978, 0.025, rose), b.put(x, 4.268, z - side * 0.096, w, 0.116, 0.035, grey), b.put(x, 5.244, z, w, 0.062, 0.312, aluminium);
  const n = side === 1 ? 7 : 10, unit = (w - 0.3) / n; for (const edge of [west + 0.075, end - 0.075]) b.put(edge, 6.133, z, 0.15, 1.744, 0.148, chalk); for (let i = 0; i < n; i++) {
   const u = west + 0.15 + (i + 0.5) * unit;
   if (b.put(u - unit / 2, 6.122, z, 0.048, 1.803, 0.102, aluminium), b.put(u, 6.694, z, unit, 0.048, 0.106, aluminium), b.put(u, 6.874, z, unit - 0.04, 0.311, 0.055, "#bec5c6"), side === 1 || ![1, 4, 8].includes(i))
    b.put(u, 5.963, z, unit - 0.04, 1.406, 0.049, i % 2 ? "#bec2c1" : "#c1c4c1");
   else { for (const s of [-1, 1]) b.put(u + s * (unit / 2 - 0.056), 5.968, z, 0.032, 1.42, 0.111, metal); b.put(u, 5.315, z, unit - 0.081, 0.059, 0.104, metal); }
  }
 }
 const jamb = east - doorX - doorW / 2;
 b.put(east - jamb / 2, 5.83, south - 0.074, jamb, top, 0.148, chalk), b.put(doorX, 6.965, south - 0.074, doorW, 0.97, 0.148, chalk), b.put(doorX, 6.625, south - 0.064, doorW - 0.091, 0.248, 0.035, "#acbcbc"), b.put(doorX, 6.465, south - 0.066, doorW, 0.062, 0.228, metal);
 for (const s of [-1, 1]) b.put(doorX + s * doorW / 2, 5.386, south - 0.067, 0.078, 2.352, 0.219, metal);
 b.put(doorX, 4.215, 3.374, doorW, 0.01, 0.196, aluminium), b.put(doorX + 0.664, 5.326, 2.694, 0.063, 2.221, 1.25, cedar), b.put(doorX + 0.598, 5.235, 2.174, 0.112, 0.063, 0.15, aluminium), block(doorX + 0.657, 2.694, 0.088, 1.25), b.word("TUTORIAL ROOM|Representative", doorX, 7.045, 3.456, 1.371, 0.397, "#2a5054", "#f5efe1", 0, "faculty");
 for (const k of [-1, 1]) { const x = k === 1 ? east - 0.017 : west + 0.156; b.put(x, 4.711, cz, 0.029, 1, roomD - 0.31, rose), b.put(x - k * 0.014, 4.278, cz, 0.034, 0.129, roomD - 0.31, grey); }
 for (let i = 1; i < 15; i++) b.put(west + i * 0.6, floor + 17e-4, cz, 7e-3, 34e-4, roomD - 0.245, "#999890");
 for (let i = 1; i < 14; i++) b.put(cx, floor + 17e-4, north + i * 0.6, roomW - 0.22, 34e-4, 7e-3, "#999890"); teachingFurniture(T, b, a, block, floor);
}
export { SC_TUTORIAL_VISIT, cafeLevel, scTutorial, scTutorialCaption, withScTutorial };
