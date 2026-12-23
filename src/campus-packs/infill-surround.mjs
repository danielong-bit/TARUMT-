import { solarBay, solarEave } from "../solar-bay.mjs";
import { northWingPlan } from "../north-wing-plan.mjs";
import { installVtarFrontage } from "./vtar-frontage.mjs";
import { onNorthApron, onPinnedApron } from "./north-aprons.mjs";
import { fernGrade } from "./fern-grade.mjs";
import { installFernExterior } from "./fern-guesthouse.mjs";
const concrete = "#cfc8bd", white = "#e2e0d9", navy = "#334951", zinc = "#788889", red = "#8d4b36", clay = "#935947", nearRoof = "#724b42", ivory = "#e3d8bf", cream = "#d9cbb0", teak = "#845439", leaf = "#537644", HOUSING = [
 [1342.5, 241], [1621.3, 238], ...[295.05, 352.05].flatMap((z) => [1342.5, 1420.5, 1533.05, 1621.3].map((x) => [x, z]))
], DK_LAYOUT = [
 ["DK W", 645, 322.9, 0, 9.64, 9.16], ["DK X", 700, 322.9, 0, 9.64, 9.16], ["DK Z", 645, 369.05, Math.PI, 9.6, 8.35], ["DK Y", 700, 369.05, Math.PI, 9.6, 8.35], ["DK C", 648.4, 250.6, 0, 13.1, 10.14],
 ["DK D", 696.4, 250.6, 0, 13.1, 10.14], ["DK E", 1021.1, 466.4, 0, 14.25, 11.71], ["DK ABA / ABB", 1150.2, 748, 0.376, 20.9, 10.1], ["DK ABC / ABD", 1219, 690.5, 0.814, 20.6, 10.2],
 ["DK ABE / ABF", 1275.3, 616.9, 1.197, 20.65, 10.16]
], BLOCK_LAYOUT = [
 // Label, map origin, angle, length, depth, storeys, finish.
 ["BLOCK K", 123.6, 508.7, 0, 23.16, 6.63, 2, "plain"], ["", 118.9, 482.8, Math.PI / 2, 10.22, 6.32, 2, "plain"], ["BLOCK PA", 254.4, 357.2, Math.PI / 2, 29.1, 7.24, 3, "clay"],
 ["", 297.9, 357.2, -Math.PI / 2, 29.1, 7.24, 3, "clay"], ["BLOCK Q", 462.9, 262.7, 0, 34.8, 7.2, 3, "clay"], ["", 462.9, 306.6, Math.PI, 34.8, 7.2, 3, "clay"],
 ["BLOCK R", 570.5, 262.7, 0, 27.33, 7.2, 3, "clay"], ["", 570.5, 306.6, Math.PI, 27.33, 7.2, 3, "clay"], ["BLOCK S", 841.4, 407.5, 0, 15.51, 8.45, 2, "plain"],
 ["BLOCK W", 980.9, 466.5, 0, 10.68, 7.53, 2, "clay"], ["BLOCK X", 1028, 412.25, -Math.PI / 2, 19.46, 10.5, 2, "clay"], ["BLOCK Y", 1034.4, 363, 0, 14.86, 5.94, 2, "clay"],
 ["", 1070.2, 363, Math.PI / 2, 10.66, 8.02, 2, "plain"], ["BLOCK Z", 1097, 298.3, Math.PI, 11.54, 5.64, 2, "fern-front"], ["", 1020.3, 338.5, Math.PI, 6.02, 5.12, 1, "fern-return"],
 ["TASKA   /   TADIKA CECE", 1131, 843, Math.PI, 32.4, 6.28, 1, "garden"], ["", 1131, 885, 0, 32.4, 6.28, 1, "garden"], ["", 1099.2, 864.2, Math.PI / 2, 7.68, 10.61, 1, "garden"]
], bounds = (p, w, d) => [p[0] - w / 2, p[1] - d / 2, p[0] + w / 2, p[1] + d / 2];
function zone(zones, id, name, p, w, d, status = "map-only") { zones.push({ id: "surround-" + id, displayName: name, status, bounds: bounds(p, w, d) }); }
// Block V has two flat roof bars with lower links. Use the same rigid
// hillside anchor and footprint as the shell, leaving the court open.
function blockVSolar(kit, lite) {
 const b = kit.local(990, 524, 0, 0, true);
 for (const part of northWingPlan("V", 29, 15)) {
  if (part.kind !== "wing") continue;
  for (const side of [-1, 1])
   solarBay(infillSolar(b), side * 6.96, 8.4 + .32,
    part.z, 12.4, part.d - 1.38, Math.sign(part.z) * .096, lite);
 }
}

