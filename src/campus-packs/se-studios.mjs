import { SE_YAW } from "./east-terraces.mjs";
import { studioSurfaces } from "./se-surfaces.mjs";
import { fitStudios } from "./se-furniture.mjs";
const deck = 3.775, finish = deck + 3e-3, high = 3.438, edge = 11.27, wall = 5.145, joint = 5.1585, corridor = 3.054, divider = 2.585, sideDoor = 4.046, throat = 0.342, pale = "#e6e5df", cream = "#e5dfd5", plinth = "#a6a8a8", dark = "#303b46", sides = [-1, 1], mean = (a, b) => (a + b) / 2, captions = {
 lobby: { id: "east-se108-hall", displayName: "SE \xB7 Upper gallery (illustrative)", status: "map-only" },
 studio: { id: "east-se108", displayName: "SE108 \xB7 Architecture studio (2021)", status: "photo-interior" },
 materials: { id: "east-se108a", displayName: "SE108A \xB7 Materials room (2021)", status: "photo-interior" }
};
function seStudioCaption(id) {
 switch (id) {
  case "east-se108-hall":
   return captions.lobby;
  case "east-se108-left":
  case "east-se108-right":
   return captions.studio;
  case "east-se108a":
   return captions.materials;
  default:
   return null;
 }
}
function seStudioSound(id, sound) {
 return sound && (seStudioCaption(id) ? { ...sound, surface: "tile", roof: 1 } : id === "east-se-foot" || id?.startsWith("east-se-tread-") ? { ...sound, surface: "concrete" } : id === "east-se-landing" ? { ...sound, surface: "roofed-concrete", roof: 0.72 } : sound);
}
function studioBase(b, w, d) {
 const end = (w + 0.28) / 2, back = -(d + 0.36) / 2; for (const [a, z] of [[-end, -2.245], [3.491, end]]) b.put(mean(a, z), 3.64, 0, z - a, 0.27, d + 0.36, plinth);
 b.put(mean(-2.245, 3.491), 3.64, mean(back, joint), 3.491 - -2.245, 0.27, joint - back, plinth); for (const s of sides) b.put(s * mean(edge, w / 2), 5.84, 0, w / 2 - edge, 4.19, d, cream);
 b.put(0, 7.619, 0, 2 * edge, 0.632, d, cream);
}
function studioGround(b, a) {
 const gradeAnchor = b.point(0, 0), block = (x, z, w, d, r = 0) => a.block( ...b.point(x, z), w, d, SE_YAW + r, { minY: -0.2, maxY: deck - 0.031, gradeAnchor } );
 return { ...b, block, wall: (x, y, z, w, h, d, c, r = 0) => { b.put(x, y, z, w, h, d, c, r), block(x, z, w, d, r); } };
}
function facade({ shell: m, trim: t }, b, lite) {
 for (const s of sides) {
  const z = wall * s, openings = Array.from({ length: 6 }, (_, j) => Math.sign(j - 2.5) * (4.3 + 2.64 * (Math.abs(j - 2.5) - 0.5))); let start = -edge;
  const fill = (x, y) => m.xy(mean(x, y), 3.58 / 2, z, y - x, 3.58, cream); for (const x of openings) {
   s > 0 && x > 0 && start < 0 ? (fill(start, -1.853), fill(2.252, x - 1.7 / 2), m.xy(0.2, mean(2.61, 3.58), z, 4.121, 3.58 - 2.61, cream)) : fill(start, x - 1.7 / 2), start = x + 1.7 / 2, m.xy(x, 0.625 / 2, z, 1.7, 0.625, cream), m.xy(x, mean(2.15, 3.58), z, 1.7, 3.58 - 2.15, cream), m.top(x, 0.625, z + s * 0.046, 1.7 + 0.13, 0.356, "#a5a7a8"), t.xy(x, mean(0.625, 2.15), z, 0.054, 2.15 - 0.625, dark), t.xy(x, 2.15 - 0.339, z, 1.7, 0.047, dark);
   for (const p of sides)
    t.xy(x + p * 0.832, mean(2.15, 0.625), z, 0.042, 2.15 - 0.625, dark), t.yz(x + p * 0.786, 2.15 - 0.18, z + s * 0.299, 0.045, 0.794, "#5a6268");
   const n = lite ? 3 : s > 0 ? 6 : 4; for (let i = 0; i < n; i++) {
    const y = 2.331 - 0.637 * i / n, out = z + s * (0.237 + i * 0.014);
    m.quad( [x - 0.91, y - 0.044, out + s * 0.2], [x + 0.91, y - 0.044, out + s * 0.2], [x + 0.91, y, out], [x - 0.91, y, out], "#b9bdbf", [0.87, 0.87, 1, 1] );
   }
  }
  fill(start, edge);
 }
 for (const [a, c] of [[-1.85, -0.75], [1.15, 2.25]]) b.pane(mean(a, c), 5.06, 5.161, c - a, 2.582, 0.069, "#2f434b"); b.pane(0.2, 6.197, 5.161, 1.9, 0.343, 0.065, "#3f5964");
 for (const x of [-1.85, -0.75, 1.15, 2.25]) b.put(x, 5.039, 5.185, 0.062, 2.59, 0.17, dark); b.put(0.2, 6.013, 5.185, 1.89, 0.064, 0.155, dark);
}
function partitions(m, b, block) {
 const { shell: q, trim: t } = m; q.top(0, 0, mean(-wall, joint), 2 * edge, wall + joint, "#c6c5bb"), q.top(0, high, 0, 2 * edge, wall * 2, "#252830");
 for (let i = -9; i <= 9; i++) t.top(i * 1.194, 17e-4, 0, 0.012, wall * 2, "#b1b1a8"); for (let i = -4; i <= 4; i++) t.top(0, 1e-3, 1.167 * i, 2 * edge, 0.012, "#b3b2a5");
 t.xy(0, 0.054, -wall + 7e-3, edge * 2, 0.099, "#64666a"); for (const [x, v] of [[-edge, -0.75], [1.15, edge]]) t.xy(mean(x, v), 0.054, wall - 7e-3, v - x, 0.099, "#64666a");
 function cross(a, d) { q.xy(mean(a, d), high / 2, corridor, d - a, high, "#d1d1cb"), block(mean(a, d), corridor, d - a, 0.104); }
 cross(-sideDoor + 0.842, sideDoor - 0.842); for (const s of sides) {
  const outer = s * edge, split = s * divider, entry = s * sideDoor;
  b.word("", s * 7.165, finish + 1.582, corridor + 0.024, 2.138, 1.375, pale, dark, 0, "crit"), b.word("", s * 8.659, finish + 1.376, -4.822, 1.655, 1.063, pale, dark, 0, "crit"), block(outer, 0, 0.153, 2 * wall), t.yz(outer - s * 0.079, high / 2, mean(-wall, corridor), wall + corridor, high, "#323540"), cross(Math.min(outer, entry + s * 0.842), Math.max(outer, entry + s * 0.842)), q.xy(entry, mean(2.36, high), corridor, 1.684, high - 2.36, "#d1d1cb");
  for (const k of sides) t.yz(entry + k * 0.84, 1.18, corridor, 0.148, 2.36, dark);
  t.top(entry, 2.36, corridor, 1.68, 0.151, dark), b.word("SE108   /   STUDIO", entry, finish + 2.608, corridor + 0.04, 1.818, 0.354, "#263238", "#f4f2eb");
  for (const [a, d] of [[-wall, throat - 0.842], [throat + 0.842, corridor]])
   q.yz(split, high / 2, mean(a, d), d - a, high, "#c3c3bb"), block(split, mean(a, d), 0.123, d - a);
  q.yz(split, mean(2.345, high), throat, 1.684, high - 2.345, "#c3c3bb"); for (const k of sides) {
   t.xy(split, 1.1725, throat + k * 0.841, 0.162, 2.345, "#e6e4dc"); const x = split + k * 0.012; for (const v of [-0.989, -1.413])
    t.yz(x, 1.17, v, 0.238, 2.184, dark), t.yz(x + k * 3e-3, 1.17, v, 0.182, 2.113, "#506b86");
  }
  t.top(split, 2.345, throat, 0.162, 1.682, "#e6e4dc"), b.word("SE108A   /   MATERIALS", split + s * 0.02, finish + 2.56, throat, 1.912, 0.35, "#434648", "#fff6de", s * Math.PI / 2);
 }
 block(0, -wall, 2 * edge, 0.125); for (const [a, d] of [[-edge, -0.75], [1.15, edge]]) block(mean(a, d), wall, d - a, 0.133);
 b.word("", 0, finish + 2.92, 2.949, 1.294, 0.782, pale, dark, Math.PI, "crit"), b.word("INTERIOR  ARCHITECTURE", 0, finish + 1.736, corridor + 0.026, 3.316, 0.459, "#303940", "#f8f1df"), b.word("SE108  +  SE108A    /    2021 STUDY", 0, finish + 1.321, corridor + 0.026, 3.015, 0.282, "#dbdad2", "#34424b");
}
function installStudioFloor(T, b, a) {
 const gradeAnchor = b.point(0, 0), support = (id, x0, x1, z0, z1) => {
  const [x, z] = b.point(mean(x0, x1), mean(z0, z1)); a.support({ id: "east-se108" + id, x, z, w: x1 - x0, d: z1 - z0, y: finish, yaw: SE_YAW, priority: 25, gradeAnchor });
 };
 support("-hall", -edge, edge, corridor, joint), support("-left", -edge, -divider, -wall, corridor), support("a", -divider, divider, -wall, corridor), support("-right", divider, edge, -wall, corridor);
 const block = (x, z, w, d) => a.block( ...b.point(x, z), w, d, SE_YAW, { minY: deck - 0.068, maxY: deck + high, gradeAnchor } ), m = studioSurfaces(T, b, a, finish, SE_YAW);
 facade(m, b, a.lite), partitions(m, b, block), fitStudios(m, block, high, a.lite), m.finish();
}
export { installStudioFloor, seStudioCaption, seStudioSound, studioBase, studioGround };
