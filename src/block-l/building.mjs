import { PI, H } from "./kit.mjs";
import { rampScreenX, subtractEntryFloor } from "./front-pocket.mjs";
const cream = 15723229, steel = 13158850, iron = 6908780, edge = 9276035, roofRed = 11750722, oxide = 10831677, shade = 5392707;
// Keep the guide outline and the actual slab/support breaks in sync.
export function yumFloorParts(highRelief) {
 const plan = [
  ["yum-rear", -61.36, -45.81, -23.35, -6.41],
  ["yum-east", -45.81, -40.79, -13.47, 7.15],
  ["yum-hall", -57.03, -45.81, -6.41, 7.15],
  ["yum-south", -57.03, -48.8, 7.15, 20.44],
  ["yum-foyer", -48.8, -40.79, 7.15, 20.44]
 ];
 return plan.flatMap(([id,...rect]) => {
  const pieces = highRelief ? subtractEntryFloor(...rect) : [rect];
  return pieces.map((bounds,i) => [i ? id+"-"+i : id, ...bounds]);
 });
}

function flooring(k) {
 const { box, support, horizontal } = k;
 function part(id, x0, x1, z0, z1) { const x = (x0 + x1) / 2, z = (z0 + z1) / 2; support(id, x0, x1, z0, z1), box(x, -0.123, z, x1 - x0, 0.23, z1 - z0, 11842473, "coat"); }
 for (const slab of yumFloorParts(k.a.highRelief)) part(...slab);
 for (const [x0, x1, z0, z1, style, tint] of [
  [-61.36, -56.75, -23.35, -20.07, "ceramic"], [-61.36, -56.75, -20.07, -6.41, "checker"], [-56.75, -45.81, -23.35, -6.41, "ceramic"], [-57.03, -45.81, -6.41, 7.15, "ceramic"],
  [-57.03, -48.8, 7.15, 20.44, "ceramic"], [-48.8, -44.13, 7.15, 11.19, "ceramic"], [-45.81, -43.2, -13.47, 7.15, "pavers"], [-43.2, -40.79, -13.47, 7.15, "ceramic", 16048336],
  [-44.13, -40.79, 7.15, 11.19, "pavers"], [-48.8, -40.79, 11.19, 20.44, "pavers"]
 ]) for (const rect of k.a.highRelief ? subtractEntryFloor(x0, x1, z0, z1) : [[x0, x1, z0, z1]])
  horizontal(...rect, 0, tint ?? (style === "pavers" ? 16381421 : 0xf4f5f1), style, style === "pavers" ? 1.99 : 2.42);
 for (const [x, z, w, d] of [
  [-48.92, 15.8, 0.22, 9.22], [-55.2, 18.87, 3.52, 0.18], [-52.16, 17.65, 6.35, 0.19], [-55.24, 7.11, 3.51, 0.17], [-46.15, 0.87, 0.18, 12.57], [-46.15, -9.99, 0.18, 6.94], [-46.03, 11.11, 5.52, 0.13]
 ])
  horizontal(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 18e-4, 14195591, "ceramic");
}
function pier(k, x, z, h = 3.2, size = 0.368, inside = !0) {
 const { box, contact, solid } = k;
 const split = 1.62, s = size + 0.041;
 box(x, (h + split) * 0.5, z, size, h - split, size, inside ? 0xf2efe8 : cream, "column");
 box(x, split * 0.5, z, s, split, s, inside ? 0xa49b91 : 0x9c958d, "column");
 box(x, 0.053, z, s + 0.018, 0.106, s + 0.018, 0x6f6963, "poly");
 box(x, split, z, s + 6e-3, 0.022, s + 6e-3, 0xd8d3ca, "poly");
 contact(x, z, size + 0.59, size + 0.6), solid(x, z, s + 0.018, s + 0.018);
}
function ceiling(k, x0, x1, z0, z1, y = 3.19) {
 const { horizontal, box } = k, step = 0.6;
 // Structural ceiling slab preserves overhead raycast headroom and blocks sky leaks.
 box((x0 + x1) / 2, y + 0.066, (z0 + z1) / 2, x1 - x0, 0.119, z1 - z0, 0xc3c9cc, "paint");
 // Crisp 600mm acoustic drop-ceiling grid (1 quad per bay instead of hundreds of tile quads).
 horizontal(x0, x1, z0, z1, y, 0xe3e6e7, "ceramic", step * 8, 1);
 // Scattered pale sky-blue & muted mint-green accent tiles matching Photo 2.
 const xStart = Math.ceil(x0 / step), xEnd = Math.floor(x1 / step);
 const zStart = Math.ceil(z0 / step), zEnd = Math.floor(z1 / step);
 const accents = [0x8eaac4, 0xc1d5cf, 0x9db8ce, 0xcbdad5];
 for (let i = xStart; i < xEnd; i++) for (let j = zStart; j < zEnd; j++) {
  const hash = ((i * 167 + j * 43 + i * j * 61) % 37 + 37) % 37;
  if (hash > 3) continue;
  const tx = i * step, tz = j * step;
  horizontal(tx + 0.012, tx + step - 0.012, tz + 0.012, tz + step - 0.012, y - 0.002, accents[hash], "coat", 1, 0.985);
 }
}
function ridge(k, x0, x1, z0, z1, y, rise, c = roofRed) {
 const { panel, box, bar } = k, x = (x1 + x0) * 0.5, z = (z1 + z0) * 0.5, r = y + rise, L = z1 - z0; for (const side of [-1, 1]) {
  const a = side < 0 ? x0 : x1;
  panel([[a, y, z0], [a, y, z1], [x, r, z1], [x, r, z0]], c, "rib", [z0 / 1.82, 0, z1 / 1.82, 1]), box(a, y - 0.072, z, 0.118, 0.177, L + 0.08, 13944760, "metal"), box(a, y - 0.199, z, 0.097, 0.072, L + 0.08, 8476494, "metal");
  for (const v of [z0, z1])
   bar([a, y, v], [x, r, v], 0.133, oxide, "metal"), panel([[a, y, v], [x, r, v], [x, y, v]], 11752776, "rib");
 }
 box(x, r + 0.025, z, 0.184, 0.097, L + 0.17, 11424577, "metal"), box(x, y - 0.108, z, x1 - x0 - 0.053, 0.145, L, 10855066, "coat");
}
function louvers(k, x, z, span, height, base, faceEast = !1) {
 const { box } = k, w = faceEast ? 0.062 : span, d = faceEast ? span : 0.062; box(x, base + height / 2, z, w, height, d, 3752521, "metal"); const n = Math.max(2, Math.round(height / 0.115));
 for (let i = 0; i < n; i++) {
  const y = base + (i + 0.5) * height / n; box(x + (faceEast ? -0.045 : 0), y, z + (faceEast ? 0 : 0.045), faceEast ? 0.115 : w, 0.049, faceEast ? d : 0.115, 8488583, "metal");
 }
}
function lattice(k, x, z, w, height, base = 0, transverse = !1) {
 const { box, solid } = k, n = Math.max(3, Math.round(height / 0.156)), size = (v) => transverse ? [w, v] : [v, w];
 function put(x2, z2, y, thick, h, col) { const [dx, dz] = size(thick); box(x2, y, z2, dx, h, dz, col, "paint"); }
 put(x, z, base + 0.095, 0.167, 0.19, 14207916); for (let i = 0; i < n; i++) { const y = base + 0.19 + (0.5 + i) * (height - 0.2) / n; put(x, z, y, 0.166, 0.07, i % 3 ? 11820603 : 11162423); }
 const steps = Math.ceil(w / 0.63); for (let j = 0; j <= steps; j++) {
  const u = w * (j / steps - 0.5); box(x + (transverse ? u : 0), base + height / 2, z + (transverse ? 0 : u), transverse ? 0.049 : 0.143, height, transverse ? 0.143 : 0.049, 9520680, "paint");
 }
 solid(x, z, ...size(0.17));
}
function northernService(k) {
 const { box, wall, solid, panel, artFace, piece } = k;
 wall(-59.05, 1.95, -21.44, 4.6, 4.19, 1, 13879479), wall(-51.32, 1.59, -21.43, 10.94, 3.44, 0.93, cream), wall(-61.19, 1.75, -13.11, 0.33, 4.68, 17.53, 14076603), wall(-59.02, 1.63, -5.49, 4.7, 3.52, 2, 14604488), wall(-65.07, 1.14, -7.41, 0.25, 5.91, 5.44, 14538955), wall(-63.24, 1.1, -9.99, 4.05, 5.65, 0.26, 14538955), wall(-63.26, 1.1, -4.72, 4.04, 5.65, 0.26, 14538955), solid(-63.27, -7.34, 3.92, 5.35), box(-63.27, 2.07, -7.34, 3.89, 3.82, 5.33, 12168606, "coat");
 for (let i = 0; i < 4; i++) {
  const z = -21.65 + i * 2.82;
  box(-61.443, 1.866, z + 1.42, 0.081, 3.97, 2.87, 16777215, "clay"), louvers(k, -61.504, z + 1.42, 2.42, 0.82, 2.45, !0), box(-61.52, 1.46, z, 0.204, 4.96, 0.219, 14866889, "coat");
 }
 for (let i = 0; i < 3; i++) { const z = -9.76 + i * 2.47; box(-65.26, 1.1, z, 0.18, 5.6, 0.21, cream, "coat"); }
 for (let i = 0; i < 2; i++) {
  const z = -8.51 + i * 2.47; box(-65.217, 1.33, z, 0.038, 3.92, 2.27, 16777215, "clay"), louvers(k, -65.25, z, 2.04, 0.96, 1.42, !0), louvers(k, -65.25, z, 1.89, 0.77, -0.39, !0);
 }
 box(-65.26, 0.716, -7.32, 0.17, 0.23, 5.4, cream, "coat"), box(-63.19, 0.715, -4.52, 4.22, 0.22, 0.18, cream, "coat"), box(-63.19, 3.535, -7.39, 4.48, 0.277, 5.99, 13813687, "coat"), louvers(k, -63.34, -4.55, 2.72, 1.18, 1.67), wall(-63.2, 0.268, -4.52, 1.39, 2.34, 0.11, iron, "metal"), box(-63.22, 0.036, -4.443, 0.017, 2.19, 0.039, 14142638, "metal"), ridge(k, -65.56, -61.2, -10.35, -4.25, 3.81, 0.337, oxide);
 for (let i = 0; i < 3; i++) {
  const x = -64.62 + 1.25 * i;
  piece("drum", x, 4.73, -8.54, 0.39, 1.95, 0.39, 11054505, "metal"), piece("drum", x, 5.58, -8.54, 0.49, 0.104, 0.49, 9410198, "metal"), piece("cone", x, 5.89, -8.54, 0.71, 0.24, 0.71, 12895933, "metal");
 }
 box(-58.99, 1.29, -21.97, 2.33, 2.61, 0.091, edge, "metal");
 for (let i = 0; i < 2; i++) { const x = -59.55 + i * 1.12; box(x, 1.23, -22.03, 1.06, 2.42, 0.05, 6320502, "metal"), box(x, 1.5, -22.065, 0.848, 1.145, 0.03, 4214873, "metal"); }
 artFace("dfm", -59, 2.97, -22.06, 1.22, 0.57, PI, "poster"), box(-57.05, 2.696, -22.23, 8.43, 0.12, 0.92, 12893619, "metal"); for (let i = 0; i < 4; i++) {
  const x = -55.41 + i * 2.29;
  box(x, 1.771, -21.935, 2.136, 1.29, 0.12, 6979711, "metal"), box(x, 1.61, -22.02, 0.063, 1.74, 0.06, 14078405, "metal"), box(x, 1.38, -22.02, 2.146, 0.068, 0.06, 15195598, "metal");
 }
 box(-50.02, 2.248, -20.921, 5.14, 0.978, 0.096, 3419435, "metal"), k.set("present"), artFace("yum", -50.02, 2.248, -20.861, 5, 0.928, 0, "screen"), k.set("after"), artFace("yum", -50.02, 2.248, -20.869, 5, 0.928, 0, "poster", 9667686), k.set("shell");
 for (let i = 0; i < 6; i++) {
  const x = -60.34 + i * 2.439;
  box(x, 3.614, -23.3, 2.32, 0.75, 0.113, 7634038, "metal"), box(x, 3.713, -23.4, 2.31, 0.094, 0.084, cream, "metal"), box(x, 3.614, -23.41, 0.055, 0.745, 0.075, cream, "metal");
 }
 ridge(k, -61.59, -45.43, -23.67, -15.18, 4.154, 0.822), ridge(k, -61.59, -45.43, -11.76, -6.19, 4.154, 0.836); for (const [x0, x1] of [[-61.59, -55.46], [-51.67, -45.43]]) {
  const xMid = x0 < -60 ? x1 : x0, xEdge = x0 < -60 ? x0 : x1;
  panel([[xEdge, 4.154, -15.18], [xEdge, 4.154, -11.76], [xMid, 4.8, -11.76], [xMid, 4.8, -15.18]], roofRed, "rib", [0, 0, 2.02, 1]), box(xMid, 4.348, -13.47, 0.124, 0.89, 3.424, 10509392, "metal");
 }
 for (const z of [-15.18, -11.76]) box(-53.57, 4.35, z, 3.89, 0.97, 0.111, 9264974, "metal"); box(-53.56, 3.895, -13.47, 3.95, 0.16, 3.52, 6782593, "metal");
 for (let i = 0; i < 4; i++) box(-54.98 + i * 0.935, 4.03, -13.47, 0.14, 0.174, 3.48, 13683647, "metal");
}
function spine(k) {
 const { box, bar, artFace, solid } = k; for (const [z, w] of [[-19.31, 2.58], [-15.07, 3.02], [-8, 0.88], [-5.52, 1.62], [-0.08, 2.55], [3.56, 1.99]])
  lattice(k, z < -12 ? -46.43 : -45.96, z, w, 2.66);
 for (const z of [-20.67, -16.84, -12.36, -7.66, -2.32, 1.28, 4.82]) pier(k, z < -12 ? -46.51 : -45.96, z, 3.79, 0.275);
 for (const z of [-16.84, -12.36, -7.66, -3.2, 1.28, 9.29, 13.81]) pier(k, -53.41, z, 3.22, 0.343); for (const z of [-5.92, -1.14, 3.92, 9.61, 14.08, 18.72]) pier(k, -56.82, z, 3.936, 0.29, !1);
 for (const [z, w] of [[-3.53, 4.34], [1.33, 4.5], [11.84, 4.09], [16.46, 4.2]]) lattice(k, -56.81, z, w, 1.18);
 // Photo 2 signature decorative hanging potted-plant wall across the west daylight windows.
 // Bay 1 starts clear of the north masonry wall (z <= -4.49) and pier (-1.14); all bays stay inside pier collars.
 const potColors = [0xf0c419, 0xd6352e, 0x5aa83c, 0xf3d13d, 0x3c8e3c, 0xc82d28];
 for (const [z, w] of [[-2.9, 3.16], [1.33, 4.5], [11.84, 4.09], [16.4, 4.24]]) {
  k.set("shell");
  artFace("plantWall", -56.69, 2.09, z, w - 0.14, 1.76, H, "poster");
  box(-56.71, 3.01, z, 0.08, 0.08, w - 0.08, 0xe8e5dc, "coat");
  // Thin 3D instanced yellow/green/red hanging pots + green shoots in front of the daylight window bay.
  k.set("salon");
  const cols = Math.max(3, Math.round(w / (k.lite ? 1.0 : 0.54))), rows = k.lite ? 2 : 3;
  for (let c = 0; c < cols; c++) {
   const pz = z - (w - 0.44) * 0.5 + (c + 0.5) * (w - 0.44) / cols;
   for (let r = 0; r < rows; r++) {
    const py = 1.44 + r * (k.lite ? 0.68 : 0.46), pCol = potColors[(c * 3 + r * 5) % potColors.length];
    k.box(-56.62, py, pz, 0.085, 0.11, 0.125, pCol, "poly");
    k.lite || k.box(-56.6, py + 0.085, pz, 0.09, 0.065, 0.115, r % 2 ? 0x4b9338 : 0x62aa3f, "poly", c * 0.5, 0.18);
   }
  }
 }
 k.set("shell");
 // Small wall TV & tall blue poster right beside the open entrance doorway leading to Store / Rimba corridor (Photo 2).
 artFace("bluePoster", -47.96, 1.56, 7.648, 0.72, 1.24, PI, "poster");
 k.box(-46.9, 2.26, 7.655, 0.86, 0.54, 0.06, 0x1b2025, "metal");
 // Keep wallTv on the present layer so it reuses present/screen (0 extra draw) and powers off in 2126.
 k.set("present"), artFace("wallTv", -46.9, 2.26, 7.618, 0.78, 0.46, PI, "screen"), k.set("shell");
 for (const z of [-7.86, -2.29, 2.33]) { const d = z < -6 ? 1.99 : 3.87; box(-45.975, 3.012, z, 0.176, 0.308, d, cream, "coat"); }
 for (const [x, z, d] of [[-56.78, -1.04, 10.72], [-56.78, 13.61, 10.64], [-46.064, -10.106, 19.9]]) {
  box(x, 3.44, z, 0.126, 0.437, d, 6379861, "metal"); for (let i = 0; i < 4; i++) box(x - 0.048, 3.27 + i * 0.104, z, 0.241, 0.026, d, 12431264, "metal");
  box(x, 3.811, z, 0.284, 0.236, d, cream, "coat");
 }
 ceiling(k, -60.96, -45.86, -20.92, -6.41), ceiling(k, -56.82, -45.86, -6.41, 4.82), ceiling(k, -56.82, -48.78, 7.75, 18.72), ridge(k, -57.184, -45.739, -6.54, 4.91, 3.96, 0.71), ridge(k, -57.184, -48.985, 7.59, 19.15, 3.96, 0.61, oxide), ridge(k, -48.61, -44.38, 7.66, 10.77, 3.8, 0.41), ridge(k, -53.27, -49.12, 4.81, 7.81, 4.232, 0.295, oxide);
 for (const x of [-56.8, -52.72, -49.21, -46.11]) {
  box(x, 3.27, 6.32, 0.145, 0.183, 3.12, 14473418, "metal"); for (let j = 0; j < 3; j++) bar([x, 3.36, 4.79 + j], [x, 3.86, 5.67 + j], 0.052, steel);
 }
 box(-51.53, 3.969, 6.335, 11.76, 0.098, 3.11, 13290433, "rib"); for (const z of [4.85, 7.72]) box(-51.48, 3.63, z, 11.54, 0.671, 0.153, 14274237, "coat");
 for (const z of [4.85, 7.72]) box(-51.49, 3.16, z, 11.32, 0.275, 0.132, cream, "coat"); box(-52.8, 3.39, 18.76, 8.48, 0.627, 0.263, cream, "coat");
 for (const x of [-54.22, -51.48, -49.03]) pier(k, x, 18.51, 3.41, 0.259); box(-52.86, 3.29, 19.4, 8.11, 0.14, 1.39, 13882053, "rib");
 for (const x of [-54.22, -51.48, -49.03]) bar([x, 2.672, 18.82], [x, 3.189, 19.92], 0.057, 8946294); for (const x of [-53.13, -50.98]) {
  box(x, 0.443, 18.45, 1.63, 0.083, 0.405, 11841174, "coat"); for (const dx of [-0.6, 0.6]) box(x + dx, 0.199, 18.45, 0.115, 0.401, 0.302, 10984843, "coat"); solid(x, 18.45, 1.63, 0.405);
 }
 for (const [x, z] of [[-58.82, -17.25], [-59.65, -13], [-58.97, -9.93]])
  box(x, 4.97, z, 0.61, 1.72, 0.52, 10988197, "metal"), box(x + 0.23, 5.83, z, 1.08, 0.37, 0.55, 12171957, "metal"), box(x + 0.72, 5.47, z, 0.31, 0.44, 0.471, 9673624, "metal");
}
export function eastShed(k) {
 const { box, bar, panel } = k;
 function roof(x0, x1, z0, z1, y0, y1, bays, front = !0) {
  const mid = (x0 + x1) / 2, y = (y0 + y1) / 2, w = x1 - x0; panel([[x0, y0, z0], [x0, y0, z1], [x1, y1, z1], [x1, y1, z0]], z0 === -2.62 ? 0x265a46 : 0xf6f6ed, "rib", [z0 / 1.48, 0, z1 / 1.48, 1]);
  const run = (z1 - z0) / bays; for (let i = 0; i <= bays; i++) {
   const z = z0 + run * i, span = w / 7; bar([x0, y0 - 0.066, z], [x1, y1 - 0.066, z], 0.118, steel), bar([x0, y0 - 0.518, z], [x1, y1 - 0.518, z], 0.084, 14803154); for (let j = 0; j < 7; j++) {
    const x = x0 + j * span, uy = y0 + (y1 - y0) * j / 7, vy = y0 + (y1 - y0) * (j + 1) / 7; bar([x, uy - (j % 2 ? 0.469 : 0.126), z], [x + span, vy - (j % 2 ? 0.126 : 0.469), z], 0.052, 14343124);
   }
   if ((i === 0 || i === bays) && box(mid, y - 0.126, z, w, 0.102, 0.123, 15131609, "metal"), front && (pier(k, -40.84, z, y1 - 0.24, 0.219, !1), bar([-40.84, y1 - 1.06, z], [-40.84 - 0.68, y1 - 0.534, z], 0.078, 9803414)), i < bays) for (let j = 1; j < 5; j++) {
    const p = z + run * j / 5; bar([x0, y0 - 0.098, p], [x1, y1 - 0.098, p], 0.067, 14211538);
   }
  }
  for (const [x, sy] of [[x0, y0], [x1, y1]])
   box(x, sy - 0.142, (z0 + z1) / 2, 0.09, 0.326, z1 - z0 + 0.13, steel, "metal"), box(x, sy - 0.33, (z0 + z1) / 2, 0.144, 0.123, z1 - z0 + 0.13, 10002335, "metal");
 }
 roof(-46.018, -40.76, -13.339, -4.81, 4.85, 4.58, 2), roof(-46.018, -40.76, -4.81, -2.62, 3.72, 4.58, 1, !1), roof(-46.018, -40.76, -2.62, 4.04, 4.71, 4.58, 2);
 // WK-27: return the eave behind the screen, leaving room for the
 // 72 mm fascia projection. Span between end trusses to clear the arch.
 if (k.a.highRelief) roof(-46.018, rampScreenX - 0.14, 4.04, 10.85, 4.71, 4.58, 1, false);
 else roof(-46.018, -40.76, 4.04, 10.85, 4.71, 4.58, 2, false);
 roof(-48.871, -40.76, 10.85, 19.748, 5.816, 5.535, 2), box(-41.05, 4.761, 10.86, 0.111, 1.008, 0.117, steel, "metal"), box(-45.914, 4.801, 10.85, 0.105, 0.986, 0.114, steel, "metal");
 for (const z of [-13.28, 19.67]) box(-40.933, 2.31, z, 0.067, 4.6, 0.067, iron, "metal");
}
function building(k) { k.set("shell"), flooring(k), northernService(k), spine(k), eastShed(k); }
export { building, pier };