function infillSolar(b) {
 return (x,y,z,w,h,d,tint,pitch) => b.put(x,y,z,w,h,d,tint,0,pitch);
}

function teachingWing(b, text, w, d, layers, style, lite) {
 const finish = style === "clay" ? clay : style === "garden" ? "#dbc293" : "#c0c2b6", h = 3.31 * layers;
 b.slab(0, 0, w + 0.53, d + 0.84, "#aaa49b", 0.077), b.wall(0, h * 0.5, 0, w, h, d, finish), b.put(0, h + 0.12, 0, w + 0.87, 0.28, d + 0.89, concrete), style !== "plain" ? b.roof(0, h + 0.19, 0, w + 0.96, Math.min(d * 0.22, 1.84), d + 0.97, style === "garden" ? "#49726a" : nearRoof) : b.put(0, h + 0.32, 0, w + 0.83, 0.122, d + 0.81, zinc);
 if (text === "BLOCK W") {
  // Follow both hip faces, stopping short of the sloping end returns.
  const rise = Math.min(d * .22, 1.84), pitch = Math.atan2(rise, (d + .97) / 2);
  const deck = h + .19 + rise - 2 * Math.tan(pitch);
  for (const side of [-1, 1])
   solarBay(infillSolar(b), 0, deck, side * 2, w * .68, 2.8, side * pitch, lite, side * pitch);
 }
 for (const s of [-1, 1]) {
  const face = s * d * 0.5; for (let i = 0; i < layers; i++) {
   const row = 1.77 + i * 3.31, count = Math.max(1, Math.floor(w / 3.05));
   b.put(0, row - 0.95, face + s * 0.05, w + 0.04, 0.16, 0.16, concrete), b.put(0, row + 0.92, face + s * 0.17, w + 0.035, 0.107, 0.42, white); for (let j = 0; j < count; j++) {
    const x = (j - (count - 1) / 2) * (w - 0.73) / count;
    if (b.pane(x, row, face + s * 0.061, Math.min(2.15, w / count - 0.62), 1.32, 0.13, "#405961"), (!b.closePane || b.closePane(x, face, i)) && b.put(x, row, face + s * 0.145, 0.064, 1.32, 0.054, navy), !lite && j % 3 === i % 3) {
     const move = s > 0 && b.inboardAC && i === b.inboardAC.row && j === b.inboardAC.bay ? b.inboardAC.offset : 0;
     b.put(x + 0.61 + move * (w - 0.73) / count, row - 0.715, face + s * (b.compactAc ? 0.15 : 0.223), 0.64, 0.48, b.compactAc ? 0.248 : 0.39, "#cac7be");
    }
    s > 0 && style === "garden" && b.put(x, row - 0.95, face + 0.162, 1.85, 0.13, 0.14, ["#588378", "#c87845", "#e2b458"][j % 3]);
   }
  }
  for (const j of [-1, 1]) b.put(j * (w * 0.5 - 0.11), h / 2, face + s * 0.068, 0.19, h, 0.23, concrete);
 }
 text && (b.put(0, 2.93, d / 2 + 0.425, Math.min(w - 1, text.length * 0.39 + 1.35), 0.704, 0.176, navy), b.word(text, 0, 2.932, d / 2 + 0.522, Math.min(w - 1, text.length * 0.39 + 1.27), 0.62, navy, ivory));
}
function lecture(b, name, w, d, wide) {
 b.slab(0, 0, w + 0.69, d + 0.64, "#b3ac9e", 0.084), b.wall(0, 2.01, 0, w, 4.02, d, wide ? "#d3cac3" : clay), b.put(0, 3.595, 0, w + 0.2, 0.95, d + 0.2, white), b.put(0, 4.068, 0, w + 0.91, 0.16, d + 0.84, nearRoof), b.roof(0, 4.1, 0, w + 1.02, Math.min(d * 0.187, 1.87), d + 0.96, /^DK [WXYZ]$/.test(name) ? "#b54836" : "#665f5c");
 for (const s of [-1, 1]) {
  for (let j = 1; j < 5; j++) b.put(s * (w / 2 + 0.12), 2.47, -d / 2 + d * j / 5, 0.265, 2.1, 0.32, ivory);
  b.pane(s * (w / 2 + 0.021), 2, 0, 0.094, 0.85, d - 1.08, "#374348"), b.put(0, 3.76, s * (d / 2 + 0.14), w + 0.27, 0.11, 0.36, zinc);
 }
 for (const x of wide ? [-w * 0.27, w * 0.27] : [0]) {
  if (b.highSill?.(x)) {
   b.pane(x, 1.963, d / 2 + 0.071, 3.62, 1.194, 0.119, "#495954"), b.put(x, 1.321, d / 2 + 0.086, 3.76, 0.095, 0.282, ivory), b.put(x, 2.68, d / 2 + 0.259, 3.79, 0.126, 0.629, zinc, 0, 0.075);
   continue;
  }
  b.pane(x, 1.33, d / 2 + 0.071, 2.12, 2.57, 0.119, "#495954"), b.put(x, 1.33, d / 2 + 0.16, 0.064, 2.55, 0.05, concrete), b.put(x, 2.86, d / 2 + 0.74, 3.49, 0.155, 1.68, zinc, 0, 0.075);
 }
 b.word(name, 0, 3.365, d / 2 + 0.137, Math.min(w - 0.4, wide ? 6.71 : 3.32), 0.56, "#40545a", white);
}
function hostel(b, lite, index) {
 b.slab(0, 0, 18.29 + 0.68, 7.36 + 0.92, "#a19c92", 0.071), b.wall(0, 7.48, 0, 18.29, 14.96, 7.36, "#9b9a94"), b.put(0, 10.74, 0, 18.29 + 0.064, 8.74, 7.36 + 0.064, "#efd260"), b.put(0, 15.12, 0, 18.29 + 0.84, 0.23, 7.36 + 0.73, "#e1d9c8"), b.roof(0, 15.22, 0, 18.29 + 0.99, 0.811, 7.36 + 0.91, "#969893");
 for (const s of [-1, 1]) {
  const z = s * 7.36 / 2; for (const x of [-6.08, 0, 6.08])
   b.put(x, 7.48, z + s * 0.132, 0.137, 14.95, 0.25, white);
  for (let floor = 0; floor < 5; floor++) {
   const y = floor * 2.99 + 1.675; for (let j = 0; j < 6; j++) {
    const x = (j - 2.5) * 3.014;
    b.pane(x, y, z + s * 0.088, 1.82, 1.21, 0.078, ["#424a48", "#456568", "#352d25", "#315554"][(index + j * 3 + floor * 5) % 4]), b.put(x, y + 0.719, z + s * 0.28, 2.13, 0.105, 0.645, "#a34e3f", 0, s * 0.154), lite || b.put(x, y, z + s * 0.138, 0.061, 1.19, 0.04, white);
   }
  }
 }
 const face = index % 2 ? 1 : -1; b.wall(face * (18.29 / 2 + 0.299), 7.4, 0, 0.612, 14.68, 2.71, "#ded8ca"); for (let floor = 0; floor < 5; floor++) for (const oz of [-0.55, 0, 0.55])
  b.pane(face * (18.29 / 2 + 0.637), floor * 2.932 + 1.89, oz, 0.068, 0.753, 0.25);
}
function overhead(b, x, z, w, d, top, shade) { b.put(x, top, z, w, 0.131, d, shade), b.put(x, top - 0.153, z, w - 0.126, 0.18, d - 0.16, concrete); }
function fern(b, a, T) {
 const fitted = !!(a.highRelief && T && fernGrade(T, a, b)); fitted || b.slab(0, 0, 18.55, 5.76, "#8b9181", 0.089); for (const s of [-1, 1]) {
  if (fitted) {
   b.block(0, s * 1.74, 18.7, 0.91); for (let i = -3; i <= 3; i++) b.block(i * 2.95, s * 2.33, 0.082, 0.082);
  } else {
   b.wall(0, 0.455, s * 1.74, 18.7, 0.7, 0.91, "#7b6758"), b.put(0, 2.89, s * 1.35, 18.95, 0.088, 2.84, "#627976", 0, s * 0.18); for (let i = -3; i <= 3; i++)
    b.wall(i * 2.95, 1.38, s * 2.33, 0.082, 2.74, 0.082, navy), b.put(i * 2.95, 2.82, s * 1.28, 0.084, 0.164, 2.64, zinc, 0, s * 0.18);
  }
  for (let j = 0; j < 25; j++) {
   const x = (j - 12) * 0.711, size = 0.89 + Math.cos(j * 0.81 + s) * 0.18;
   b.put(x, 0.77, s * 1.74 + 0.087 * Math.cos(j * 0.56), size, 1.32 * size, size, ["#7a9b55", "#819849", "#719854", "#88ad5b"][j % 4], j * 1.46 + s, 0, 0, "fern");
  }
 }
 fitted || (b.word("FERNHOUSE  /  WALK", 0, 2.552, 2.432, 3.34, 0.487), b.put(0, 2.55, 2.36, 3.44, 0.548, 0.142, navy));
}
function addSurround(kit, a, map, zones, T) {
 blockVSolar(kit, a.lite);
 // Block P's stepped cap leaves a flat ledge at each end of the ridge.
 const p = kit.local(356, 329, 0, 0, true);
 for (const side of [-1, 1]) solarEave(infillSolar(p), 15, 13.45, 10.125, side, a.lite);
 for (const row of BLOCK_LAYOUT) {
  const [label, x, z, yaw, w, d, layers, style] = row, wing = x === 1099.2 && a.highRelief && T ? onPinnedApron(T,a,kit,["CECE crosswing",...row.slice(1)]) : onNorthApron(T, a, kit, row), fernSide = style === "fern-front" || style === "fern-return";
  if (a.highRelief && label === "BLOCK Q" && (wing.inboardAC = { row: 0, bay: 0, offset: 1 }), a.highRelief && label === "BLOCK R" && (wing.inboardAC = { row: 1, bay: 7, offset: -1 }), fernSide && a.highRelief && T ? installFernExterior(T, a, wing, { width: w, depth: d, tall: style === "fern-front" }) : teachingWing(wing, label, w, d, layers, style, a.lite), label) {
   const rotated = Math.abs(Math.sin(yaw)) > 0.7;
   zone(zones, label.split(" ").at(-1).toLowerCase(), fernSide ? "Block Z  \xB7  Fernhouse exterior" : label, map(x, z), (rotated ? d : w) + 4.1, (rotated ? w : d) + 4.1, fernSide && a.highRelief ? "photo-exterior" : "map-only");
  }
 }
 for (const [x, rise] of [[418, 0], [507, 0.17], [535, 0.78], [606, 0.55]])
  overhead(kit.local(x, 285), 0, 0, 2.42, 8.32, 3.19 + (a.highRelief ? rise : 0), nearRoof);
 for (const py of [327, 387]) overhead(kit.local(276, py), 0, 0, 8.11, 2.04, 3.41 + (a.highRelief && py === 387 ? 0.22 : 0), nearRoof); for (const row of DK_LAYOUT) {
  const [name, x, z, , w, d] = row; lecture(onNorthApron(T, a, kit, row, !0), name, w, d, name.length > 5); const size = name.length > 5 ? 19.2 : 13.75;
  zone(zones, name.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-"), name, map(x, z), size, size);
 }
 for (const [i, [x, y]] of HOUSING.entries()) hostel(onPinnedApron(T,a,kit,["Hostel "+(i+1),x,y,0,18.29,7.36]), a.lite, i); const c = kit.local(1476.8, 245.1, 0, 0, !0);
 c.slab(0, 0, 45.7, 11.11, "#ada79c", 0.091), overhead(c, 0, 0, 45.67, 6.18, 3.53, "#839390");
 for (const x of [-21.38, -14.23, -7.16, 0, 7.16, 14.23, 21.38]) for (const z of [-2.6, 2.6]) c.wall(x, 1.716, z, 0.225, 3.38, 0.225, white);
 c.put(0, 3.47, 3.17, 8.4, 0.818, 0.135, navy), c.word("TAR UMT    /    HOSTEL", 0, 3.473, 3.247, 8.29, 0.731, navy, white); const f = kit.local(1054.16, 317.1, 0.771);
 fern(f, a, T), installVtarFrontage(T, a, kit), zone(zones, "residences", "TAR UMT Hostel", map(1478, 294), 114.4, 49.8, "photo-exterior"), zone(zones, "fern", "Fernhouse  \xB7  Planted walk", map(1054.16, 317.1), 16.25, 15.81), zone(zones, "vtar", "VTAR Institute", map(1289.5, 795.6), 34.25, 16.2, "photo-exterior");
}
export { BLOCK_LAYOUT, DK_LAYOUT, HOUSING, addSurround };
